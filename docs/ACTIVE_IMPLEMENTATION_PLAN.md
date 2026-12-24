# Active Implementation Plan — Cloudflare + R2 Foundation

## Scope
Prepare the existing Health Diet Planner repository and connected Cloudflare/Supabase projects for a safe first Cloudflare deployment. Work only on GitHub main.

## Verified baseline
- R2 public/private/AI-temp buckets created and verified in APAC.
- Worker source currently contains placeholder AI, media, and billing handlers.
- Supabase live project was healthy but had no public tables and no applied migrations at inspection time.
- Existing initial migration requires review before application.
- Cloudflare Worker was not deployed at inspection time.

## Work sequence
1. Verify bucket bindings and Cloudflare target.
2. Establish CI for typecheck, tests, and Vite build.
3. Review package manager, Wrangler dependency and reproducible lockfile.
4. Review Supabase migration for RLS and role escalation issues before applying.
5. Implement authenticated Worker routes, R2 upload validation/compression, and private media ownership.
6. Implement Workers AI routes and safe schema validation.
7. Keep Stripe checkout disabled until provider secrets, product/price mapping and webhook verification are configured.
8. Deploy the exact verified main commit and validate live endpoints.
9. Complete manual owner acceptance.

## Acceptance gates
- No secrets committed or exposed.
- RLS is not weakened; every exposed private table has correct policies.
- Uploads validate actual file signatures and are resized/re-encoded/compressed; reject processed images that are not smaller.
- Private R2 objects are never publicly addressable.
- No sensitive health/chat data is cached or logged by default.
- CI, build, Worker dry-run, deployment, and production health are individually verified.
- Owner manual tests remain pending until explicitly confirmed.
