# URL and search visibility comparison — 15 December 2026

Scope: read-only comparison of `D:\ailettergen` with `D:\cover_letter_ai-main-3`. Changes in this task were made only in the latter. Local HTTP checks used the target app on port 3001; no production crawl, Search Console data, or deployed database was verified.

## Route and canonical comparison

| Area | Existing project | Replacement project | Result |
| --- | --- | --- | --- |
| Public route families | `/[locale]`, about, privacy, terms, pricing, features, guides, compare, blog, guest post | Same route families | No public slug removal found. |
| Locale set | `en`, `es`, `fr`, `ru`, `nl`, `pt`, `ar` | Same | Public home URLs retained. |
| Root redirect | `/` to `/en` | Same | Local target returned 308. |
| Canonical and hreflang policy | `services/routing.ts`, `services/seo.ts`, and `lib/page-metadata.ts` | Same source logic, ignoring line endings | Local `/en` and `/ar` returned self-canonicals and eight alternate links each. |
| Untranslated aliases | Features/pricing primarily `en` and `ru` | Same | Local `/fr/features` returned 200 with canonical `/en/features`; it is not in the canonical sitemap. These aliases should be reviewed if their main content is later fully translated. |
| Robots | `robots.txt` permits public pages and disallows `/api/` | Same source | Local target returned 200 with the shared sitemap URL. Private dashboard metadata remains noindex. |
| Sitemap | Canonical public routes plus published blog records | Same construction | Local target returned 200, 59 URL entries, including `/ar`. Blog count depends on the connected database. |
| Preview routes | No new landing preview family | `/new-landing-page` redirects to `/en`; supporting preview routes are noindex | These preview URLs should not be promoted as canonical URLs. |

The replacement homepage uses a shared English design and translated primary copy, with localized titles/descriptions and market sections for non-English locales. `app/[locale]/page.tsx` keeps the existing `WebSite` and `WebPage` JSON-LD graph and updates its page name/description per locale. The existing OG image endpoint is unchanged. The local `/ar` page rendered its schema and the conversation PNG loaded at its natural 1536px width after the proxy fix.

`llms.txt` still lists canonical static public pages, while the sitemap also lists database-backed blog posts. This is the same behavior in both folders. It is a documentation aid; it does not establish AI-search inclusion.

## Search guidance and follow-up

Google recommends reciprocal `hreflang` annotations for translated versions and treats pages with untranslated main content differently from fully translated pages: [localized versions guidance](https://developers.google.com/search/docs/specialty/international/localized-versions). The current home alternates and self-canonicals fit that model. Review aliases such as `/fr/features` when their main content becomes localized.

For AI answer/search visibility, Google says normal indexing, useful original content, clear site structure and accurate visible information remain the foundation; no special AI schema is required: [Google's AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide). The new market sections add directly useful localized guidance and source links. Their factual and language quality still needs editorial review, and ranking or citation is not guaranteed.

Before replacing production, check the intended GitHub/Vercel project and environment, current sitemap and canonical URLs on the deployed domain, representative `/en`, `/ar`, `/fr/features` pages, and blog URLs against the production database. Do not infer production status from local source or a local server response.

## Local verification

- `next build --webpack` completed successfully, including TypeScript and static page generation.
- Direct TypeScript check passed. The browser showed `/ar` with a light root theme and the conversation image loaded at its natural width.
- The existing combined routing/SEO/locale Node tests could not run as written because their test loader does not resolve `server-only` and `@/` imports in the current source tree. This does not replace the successful production build or the local HTTP checks.
