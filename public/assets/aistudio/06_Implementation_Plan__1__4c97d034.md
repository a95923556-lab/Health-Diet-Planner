# Health Diet Planner — Implementation Plan

**Document:** `06_Implementation_Plan.md`  
**Product:** Health Diet Planner  
**Version:** 1.0  
**Execution target:** Google AI Studio, one complete build pass followed by one compare/finalize pass  
**UI source:** Latest Stitch ZIP attached from Google Drive

---

## 1. Execution directive for Google AI Studio

Build the complete Health Diet Planner website in one coherent implementation. Read and reconcile all six project documents and the supplied Stitch UI ZIP before coding. The Stitch ZIP's actual screen HTML/code and assets are the UI source of truth. Reuse/convert that code into React + TypeScript; do not create a replacement design.

Do not create the live Supabase project or database in Google AI Studio. Implement a complete Supabase-ready data/service layer whose tables, columns, relationships, and RLS expectations match `05_Backend_Schema.md`. The live database is created later by ChatGPT using the approved schema and actual code.

The application must use Cloudflare Workers AI from server-side Cloudflare Workers, Cloudflare AI Gateway controls/observability where configured, and Cloudflare R2 for all media. Do not use Supabase Storage, Vercel, client-side provider secrets, or direct browser-to-model requests.

## 2. Source files and precedence

Use these sources in this order:

1. `04_UI_UX_Design_Brief.md` and latest Stitch ZIP for visual presentation and screen structure.
2. `01_PRD.md` for product scope, audience, features, safety, and business rules.
3. `03_App_Flow.md` for exact routes, navigation, role guards, and state behavior.
4. `05_Backend_Schema.md` for exact table/column names, relationships, and RLS boundaries.
5. `02_TRD.md` for architecture, service contracts, bindings, environment variables, security, PWA, and deployment.
6. This file for implementation order, dependencies, and QA gates.

If a conflict exists between the documents, do not silently invent a resolution. Report the exact conflict and use the safer rule: preserve the Stitch visual design, preserve the explicit user/product requirement, and protect private data. Keep route/table/column identifiers consistent across every document and code file.

## 3. Single-pass internal build order

The following is the internal execution sequence for AI Studio, not a sequence of separate user prompts.

### Step 1 — Inspect and map the Stitch ZIP

- Inspect all 30 screen folders and both desktop/mobile exports.
- Read the actual `code.html`, screenshots, design-system document, and local assets.
- Create an internal screen-to-component and route map from `03_App_Flow.md`.
- Inventory image/icon assets and preserve relative placement/crop.
- Identify repeated visual patterns and implement reusable React components from the actual HTML. The design-system document references a `components/` sticker-sheet folder that is absent from this export; do not expect it or generate a different UI as a substitute.
- Record any mismatch between current ZIP and UI brief; retain the current approved screen design and implement the documented features with minimal additions.

**Checkpoint:** Every route and all 60 responsive screen references are accounted for before feature wiring begins.

### Step 2 — Establish the project foundation

Create/verify:

- React + TypeScript + Vite setup.
- React Router routes matching all 30 route definitions exactly.
- Shared application shells for Guest, User, Nutritionist, and Admin.
- Global error boundary, loading states, toast/dialog system, form validation, route not-found screen.
- Design tokens, typography, spacing, responsive behavior, icon system, and image utility components.
- Translation framework with English default and Urdu locale; proper RTL switching and persistence.
- Unit conversion utilities with canonical metric storage and locale-aware display.
- Type-safe environment configuration and no hard-coded secrets.

**Checkpoint:** All 30 routes render their correct screen structure at desktop and mobile reference sizes, using local ZIP assets.

### Step 3 — Convert the Stitch UI to React components

Implement the 30 screen components listed in `03_App_Flow.md`. Use common components where patterns repeat, but do not flatten unique page composition into a generic template. Preserve screen-specific layouts, hero imagery, cards, tables, charts, navigation, and mobile bottom navigation.

Create full desktop/mobile parity. Controls must either perform their intended behavior or clearly appear disabled with an explanation. No dead anchors or nonfunctional buttons.

**Checkpoint:** Visual comparison against the Stitch screenshots has no material regression; navigation links and anchors resolve.

### Step 4 — Implement authentication and onboarding

