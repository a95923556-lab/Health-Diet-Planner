# New Chat Handoff — Health Diet Planner

## Project
- GitHub: https://github.com/a95923556-lab/Health-Diet-Planner
- Branch: `main`
- Cloudflare Worker target: `health-diet-planner`
- Supabase project ref: `vjuqjbhedzuhdfjdxojo`
- Supabase region: `eu-west-1`
- Cloudflare account: connected account (ID held in connected integration context)

## Verified infrastructure
- R2 buckets created and listed successfully on 2026-12-24:
  - `health-diet-planner-public` (APAC, Standard)
  - `health-diet-planner-private` (APAC, Standard)
  - `health-diet-planner-ai-temp` (APAC, Standard)
- Cloudflare Worker scripts list was empty before deployment.
- Supabase project is ACTIVE_HEALTHY, but public schema had zero tables and migration history was empty at inspection time.
- Supabase Edge Functions list was empty at inspection time.
- No GitHub Actions runs existed before CI was added.

## Latest GitHub work
- Added `.github/workflows/ci.yml` on `main` in commit `c84bc1bafb4f1fe521f5c40c644d0d58bc06931c`.
- CI checks: TypeScript, existing unit tests, Vite production build.
- First CI run: https://github.com/a95923556-lab/Health-Diet-Planner/actions/runs/51570807769 — queued at last check; verify its final status before relying on it.

## Known blockers / risks
- Existing Worker AI, media, and billing route modules are placeholders returning HTTP 501.
- Worker code does not currently verify Supabase JWTs or enforce user ownership before protected operations.
- `package.json` has no Wrangler dependency and no `package-lock.json`; repo still contains `bun.lock`, contrary to npm-only project rule.
- Existing Supabase migration `supabase/migrations/0001_initial_schema.sql` is present but has NOT been applied. It needs a security/RLS review before application; live DB is currently empty.
- `docs/PROJECT_WORKING_RULES.md`, `docs/NEW_CHAT_HANDOFF.md`, and `PROJECT_ROADMAP.md` did not exist before this handoff was added.
- No custom public R2 domain has been configured; do not expose `r2.dev` as production media delivery.
- Stripe secrets and webhook configuration are not set; do not enable payment checkout until verified.
- GitHub Actions CI is not yet confirmed passing; Cloudflare Worker deployment and live site URL are not yet verified.

## Next steps
1. Verify the first CI run and fix only evidenced failures.
2. Add a reproducible npm lockfile and project-local Wrangler dependency, then run Wrangler types and dry-run.
3. Review and harden the initial Supabase migration, then apply it only after validating RLS policies and migration safety.
4. Implement Worker JWT verification, role/ownership authorization, R2 image processing and secure private delivery.
5. Implement Workers AI calls against current model API and strict schemas; do not log private prompts.
6. Keep billing disabled until Stripe configuration and signature/idempotency handling are ready.
7. Deploy exact verified commit to Cloudflare and test /api/health and app routes.
8. Update this handoff and roadmap after each verified milestone.
