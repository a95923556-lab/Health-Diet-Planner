# Health Diet Planner — Project Working Rules

- Source of truth: GitHub `main`, verified Supabase schema/migrations, and approved product/technical requirements in `public/assets/aistudio/`.
- Work directly on `main`; do not create branches or pull requests.
- Stack: React + TypeScript + Vite, Supabase Auth/Postgres/RLS, Cloudflare Workers + Static Assets, Cloudflare R2. Never use Supabase Storage.
- Keep secrets out of browser bundles, Git, logs, and chat. Use Cloudflare Worker secrets. Never weaken authentication, authorization, or RLS.
- Verify live schema and migration history before applying DDL. Use labelled test data only; do not test with real customer records.
- Every upload must validate actual file signature, MIME and size, resize/re-encode/compress images, and block if processed bytes are not smaller.
- Private media must be served only after Supabase JWT and ownership/role checks. Public media is intentionally public.
- PWA may cache app shell/static assets only; never cache auth, API, private media, or personal health data.
- Run typecheck, unit tests, production build, CI, Worker dry-run/runtime checks as applicable.
- Report implemented, automated checks, CI, deployed, production verification, and owner manual acceptance separately.
- Do not claim completion without evidence. Give simple numbered owner test steps after implementation.
- Major changes to live auth, data, billing, or infrastructure require a recovery plan and explicit approval.
- Communication: concise Roman Urdu; timezone Pakistan (UTC+05:00).