- Configure browser Supabase client with public URL and publishable/anon key from Vite env.
- Implement sign-up, sign-in, sign-out, email verification, password recovery, and session refresh.
- Implement role-aware route guards; do not infer role from client-editable metadata.
- Implement the eight-step onboarding flow, partial save/resume, age 18+ gate, preferences, allergies/custom allergens, safety check, units/locale, and review.
- Persist profile data using exact tables/columns from `05_Backend_Schema.md`.

**Checkpoint:** Auth and onboarding are functional with loading, validation, verification, expired-session, and recoverable error states.

### Step 5 — Implement core Supabase-ready data/services

Build typed repository/service functions for:

- Profiles, health profiles, preferences, allergens, and restrictions.
- Food sources, food items, portions, aliases, recipes, recipe ingredients/steps/tags.
- Diet plans, days, meals, food diary entries, and food scan session metadata.
- Progress goals/weight entries, hydration, habits, grocery lists/items, pantry.
- Nutritionist profile/directory, availability, consultation requests, assignments, and plan reviews.
- Subscriptions, billing metadata, notifications, support, media metadata, AI history/usage, admin audit, feature flags.

Use the exact names in `05_Backend_Schema.md`. Use typed response objects and runtime validation at API boundaries. Avoid mock data in production paths; seed fixtures should be clearly marked demo/test only.

**Checkpoint:** All read/write services compile and are structured for Supabase RLS. Cross-user access is never implemented solely as a frontend filter.

### Step 6 — Implement deterministic nutrition calculations

- Implement versioned server-side calculation helpers for BMR/TDEE/energy targets and macro targets only after choosing and documenting the calculation method and valid population assumptions.
- Keep units canonical and conversions deterministic.
- Keep calculation code separate from AI prompt text.
- Expose assumptions and mark outputs as estimates.
- Add validation for bounds, missing inputs, and high-risk safety cases.
- Do not label a calculation as clinically validated unless it has actually undergone the required review.

**Checkpoint:** Unit tests cover representative age/height/weight/activity and unit conversion cases, including invalid/unavailable inputs.

### Step 7 — Implement Cloudflare Worker API and security layer

Create a TypeScript Worker entrypoint and API handlers for the contracts in `02_TRD.md`:

- `/api/ai/diet-plan`
- `/api/ai/recipe`
- `/api/ai/chat`
- `/api/ai/food-identify`
- `/api/food/barcode-lookup`
- `/api/upload`
- `/api/private-media/:assetId`
- `/api/billing/checkout`
- `/api/billing/webhook`
- `/api/health`

For every protected route: verify the Supabase JWT, validate role/entitlement, validate request schema, apply rate and size limits, and return a safe response. Keep provider secrets and privileged Supabase credentials in Cloudflare secrets only. Prefer user JWT + RLS for database work; use a service-role/secret key only for a narrow server-only task that cannot safely be done with RLS.

**Checkpoint:** Negative tests prove unauthenticated users, other users, and wrong roles cannot use protected operations or access private media.

### Step 8 — Integrate Cloudflare Workers AI and AI Gateway

- Add `AI` binding in `wrangler.jsonc` and access it only via `env.AI` in the Worker.
- Check the current Cloudflare model catalog at implementation time; select separate models if tasks require different text/vision capabilities.
- Evaluate English and Urdu quality, structured JSON conformance, vision capability, latency, and cost.
- Use strict structured output schemas and validate model responses before storing or returning them.
- Implement allergen checks and health-safety gating before/after inference.
- Add request quotas, usage tracking, timeout/retry strategy, request IDs, and safe fallback responses.
- Configure AI Gateway for observability and controls; keep personalized health responses out of shared caches by default.
- Record model and usage metadata in `ai_usage_events`; do not log raw sensitive prompts by default.

**Checkpoint:** AI Diet Planner, AI Recipe Creator, AI Nutrition Assistant, and AI Food Scanner workflows all require user review/confirmation where data changes. Safety evaluation suite passes.

### Step 9 — Integrate Cloudflare R2

- Create/bind the three planned R2 buckets: public, private, and AI temporary.
- Implement Worker-proxied upload and private media delivery.
- Validate MIME type and actual file signature, size, user ownership, role, and quota.
- Resize/compress images where appropriate.
- Store only object key/metadata in `media_assets`.
- Configure public custom domain; do not use `r2.dev` for production.
- Add cleanup/lifecycle for temporary scanner images and delete operations.
- Do not use Supabase Storage.

