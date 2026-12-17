# Website content ownership and update workflow

## Where each kind of content lives

| Content | Source of truth | How to change it |
| --- | --- | --- |
| Published blog article, SEO fields, author | `public.blog_posts` | Review a JSON or Excel update, then run `scripts/update-blog-data.mjs` |
| Blog category | `public.blog_categories` | Same updater |
| Blog asset metadata and alt text | `public.blog_assets` | Same updater |
| Landing, guide, privacy, pricing, comparison, blog shell and dashboard interface copy | `services/` copy modules | Update the Desktop **Website Content Register.xlsx** first, then edit the identified source file |
| User drafts, chats, account settings | Application database | Application flows only; these are not editorial website copy |

The public blog page reads article records from the database through `lib/blog/core/repository.ts` and `lib/blog/adapters/database.ts`. `services/blogContent.mjs` supplies interface labels and older reference copy; it is not the published article store. `services/locale-data.ts` selects static page copy on the server. Dashboard labels come from `services/dashboardCopy.ts`.

## Static website copy

The workbook at `Desktop/websites/Website Content Register.xlsx` has a simple editing layout:

- **Website content:** one row per content item. Its current language versions are together in **Current text**; use **New text** on the same row for the replacement. Page/area, reason, status and source file sit alongside it.
- **Data ownership:** the map above.
- **How to use:** the edit sequence.

For a content change, locate the row, fill **New text** and **Why change it?**, review it, then change the source file. When changing one language, you can enter only that language's replacement. After checking the rendered page, refresh **Current text** and clear **New text**. Keep old values in a versioned workbook copy or change history. The baseline was extracted from 21 server-selected copy modules and combines translations of the same item in one row. Dynamic text in components and database records are outside this inventory and should be added as new rows before editing.

To refresh the source inventory without database access:

```powershell
node scripts/export-static-content.mjs static-content.json
```

This produces a JSON inventory for comparison; it does not overwrite the workbook or source files.

## Database blog updates

The shared updater is `Desktop/websites/update-blog-data.mjs`. AiLetterGen input and backup files are in `Desktop/websites/ailettergen.com/`; `site-config.json` points to the local project for its installed packages and `.env.local`, without storing a database password. The repository also keeps a copy of the updater.

The updater accepts either a JSON object/array or an Excel workbook with an **Updates** sheet. It updates existing rows only, restricted to the three AiLetterGen blog content tables above. `id` selects the record; `set` contains complete replacement values. For JSONB columns, provide the full object, especially `content_json`, whose document must satisfy the blog schema. A missing record or stale `expected_updated_at` aborts the batch transaction.

JSON example:

```json
{
  "table": "blog_posts",
  "id": 999999999,
  "set": {
    "title": "Reviewed title",
    "excerpt": "Reviewed summary"
  }
}
```

Excel **Updates** columns: `table`, `id`, `set_json`, `expected_updated_at` (optional). `set_json` is a JSON object string such as `{"title":"Reviewed title","excerpt":"Reviewed summary"}`. Use one row per record. The table may be written as `blog_posts` or `public.blog_posts`.
The supplied templates use a deliberately nonexistent ID. Replace the ID and example text before applying.

Dry run, which validates input and lists the targets without connecting to the database:

```powershell
cd "$HOME/OneDrive/Desktop/websites"
node update-blog-data.mjs ailettergen.com/blog-update-template.json
node update-blog-data.mjs ailettergen.com/blog-update-template.xlsx
```

After reviewing the target environment and making a database backup, apply with a server-only `BLOG_DATABASE_URL` (or `DATABASE_URL`):

```powershell
node update-blog-data.mjs ailettergen.com/your-new-updates.json --apply
```

For the Desktop copy, the script loads the configured project's `.env.local` only when `--apply` is used. Do not put credentials in input files. The saved `blog-db-updates-2026-12-17.json` is an audit record of a completed batch; its timestamp guards intentionally prevent replay. Verify the intended database and published pages after any new apply. This script is separate from the blog admin backend on the other domain.
