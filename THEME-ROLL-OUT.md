# App-wide theme rollout

- `/en` renders the approved new landing page directly, with its full-width pale sage surface, shared header/footer, motion and skeleton artwork. The prior `/new-landing-page` root redirects temporarily to `/en`; supporting review paths remain available during transition.
- The new landing navigation points to existing `/en` supporting pages and its sign-in link points to the working `/new-landing-page/login` route. Calls to action enter the protected `/en/dashboard` route.
- Every route under `/[locale]/dashboard` now uses the same ambient workspace wrapper. The existing DashboardShell, chat history, account menu, account requests, generation and result controls remain functional; they share the sage/light surface and green focus accents.
- Dashboard styling is scoped to the dashboard wrapper, including sidebar and account menu portal, so the product UI does not depend on the global dark theme. The user-visible dark/light toggle has been removed from that scoped account menu.
- Mobile sidebar retains its existing collapsed navigation; reduced-motion handling remains in the ambient component.

## Verification

`npm run build` and TypeScript checks passed. `npm run test:security` (34 tests) and `npm run test:auth` (5 tests) passed. `npm run test:seo` currently fails in the supplied baseline because direct Node test execution cannot resolve `@/lib` imported from `app/sitemap.ts`; no sitemap source was changed in this rollout.

The supplied package is intended for a Next.js deployment. Authenticated browser QA against a real Neon account and visual QA on the user's local screen remain to be performed; no production deployment or database mutation occurred.