**Checkpoint:** Authorized upload/read/delete works; unauthorized private reads fail; temporary media expires; all public URLs are intentional.

### Step 10 — Implement product features and role workspaces

Complete the feature flows in `03_App_Flow.md`:

1. Dashboard and diet plan create/view/edit/activate/archive.
2. Calendar, meal detail, meal swap, and food diary.
3. Recipe Explorer, Recipe Detail, save/log/add-to-plan/add-to-grocery.
4. AI Recipe Creator and food database.
5. Photo/barcode scanner, candidate review, and explicit diary confirmation.
6. Progress, optional weight trend, hydration, habit logs, grocery and pantry.
7. AI Nutrition Assistant with safe boundary and optional action confirmation.
8. Nutritionist directory/profile/consultation and assigned workspace.
9. Membership, checkout, billing status, notifications, help and settings.
10. Admin overview, users/roles, catalog, AI analytics/safety queue, settings and audit log.

Implement empty/loading/error/success/offline states for every data-driven section.

**Checkpoint:** Primary user, nutritionist, and admin acceptance flows pass end-to-end with test accounts and role isolation.

### Step 11 — Payments and entitlements

- Implement Stripe Billing behind a provider adapter.
- Create checkout session on Worker using trusted server plan/price mapping.
- Verify webhook signature and process events idempotently using unique provider event ID.
- Update `subscriptions` only on trusted server/webhook path.
- Apply Premium entitlement centrally in API and route guards; frontend display is not authorization.
- If Stripe eligibility or country support blocks launch, leave checkout disabled with clear configuration state rather than collecting fake payments.

**Checkpoint:** Test checkout, active/past_due/cancelled states, renewal, webhook retry/idempotency, and entitlement revocation.

### Step 12 — PWA, offline, and update behavior

- Add manifest and icons (192, 512, maskable, Apple touch icon).
- Implement install prompt and iOS Add to Home Screen instructions.
- Provide offline and update-available views.
- Cache app shell and safe static assets only.
- Never cache private API responses, auth responses, personal health data, plans, diary, or AI responses.
- Do not show successful form submission while offline.

**Checkpoint:** Install, offline, update, and privacy-cache tests pass on supported mobile and desktop browsers.

### Step 13 — Final visual polish, QA, and security review

- Compare each screen with Stitch screenshots on desktop and mobile.
- Test tablet/responsive states and Urdu RTL layout.
- Check all routes, links, anchors, dialogs, buttons, forms, and navigation destinations.
- Verify no broken image paths or unlicensed/unexpected external assets.
- Run unit, component, integration, E2E, RLS, Worker, and PWA tests.
- Run dependency/security checks and secret scanning.
- Test accessibility, focus order, contrast, reduced motion, and screen reader labels.
- Run production build and Cloudflare preview; fix build/config issues.

**Checkpoint:** Build succeeds, no critical/high security issue remains, and all acceptance criteria in `01_PRD.md` are met.

## 4. Required project files and configuration

At minimum, the exported repository must contain:

```text
package.json
package-lock.json
.npmrc                 # exactly: legacy-peer-deps=true
index.html
vite.config.ts
tsconfig.json
wrangler.jsonc
src/
worker/                # or clearly separated Worker source directory
public/
  icons/
supabase/
  migrations/           # schema migrations prepared for later deployment
  tests/                # RLS pgTAP tests
```

Do not leave `bun.lock` or `bun.lockb`. Keep generated build output out of Git unless the repository workflow explicitly requires it.

### 4.1 Build and deploy settings

- Build command: `npm run build`
- Vite output: `dist`
- Deploy command: `npx wrangler deploy`
- Cloudflare SPA fallback: `not_found_handling: "single-page-application"` in the applicable Wrangler static-assets configuration.
- Configure the Workers AI binding `AI` and required R2 bindings.
- Set required `VITE_*` values in Cloudflare build environment before production build.
- Set Worker secrets via Cloudflare dashboard or Wrangler secret command; never commit secrets.
- Use the current supported Node.js LTS version compatible with installed Vite/Wrangler packages and pin it in project metadata/documentation.

