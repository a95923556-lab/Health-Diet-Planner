# Active Implementation Plan — Production Backend Completion

## Scope
Continue the existing Health Diet Planner on GitHub `main` and the connected Cloudflare/Supabase projects. Do not create branches or PRs.

## Completed and verified infrastructure
- R2 public/private/AI-temp buckets created in APAC.
- Cloudflare Pages Functions routing enabled with R2 and Workers AI bindings configured in Wrangler.
- Supabase initial schema applied; 50 public tables all have RLS enabled.
- Anonymous table privileges checked: anon cannot read profiles or health profiles.
- RLS security helpers moved to non-exposed `private` schema.
- Allergen/dietary restriction reference catalogs seeded.
- Server-side daily AI quotas created: 5 free / 50 active premium requests.
- Supabase security advisor has only the leaked-password-protection warning; performance advisor reports unused indexes only.

## Implemented in source
- Supabase auth signup/sign-in/password reset, session/profile hydration, route guards.
- Onboarding persistence for health profile, preferences, disclosures, allergens and restrictions.
- Authenticated AI chat, recipe and food image analysis Pages Functions.
- Allergen filtering merges server-saved and active UI choices.
- Food scanner image compression and temporary R2 cleanup.
- Explicit disabled billing checkout response until Stripe is configured.
- CI workflow and Pages build configuration; stale Bun lock removed so Pages can install with npm.

## Verification gates still open
1. CI must pass TypeScript, unit tests and Vite production build on latest main.
2. Latest Cloudflare Pages deployment must complete; verify `/api/health` returns healthy AI/R2 bindings.
3. Test Supabase signup/confirmation/login and onboarding manually after auth redirect/SMTP settings are configured.
4. Test AI inference only in a controlled usage test because model calls can incur charges.
5. Persist all remaining personal app data (diary, water, weight, meal plans, groceries, AI conversation history) to Supabase before production health-data use.
6. Populate food/recipe catalogs from reviewed attributable sources; do not treat demo seeds as verified nutrition.
7. Implement general private/public media upload and owner-authorized retrieval.
8. Implement Stripe only after real provider credentials, price mapping and webhook verification are configured.
9. Complete admin bootstrap and nutritionist verification workflows.

## Owner-only dashboard tasks
- Supabase Authentication URL Configuration: Site URL `https://health-diet-planner.pages.dev`; allow required production and preview redirect URLs.
- Enable leaked-password protection.
- Configure production SMTP and verify email/reset delivery.
- Complete manual owner acceptance and cross-device checks after cloud sync is implemented.

## Safety constraints
- Never expose service-role keys, Stripe secrets, or private keys.
- Do not weaken RLS or test using real user health data.
- Do not claim production completion until CI, Pages deployment, runtime health, owner auth, AI, and manual tests are independently verified.


## Visual polish — 2026-12-29
- [x] Replace abstract meal SVGs with theme-matched, responsive food photography across landing, dashboard, meal plan, meal swap, recipe list and recipe detail surfaces.
- [x] Add food photography thumbnails to Food Database rows and generated AI recipe drafts.
- [x] Keep a local SVG fallback for failed external image requests; lazy-load and asynchronously decode photography.
- [ ] Verify image rendering on production desktop/mobile and check external image availability in the owner's browser.
- Note: Nutritionist profile initials remain until verified, consented headshots are supplied; do not imply stock portraits are real professionals.


## Admin recipe management — 2026-12-29
- [x] Add protected Admin Recipe Management page and route.
- [x] Add database-backed recipe editor with title, description, cuisine, timings, servings, difficulty, ingredients, steps, tags, allergen codes, nutrition estimates, visual theme and optional image URL.
- [x] Add transactional admin save RPC and admin-only RLS policies for recipe child records; tested the RPC as the configured admin in a rolled-back transaction.
- [x] Load published database recipes on public listing and detail pages; drafts remain restricted by RLS.
- [x] GitHub CI passed for commit `61f9f798ea659234ccd17fa68c8e0ab5d77fc40a` (TypeScript, unit tests, production build).
- [ ] Owner manual acceptance: create draft, edit, publish, verify public page, then delete a clearly labelled test recipe.

## Admin navigation shortcut — 2026-12-30
- [x] Added `Add Recipes` as a direct Admin Console navigation item on desktop and mobile, linking to the existing protected `/admin/recipes` route.
- [ ] Verify CI and the Cloudflare Pages deployment for commit `449a2edef145cf848ed98bd8cf9fc22bae772db4`; owner visual acceptance remains pending.

## Site-wide interaction polish — 2026-12-30
- [x] Add a restrained page-entry transition for main content.
- [x] Add consistent hover lift and pressed feedback for enabled buttons and button-role controls.
- [x] Add smooth navigation-link, form-focus and bordered-card micro-interactions.
- [x] Preserve the existing reduced-motion accessibility override.
- [ ] Verify CI, production deployment, and owner visual acceptance across desktop/mobile.
- Implementation commit: `65a8db854a764ab65bf7c283f84ab119223f008c`.


## Dark theme — 2026-12-30
- Implemented a persistent light/dark theme preference using browser local storage, defaulting to light for first-time visitors.
- Added a moon/sun toggle to the public home header (desktop and mobile) and theme controls to authenticated, admin and nutritionist headers.
- Added shared dark surface, text, border and form-control styling while retaining light theme as the default.
- Automated verification, CI, production deployment and owner visual acceptance are pending.


## Home shortcut — 2026-12-30
- Added a persistent home icon shortcut to the public header and authenticated, admin, and nutritionist workspace headers; it navigates directly to `/`.
- CI, production deployment and visual acceptance remain pending.
