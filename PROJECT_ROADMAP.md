# Health Diet Planner — Roadmap

## Platform foundation
- [x] Create and verify public, private, and AI temporary R2 buckets in APAC.
- [x] Connect R2 bindings to the Cloudflare Pages Functions project.
- [x] Configure Workers AI binding and Pages Functions routing.
- [ ] Verify latest Pages deployment and live `/api/health`.
- [ ] Commit a reproducible npm lockfile.
- [ ] Confirm CI TypeScript, unit tests, and production build all pass on latest main.

## Authentication and data security
- [x] Apply initial Supabase schema and enable RLS on all 50 public tables.
- [x] Move SECURITY DEFINER helpers into non-exposed private schema.
- [x] Add signup profile trigger; never trust browser role metadata.
- [x] Add Supabase sign-up/sign-in/reset and route guards.
- [x] Persist onboarding health, preferences, safety disclosures, allergens, and dietary restrictions.
- [x] Enforce server-side AI daily quotas using authenticated DB identity.
- [ ] Set production Supabase Site URL/redirect allowlist and email delivery.
- [ ] Enable leaked-password protection.
- [ ] Persist diary, hydration, weight, plans, groceries, and chat history to Supabase and hydrate them on login.

## AI and media
- [x] Add authenticated Workers AI chat and recipe endpoints.
- [x] Add authenticated vision food scanner endpoint with allergen checks.
- [x] Resize/re-encode scanner images and delete temporary R2 objects after inference.
- [ ] Validate live AI inference in a controlled owner-approved usage test.
- [ ] Implement general public/private media upload, file validation, image compression, and owner-authorized retrieval.
- [ ] Add durable AI observability and safety review workflow.

## Catalog and professional workflows
- [x] Seed allergen and dietary restriction reference tables.
- [ ] Populate food and recipe catalogs from reviewed, attributable sources; verify nutrition values and allergen mappings.
- [ ] Complete nutritionist verification, availability, consultation assignment, and review workflows.
- [ ] Bootstrap the first admin role securely through a controlled owner process.

## Billing and product QA
- [x] Keep checkout explicitly disabled until Stripe is configured.
- [ ] Implement Stripe checkout, signed webhooks, idempotency, and server-side entitlement changes.
- [ ] Run role isolation, data ownership, accessibility, responsive, PWA, and error-path manual tests.
- [ ] Owner acceptance and production health-data use remain pending until cloud sync and manual tests are complete.
