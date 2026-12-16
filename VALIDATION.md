# Validation

- `npm run build`: passed with Next.js 16.4.6.
- `npm run test:auth`: 5 passed.
- `npm run test:security`: 34 passed.
- `npm run test:accounts`: 8 passed, 1 pre-existing marketing-content assertion fails for missing `/guest-post` pageArticle. Relevant original source files were unchanged.
- Live Neon sign-in, registration, email OTP and PostgreSQL connectivity require deployed server configuration and were not exercised.
- `npm audit`: 7 findings (0 critical, 3 high, 4 moderate). The deprecated Neon Auth SDK has been replaced by @neon/auth 0.8.2; hosted sign-in and reset flows still require full staging verification. The audit JSON is in `docs/neon-security-audit.json`.