If the selected Cloudflare Vite plugin generates a deployment manifest, keep its generated configuration consistent with the required `dist` output, SPA routing, Worker entrypoint, AI binding, and R2 bindings. Do not create a contradictory second configuration.

## 5. Environment variable checklist

Use the names selected in `02_TRD.md`. In particular:

**Vite build-time public variables**
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` OR `VITE_SUPABASE_PUBLISHABLE_KEY` (one name only)

**Cloudflare Worker variables/bindings**
- `APP_ENV`
- `PUBLIC_MEDIA_BASE_URL`
- `CORS_ALLOWED_ORIGINS`
- `AI_GATEWAY_ID` (when named gateway is configured)
- `AI_MODEL_CHAT`
- `AI_MODEL_PLAN`
- `AI_MODEL_RECIPE`
- `AI_MODEL_VISION`
- `AI` binding
- `R2_PUBLIC`, `R2_PRIVATE`, `R2_AI_TEMP` bindings

**Cloudflare Worker secrets**
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `SUPABASE_SERVICE_ROLE_KEY` only if a specific server-only operation requires it. Avoid requiring it for routine user requests.

No secret, service-role key, payment secret, Cloudflare account token, or private R2 credential is permitted in `VITE_*` variables or frontend files.

## 6. Dependencies and handoff requirements

- Supabase project/database creation is a later ChatGPT + Supabase task, not part of AI Studio Pass 1/Pass 2.
- R2 bucket creation is a later Cloudflare/ChatGPT connected-tool task, not a frontend task.
- AI Studio must provide exact environment variable names and where each is configured.
- AI Studio must provide a report of routes implemented, screens mapped, API contracts created, tables referenced, AI features integrated, R2 bindings used, tests run, and known gaps.
- The GitHub export must preserve the complete project, migrations, tests, `.npmrc`, and `package-lock.json`.

## 7. Pass 2 comparison/finalization checklist

When the first build is complete, re-read all six docs and the same Stitch ZIP. Compare actual code against requirements. Repair omissions and visual regressions without replacing the design.

### Product completeness
- All 30 routes implemented and wired.
- Guest, User, Premium entitlement, Nutritionist, Admin experiences respect access rules.
- Onboarding eight steps complete and persisted.
- All key actions work; no placeholder buttons that claim success.
- Loading, empty, error, offline, and permission states present.

### UI fidelity
- Stitch ZIP HTML/code remains the design source.
- Desktop and mobile are both implemented.
- Same core fields and functions on both breakpoints.
- Colors, typography, spacing, grid, imagery, navigation, and visual hierarchy match.
- English and Urdu/RTL are usable.

### Backend readiness
- Frontend service/table/column names match `05_Backend_Schema.md` exactly.
- RLS expectations and tests exist for all exposed tables.
- No secret is in browser code.
- R2 is used for all media; no Supabase Storage code.
- Worker validates auth, role, quota, payload, and ownership.

### AI readiness
- All AI calls originate in Worker.
- Workers AI binding works in deployed environment.
- AI model choices are current and documented.
- Structured responses are schema-validated.
- Allergen and medical-safety checks are tested.
- AI usage and failure metrics are recorded without unnecessary prompt logging.

### PWA and deployment
- Manifest, icons, service worker, install, offline, update states work.
- No private/auth/API data is cached.
- `npm run build` succeeds and output is `dist`.
- `npx wrangler deploy` succeeds in Cloudflare preview.
- `wrangler.jsonc` has correct Worker/AI/R2/static-assets/SPAs config.
- `package-lock.json` present, Bun locks absent, `.npmrc` correct.

## 8. Final implementation report format

At the end of Pass 1 and Pass 2, provide a concise but complete report with:

1. Screens/routes completed (30/30 with desktop/mobile status).
2. Features implemented and any intentionally disabled capabilities.
3. React/TypeScript folder structure and key services.
4. Supabase tables/columns referenced and migration/test files prepared (clearly state that no live database was created).
5. Cloudflare Worker endpoints, Workers AI binding/model configuration, AI Gateway status, and R2 bindings/bucket names expected.
6. Exact environment variable list, classification (public variable, Worker variable, secret, binding), and where each is configured.
7. Build/test results and Cloudflare deploy-readiness.
8. Known issues and exact next action for each.

Do not claim successful live integration, database creation, bucket creation, payment activation, or production deployment unless the relevant service was actually connected and verified.
