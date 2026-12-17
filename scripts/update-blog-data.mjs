// Update existing blog records from JSON or an Excel Updates sheet.
// Dry run is the default. This tool never creates tables or inserts records.
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, extname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const allowedColumns = {
  blog_posts: ['locale', 'title', 'slug', 'excerpt', 'category_id', 'content_json', 'content_schema_version', 'metadata_json', 'author_name', 'author_designation', 'author_description', 'author_avatar_url', 'cover_asset_id', 'status', 'published_at'],
  blog_categories: ['name', 'normalized_name', 'slug'],
  blog_assets: ['object_key', 'public_url', 'original_filename', 'media_type', 'size_bytes', 'width', 'height', 'duration_seconds', 'alt_text', 'caption', 'uploaded_by_membership_id'],
};

const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);

async function projectForInput(file) {
  const localRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  try {
    const localPackage = JSON.parse(await readFile(join(localRoot, 'package.json'), 'utf8'));
    if (localPackage.dependencies?.xlsx && localPackage.dependencies?.['@neondatabase/serverless']) return { root: localRoot, envFile: '.env.local' };
  } catch { /* Desktop copy uses the website-specific config below. */ }
  const config = JSON.parse(await readFile(join(dirname(resolve(file)), 'site-config.json'), 'utf8'));
  if (typeof config.project_root !== 'string' || !isAbsolute(config.project_root)) throw new Error('site-config.json needs an absolute project_root.');
  if (config.env_file !== undefined && (typeof config.env_file !== 'string' || isAbsolute(config.env_file) || config.env_file.includes('..'))) throw new Error('env_file must be a relative path within the project.');
  return { root: config.project_root, envFile: config.env_file || '.env.local' };
}

async function dependency(file, name) {
  const project = await projectForInput(file);
  const requireFromProject = createRequire(join(project.root, 'package.json'));
  return { module: requireFromProject(name), project };
}

export function validateUpdate(input) {
  if (!object(input)) throw new Error('Each update must be a JSON object.');
  const table = String(input.table || '').replace(/^public\./, '');
  if (!own(allowedColumns, table)) throw new Error(`Unsupported blog table: ${table}`);
  if (!Number.isSafeInteger(input.id) || input.id < 1) throw new Error('id must be a positive integer.');
  if (!object(input.set) || !Object.keys(input.set).length) throw new Error('set must be a nonempty object.');
  for (const [key, value] of Object.entries(input.set)) {
    if (!allowedColumns[table].includes(key)) throw new Error(`Column ${key} cannot be updated in ${table}.`);
    if (value === undefined) throw new Error(`Value for ${key} is undefined.`);
    if (key.endsWith('_json') && !object(value)) throw new Error(`${key} must be a complete JSON object.`);
  }
  if (input.expected_updated_at !== undefined && (typeof input.expected_updated_at !== 'string' || !input.expected_updated_at)) throw new Error('expected_updated_at must be an ISO timestamp string.');
  if (table === 'blog_assets' && input.expected_updated_at !== undefined) throw new Error('blog_assets has no updated_at column.');
  return { table, id: input.id, set: input.set, expected_updated_at: input.expected_updated_at };
}

export function buildUpdate(input) {
  const item = validateUpdate(input);
  const entries = Object.entries(item.set);
  const values = entries.map(([key, value]) => key.endsWith('_json') ? JSON.stringify(value) : value);
  const assignments = entries.map(([key], index) => `"${key}" = $${index + 1}${key.endsWith('_json') ? '::jsonb' : ''}`);
  if (item.table === 'blog_posts' || item.table === 'blog_categories') assignments.push('"updated_at" = now()');
  values.push(item.id);
  let where = `id = $${values.length}`;
  if (item.expected_updated_at) {
    values.push(item.expected_updated_at);
    where += ` AND updated_at = $${values.length}::timestamptz`;
  }
  // The aggregate always returns one row. A missing target raises a SQL error,
  // which rolls back the entire transaction, including earlier updates.
  const mutation = `UPDATE public."${item.table}" SET ${assignments.join(', ')} WHERE ${where} RETURNING id`;
  return { ...item, sql: `WITH changed AS (${mutation}) SELECT CASE WHEN count(*) = 1 THEN 1 ELSE (('missing-target-' || count(*)::text)::integer) END AS applied FROM changed`, values };
}

export async function loadUpdates(file) {
  const extension = extname(file).toLowerCase();
  let items;
  if (extension === '.json') {
    const parsed = JSON.parse(await readFile(file, 'utf8'));
    items = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.updates) ? parsed.updates : [parsed]);
  } else if (extension === '.xlsx') {
    const { module: XLSX } = await dependency(file, 'xlsx');
    const workbook = XLSX.read(await readFile(file), { type: 'buffer', cellDates: false });
    const sheet = workbook.Sheets.Updates;
    if (!sheet) throw new Error('Excel file needs an Updates sheet.');
    items = XLSX.utils.sheet_to_json(sheet, { defval: '' }).filter(row => row.table || row.id || row.set_json).map(row => ({
      table: row.table, id: Number(row.id), set: JSON.parse(row.set_json),
      ...(row.expected_updated_at ? { expected_updated_at: String(row.expected_updated_at) } : {}),
    }));
  } else throw new Error('Input must be .json or .xlsx.');
  if (!items.length) throw new Error('No updates found.');
  return items.map(buildUpdate);
}

async function main() {
  const [file, ...options] = process.argv.slice(2);
  if (!file || options.some(option => option !== '--apply')) throw new Error('Usage: node scripts/update-blog-data.mjs <updates.json|updates.xlsx> [--apply]');
  const updates = await loadUpdates(file);
  const repeated = new Set();
  for (const update of updates) {
    const key = `${update.table}:${update.id}`;
    if (repeated.has(key)) throw new Error(`Duplicate target ${key}; combine its changes in one row.`);
    repeated.add(key);
  }
  console.log(JSON.stringify({ mode: options.includes('--apply') ? 'apply' : 'dry-run', rows: updates.map(({ table, id, set }) => ({ table, id, columns: Object.keys(set) })) }, null, 2));
  if (!options.includes('--apply')) return;
  const { module: databaseDriver, project } = await dependency(file, '@neondatabase/serverless');
  if (!process.env.BLOG_DATABASE_URL && !process.env.DATABASE_URL) process.loadEnvFile(join(project.root, project.envFile));
  const connection = process.env.BLOG_DATABASE_URL || process.env.DATABASE_URL;
  if (!connection) throw new Error('BLOG_DATABASE_URL or DATABASE_URL is required for --apply.');
  const url = new URL(connection);
  console.log(`Database target: ${url.hostname}/${url.pathname.replace(/^\//, '')}`);
  const sql = databaseDriver.neon(connection);
  // One transaction: any missing id or optimistic-lock mismatch aborts all changes.
  const statements = updates.map(update => sql.query(update.sql, update.values));
  const results = await sql.transaction(statements);
  if (results.some(rows => rows[0]?.applied !== 1)) throw new Error('One or more records were not updated.');
  console.log(`Updated ${results.length} blog records.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
