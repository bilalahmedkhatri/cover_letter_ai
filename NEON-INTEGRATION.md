# Neon authentication integration

This package merges the supplied Next.js application, the approved native marketing/dashboard design files, and the authentication integration. It is source code for the existing application, not the static review Site. Nothing has been deployed and no production database has been changed.

## Routes

| URL | Behavior |
| --- | --- |
| /new-landing-page/login | Neon email/password sign-in |
| /new-landing-page/register | Neon registration |
| /new-landing-page/forgot-password | Request email OTP, then set a password |
| /new-landing-page/reset-password?token=... | Existing Neon token reset support |
| /en/login and other existing locale login routes | Same shared form, existing locale context |
| /en/dashboard | Existing protected, database-backed dashboard with new design wrapper |
| /en/dashboard/cover-letter/result | Existing result editor and generation context with design wrapper |
| /new-landing-page/dashboard and nested paths | Redirect to the protected /en/dashboard routes |

Marketing calls to action use same-origin dashboard URLs, so a staging test will not jump to production.

## Existing services reused

- `services/authClient.ts` and `lib/auth/server.ts` retain the installed Neon SDK. Login, signup, session refresh, OTP and token resets use its methods.
- `/api/auth/[...path]` delegates to Neon; it rejects foreign/missing origins for mutations and marks responses no-store.
- `/api/account` retains server-derived identity and existing owner-scoped SQL, with no-store responses.
- `server/accounts/store.mjs` and the existing billing store retain `DATABASE_URL` and parameterized PostgreSQL queries. Passwords are never written to application profile tables.
- No new database, password table, migrations, credentials, mock authentication, or cross-origin password proxy was added.
- Existing sign-out/account-switch logic and scoped workspace state remain intact.

## Hosting configuration

Use the existing server environment settings. Never prefix private credentials with NEXT_PUBLIC and never commit them.

| Variable | Purpose |
| --- | --- |
| NEON_AUTH_BASE_URL | Existing Neon Auth service URL |
| NEON_AUTH_COOKIE_SECRET | Existing server-side cookie secret, at least 32 characters as required by the SDK |
| DATABASE_URL | Existing Neon PostgreSQL account/history/billing database |
| DATABASE_URL_UNPOOLED | Existing migration configuration, where applicable |
| BILLING_SITE_URL | Exact HTTPS deployment origin; account mutation origin checks use it |

Preserve other existing AI/payment configuration. Set Neon trusted origins to the exact staging/production origins you intend to use. Do not disable the SDK's origin checks. The auth route expects the request URL's origin to match the browser Origin header; configure a reverse proxy with the application's public URL rather than weakening this check. Keep provider email verification, password policy, rate limiting and email delivery enabled/configured as appropriate in the existing Neon project. Do not rotate the cookie secret merely for this UI change.

Use a staging Neon branch/project if testing registrations or password resets should not affect live accounts. Run existing migrations only through your normal deployment process; this change adds none. Deploy the Next.js server, not a static export.

## Security behavior

- An actual session is checked after signup/sign-in before redirecting to the dashboard. Registration without a session shows verification guidance.
- Auth errors shown in the form are generic; raw provider/database errors are not displayed.
- Password confirmation is checked for signup/reset; mode changes clear password and OTP values.
- Reset tokens are not stored in browser storage. The reset URL remains usable until successful completion, when its token is removed. Existing Vercel telemetry strips query strings and fragments. Treat reset links as secrets and avoid logging query strings in hosting infrastructure.
- Concurrent form submission is blocked. Neon remains responsible for distributed abuse prevention and reset-code expiration/single use.
- Existing server session verification, HttpOnly/Secure SDK cookie handling, database ownership filtering and origin checks remain in use. No browser credential storage was added.

## Local checks and deployment tests

Run `npm ci`, `npx tsc --noEmit`, `node --test tests/auth-flow.test.mjs`, `npm run test:security`, `npm run test:accounts`, and `npm run build`.

After deploying with real configuration:
1. Register a test account and complete any verification email. Confirm a session is required for the dashboard.
2. Sign in, refresh the dashboard, then sign out and reopen a protected URL.
3. Request an OTP reset, try an incorrect/expired code, then reset successfully. Verify old password rejection and new password success.
4. Test the existing provider's token reset link if enabled. Confirm expired and already-used tokens are rejected.
5. Save a profile and generate a letter using test credits; inspect the result/history with that account.
6. In another account/browser profile, verify the first account's profile and history are inaccessible.

No real Neon session, email delivery, password reset, or live SQL connectivity was tested here because runtime credentials were not supplied. Automated SDK-dispatch tests use test doubles; database isolation tests use local PGlite.

## Baseline test issue

The original `test:accounts` suite also includes a marketing-content assertion. It expects `/guest-post` in `pageArticles`, but that entry is absent in the supplied source. The failing test and both associated data/routing files are byte-for-byte unchanged from the original ZIP. This content issue is independent of authentication; it has not been hidden or disabled.

## Dependency maintenance

Next.js was updated from 16.4.0 to 16.4.6 after its security build gate blocked the supplied version. Neon Auth 0.7.0-beta changed the session method types and broke the current application; its upgrade was rolled back to the existing 0.5.0-beta pending a separate compatible migration. The unresolved dependency audit findings are recorded in `docs/neon-dependency-audit.json`. Do not treat this source package as security-cleared for production solely on the basis of the UI checks.

## Baseline test issue

The original `test:accounts` suite also includes a marketing-content assertion. It expects `/guest-post` in `pageArticles`, but that entry is absent in the supplied source. The failing test and both associated data/routing files are byte-for-byte unchanged from the original ZIP. This content issue is independent of authentication; it has not been hidden or disabled.

## Dependency maintenance

The supplied Next.js 16.4.0 build was blocked by its security advisory check. Next.js was updated to 16.4.6 in the same release line. The audit-recommended Neon Auth version 0.7.0-beta and Zod 4.6.6 were selected, with the lockfile updated. Compatible transitive fixes were also applied. Better Auth packages are pinned through overrides to 1.7.7 (the patched release identified by the audit), and transitive Zod resolves to the direct patched version. These overrides require real-session staging verification and should be revisited when Neon publishes compatible patched pins. See VALIDATION.md for final results and remaining audit findings. Runtime Neon email/session behavior still requires staging verification after the SDK update.

## Security and layout update

The latest migration to `@neon/auth` 0.8.2, remaining audit findings, 401 diagnosis, full-width layout, and GSAP warning fix are documented in `SECURITY-MIGRATION.md`. Earlier dependency-maintenance notes above describe the previous attempt and are superseded by that file.
