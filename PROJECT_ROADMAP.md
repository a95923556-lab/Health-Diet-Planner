# Health Diet Planner — Roadmap

## Platform foundation
- [x] Create and verify public, private, and AI temporary Cloudflare R2 buckets in APAC.
- [ ] Connect R2 bindings to deployed Worker and verify object operations.
- [ ] Add repeatable npm lockfile and pinned local Wrangler.
- [ ] Run TypeScript, unit tests, production build and Wrangler dry-run in CI.
- [ ] Deploy Worker + Vite static assets to Cloudflare; verify exact commit and live behavior.

## Security and data
- [ ] Review initial Supabase schema/migration before application.
- [ ] Enable RLS on every exposed table and add owner/role-specific policies.
- [ ] Implement Worker Supabase JWT validation and server-side authorization.
- [ ] Implement secure public/private/temporary R2 media routes and image compression.
- [ ] Verify PWA caches only safe static app-shell resources.

## AI and billing
- [ ] Implement Workers AI routes with request validation, safe outputs and quotas.
- [ ] Evaluate text/vision model behavior and allergen safety with synthetic fixtures.
- [ ] Configure AI Gateway controls/observability without logging sensitive prompts.
- [ ] Implement Stripe checkout/webhooks only after secrets and product/price mapping are configured.

## Product QA
- [ ] Run role-isolation, error-path, accessibility, responsive and PWA manual tests.
- [ ] Owner acceptance remains pending until manual tests are confirmed.
