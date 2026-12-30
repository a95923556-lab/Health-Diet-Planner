# Health Diet Planner — Roadmap

## Platform foundation
- [x] Create and verify public, private, and AI temporary R2 buckets in APAC.
- [x] Bind R2 and Workers AI to Cloudflare Pages Functions.
- [x] Add Pages Functions routing and health endpoint.
- [x] Remove stale Bun lock so Pages builds using npm.
- [x] CI TypeScript, unit tests and Vite build passed on main commit `5a632fc`.
- [ ] Commit reproducible npm lockfile.
- [ ] Confirm latest Pages deployment and manually verify live `/api/health`.

## Authentication and data security
- [x] Apply Supabase schema; all 50 public tables have RLS enabled.
- [x] Move SECURITY DEFINER helpers to non-exposed private schema.
- [x] Add trusted auth profile trigger; never trust browser role metadata.
- [x] Implement Supabase signup/sign-in/reset and route guards.
- [x] Persist onboarding profile, preferences, safety disclosures, allergens and restrictions.
- [x] Persist and hydrate food diary, hydration and weight records.
- [x] Enforce server-side AI quotas (5 free / 50 premium).
- [ ] Set Supabase Site URL/redirect allowlist and production email delivery.
- [ ] Enable leaked-password protection.
- [ ] Persist meal plans, grocery/pantry data, habits and AI chat history to Supabase.

## AI and media
- [x] Implement authenticated AI chat and recipe endpoints.
- [x] Implement authenticated vision scanner with allergen checks.
- [x] Compress scanner images and clean temporary R2 objects.
- [ ] Run controlled live AI inference test with owner acceptance of usage charges.
- [ ] Implement general private/public media upload, validation, compression and owner-authorized retrieval.

## Catalog and professional workflows
- [x] Seed allergen, dietary restriction and nutrition-source references.
- [ ] Populate food/recipe catalogs from reviewed attributable data and verified allergen mappings.
- [x] Add secure Admin Recipe Management: create/edit, draft/publish, ingredients, steps, tags, allergens and nutrition estimates; public pages load published database recipes.
- [ ] Complete nutritionist verification, consultation assignment and plan review.
- [x] Bootstrap first admin role via a controlled owner process (owner account role verified in Supabase).

## Billing and product QA
- [x] Keep checkout explicitly disabled until Stripe is configured.
- [ ] Implement Stripe checkout, signed webhooks, idempotency and entitlements.
- [ ] Run full role isolation, data ownership, accessibility, responsive and PWA manual QA.
- [ ] Owner acceptance and production health-data use remain pending until remaining cloud sync and manual tests are complete.


## Visual quality
- [x] Add recipe-specific berry-and-chia protein oat bowl image on listing and detail views (`rec-644`); pending live visual acceptance.
- [x] Add professional food photography to shared meal/recipe visuals with graceful SVG fallback and lazy loading.
- [x] Add category-based food thumbnails to Food Database and imagery to AI-generated recipe drafts.
- [ ] Owner visual acceptance of image rendering and crop quality on desktop/mobile.
- [ ] Replace nutritionist initials only when real, verified, consented profile photos are available.

## Admin navigation
- [x] Add a direct `Add Recipes` link beneath the existing Admin Console navigation items on desktop and mobile; route remains admin-role protected (commit `449a2edef145cf848ed98bd8cf9fc22bae772db4`).


## Theme and accessibility
- [x] Add persistent light/dark theme preference with an accessible moon/sun toggle in the public home header and app workspace headers.
- [ ] Verify contrast and layout across public, authenticated, admin and nutritionist pages on desktop/mobile.
- [ ] Verify CI and production deployment for the theme commit.


## Navigation
- [x] Add a direct Home shortcut to the top header across public and workspace pages.
- [ ] Verify CI and production deployment for the home shortcut.
