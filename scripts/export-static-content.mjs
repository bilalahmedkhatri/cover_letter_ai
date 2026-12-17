// Inventory text literals in the server-selected static copy modules.
// Run before preparing the website content register. No database access.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const root = path.resolve(import.meta.dirname, '..');
const modules = [
  'billingCopy.ts', 'blogContent.mjs', 'businessLetterCopy.mjs',
  'compareCopy.ts', 'compareGuide.ts', 'coverLetterTemplateCopy.mjs',
  'dashboardCopy.ts', 'generationStatusCopy.ts', 'guidesCopy.ts',
  'interfaceCopy.ts', 'landingContent.ts', 'landingHelperCopy.ts',
  'landingResearch.ts', 'newLandingTranslations.ts', 'pageArticles.mjs',
  'pricingCopy.ts', 'privacyGuideCopy.ts', 'privacyPolicyCopy.ts',
  'resourceCopy.ts', 'seo.ts', 'translations.ts', 'writingGuide.ts',
];
const localeCodes = new Set(['en', 'ar', 'ru', 'nl', 'es', 'fr', 'pt']);
const rows = [];

for (const file of modules) {
  const relative = `services/${file}`;
  const source = fs.readFileSync(path.join(root, relative), 'utf8');
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true,
    file.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JS);
  const seen = new Set();
  function visit(node, trail = []) {
    if (ts.isPropertyAssignment(node)) {
      const key = node.name.getText(ast).replace(/^['"]|['"]$/g, '');
      visit(node.initializer, [...trail, key]);
      return;
    }
    if (ts.isArrayLiteralExpression(node)) {
      node.elements.forEach((child, index) => visit(child, [...trail, String(index)]));
      return;
    }
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      // Require a data key. Ignore imports, lookup keys and code strings.
      if (trail.length < 2 || !source.slice(node.pos, node.end).trim()) return;
      const key = trail.join('.');
      const identity = `${key}:${node.getStart(ast)}`;
      if (seen.has(identity)) return;
      seen.add(identity);
      const locale = trail.find(part => localeCodes.has(part)) || '';
      rows.push({ website: 'AiLetterGen', locale, area: file.replace(/\.(ts|mjs)$/, ''), key,
        source_file: relative, line: ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1,
        current_text: node.text });
      return;
    }
    // Walk data objects and declarations; not arbitrary function bodies.
    if (ts.isObjectLiteralExpression(node)) {
      node.properties.forEach(child => visit(child, trail));
      return;
    }
    if (ts.isVariableDeclaration(node) && node.initializer) {
      visit(node.initializer, [node.name.getText(ast)]);
      return;
    }
    ts.forEachChild(node, child => visit(child, trail));
  }
  visit(ast);
}
if (process.argv[2]) {
  fs.writeFileSync(path.resolve(process.argv[2]), JSON.stringify(rows, null, 2));
  console.log(`Exported ${rows.length} static text entries.`);
} else {
  console.log(JSON.stringify({ count: rows.length, files: modules.length }));
}
