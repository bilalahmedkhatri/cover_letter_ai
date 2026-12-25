# Blog keyword database update

Seven existing published blog records were updated in the configured AILetterGen database. The keyword additions are now saved in public.blog_posts.content_json, with updated_at set by the same transaction to **2026-12-25 01:39:29.715073 UTC**. No commit, push or deployment was performed. Database-backed content is already visible on the live website without a deployment.

## Verification

- All seven records were read back and matched the planned JSON exactly. Existing title, slug, locale, excerpt, metadata, publication status, published_at and content schema version were preserved.
- All original document nodes remain in order. The existing body H1 in article 20 was demoted to H2 with its text unchanged, retaining one page H1.
- The other **12 blog records** retained their timestamps in the transaction inventory.
- Local rendered HTML checks passed for every changed article: HTTP 200, one H1, each added section present exactly once, all added prose present, and original SEO metadata/canonical/hreflang/robots preserved. Live responses also retain the original SEO metadata and expose the new modification date.
- **Live limitation:** The already-deployed application still renders the previous source-managed additions. Browser DOM checks confirm both the database content and that overlay, causing duplicate added sections on all seven live articles. The corrective source change removes those overlays locally, where the sections render once. Deployment is explicitly prohibited for this task, so the live duplication remains pending a later approved deployment. No further database mutation or deployment was used to hide this condition.
- Local blog overlays were removed from services/keywordExpansion.ts and the blog route. Non-blog page additions remain local source copy. Complete live content was checked in the browser because the plain HTML parser does not resolve all production Suspense fragments.
- TypeScript, script syntax checks and git diff --check passed. No full production build or full regression suite was rerun for this database follow-up; the initial implementation's test results remain in the earlier report.
- Unverified free-access keywords were not added. The Russian comparison article without approved additions was not updated.
- Before/after document backups and the optimistic-lock update plan are saved under docs/seo-keywords/database-backup.local/ (git-ignored). Archived supporting copy is in blog-keyword-additions.json; verification evidence is in database-update-verification.json, database-rendering-verification.json and database-live-browser-checks.json.

## Updated articles

| ID | Language | Article | Previous updated_at (UTC) | New updated_at (UTC) | DB / local / live |
| --- | --- | --- | --- | --- | --- |
| 2 | ru | [Как написать сопроводительное письмо структура, пример и чек-лист](https://ailettergen.com/ru/blog/как-написать-сопроводительное-письмо-которое-заметят-практическое-ру) | 2026-12-17 04:03:28.899211+00 | 2026-12-25 01:39:29.715073+00 | DB/local verified; live duplicates pending code deployment |
| 10 | en | [5 Job Application Email Examples in Canada + Subject Lines](https://ailettergen.com/en/blog/job-application-email-examples-in-canada-templates-and-tips) | 2026-12-17 06:34:37.077365+00 | 2026-12-25 01:39:29.715073+00 | DB/local verified; live duplicates pending code deployment |
| 9 | en | [Cover Letter Examples for College Students in Canada: 5 Samples](https://ailettergen.com/en/blog/cover-letter-examples-for-college-students-in-canada-5-samples) | 2026-12-17 06:34:37.077365+00 | 2026-12-25 01:39:29.715073+00 | DB/local verified; live duplicates pending code deployment |
| 5 | ru | [Как написать деловое письмо нейросетью онлайн](https://ailettergen.com/ru/blog/как-написать-деловое-письмо-нейросетью-онлайн) | 2026-12-17 06:34:37.077365+00 | 2026-12-25 01:39:29.715073+00 | DB/local verified; live duplicates pending code deployment |
| 7 | ru | [Генератор писем ИИ деловое, официальное, 2027](https://ailettergen.com/ru/blog/генератор-писем-ии-деловое-официальное-2027) | 2026-12-17 06:34:37.077365+00 | 2026-12-25 01:39:29.715073+00 | DB/local verified; live duplicates pending code deployment |
| 20 | en | [Short Cover Letter Examples and Editing Checklist for 2026](https://ailettergen.com/en/blog/short-cover-letter-examples-and-editing-checklist-for-2026) | 2026-12-21 03:52:30.474705+00 | 2026-12-25 01:39:29.715073+00 | DB/local verified; live duplicates pending code deployment |
| 11 | en | [How to Find Jobs in Canada: A Practical Job Finder Guide](https://ailettergen.com/en/blog/how-to-find-jobs-in-canada-a-practical-job-finder-guide) | 2026-12-17 06:34:37.077365+00 | 2026-12-25 01:39:29.715073+00 | DB/local verified; live duplicates pending code deployment |
