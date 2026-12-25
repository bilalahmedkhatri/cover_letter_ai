import { registerHooks } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

// Only the Next server marker and published index I/O are substituted in Node
// tests. Real TS implementations, routing, URL encoding and config still run.
export const publishedPosts = [
  { locale:'en',slug:'fixture-cover-letter',updatedAt:'2026-10-20T12:00:00.000Z' },
  { locale:'fr',slug:'lettre-échantillon',updatedAt:'2026-10-21T12:00:00.000Z' },
];
export function registerServerModules() {
  return registerHooks({
    resolve(specifier, context, next) {
      if (specifier === 'server-only') return {url:'data:text/javascript,export%20%7B%7D',shortCircuit:true};
      if (specifier === '@/lib/blog/data') return {url:'data:text/javascript,'+encodeURIComponent(`export const publishedBlogIndex=async()=>${JSON.stringify(publishedPosts)}`),shortCircuit:true};
      if (specifier.startsWith('@/') || (specifier.startsWith('.') && !extname(specifier))) {
        const base=specifier.startsWith('@/') ? new URL('../'+specifier.slice(2),import.meta.url) : new URL(specifier,context.parentURL);
        for(const candidate of [base,new URL(base.href+'.ts'),new URL(base.href+'.tsx')]) {
          if (extname(candidate.pathname) && existsSync(candidate)) return next(candidate.href,context);
        }
      }
      return next(specifier,context);
    },
    load(url,context,next) {
      if (url.startsWith('file:') && url.endsWith('.ts')) return {
        format:'module',shortCircuit:true,
        source:ts.transpileModule(readFileSync(fileURLToPath(url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText,
      };
      return next(url,context);
    },
  });
}
