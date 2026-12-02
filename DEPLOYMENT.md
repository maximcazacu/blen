# Deployment preparation

Start the local product with `npm.cmd run dev`. Use `npm.cmd run build` to verify compilation without test credentials. The development preview is not a deployment target.

## Optional disposable Supabase setup

1. Provision a test project or use the local Supabase stack if available. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in `.env.local`.
2. Allow the loopback callback URLs `http://127.0.0.1:3000/ro/auth/callback` and `http://127.0.0.1:3000/en/auth/callback`, including the recovery destination as configured by the auth project.
3. Configure confirmation and reset email for synthetic test identities. Verify the sign-up, callback and recovery paths on the same browser that initiated the flow.
4. The migration under `supabase/migrations` defines a proposed PostgreSQL and private Storage boundary. Apply it only to a disposable project while building the adapter and testing RLS. The MVP continues storing app records in local SQLite.

See [Supabase’s Next.js Auth guide](https://supabase.com/docs/guides/auth/server-side/nextjs). For payments setup, see [Payments](PAYMENTS.md).

## Release dependencies

Before preparing an externally hosted deployment, complete the service-backed persistence and authorization paths, configure transactional email, validate Office Scripts in Excel and exercise Stripe against a real test endpoint. Approve the provider and legal facts and test commercial pricing and invoicing before introducing any live mode.

The Next.js architecture can target a server runtime after these changes. The local SQLite adapter and preview login deliberately cannot serve as an external deployment.

## Cloudflare Pages

The `blen-automation` Pages project follows the GitHub branch `design/liquid-glass`. Its build command is `npm run build:pages` with output directory `.pages-dist` and Node 24. The packaging step bundles OpenNext as a Pages advanced-mode Worker. Pages serves public assets and Next.js static chunks directly.

The production contact page uses the `INQUIRIES` D1 binding when `BLEN_DIRECT_INQUIRIES=1`. Initialize it with `npx wrangler d1 execute blen-inquiries --remote --file cloudflare/inquiries.sql`. Authorized account users can find submissions under Cloudflare → D1 → blen-inquiries → Studio → inquiries. Each receipt corresponds to a stored request. Email forwarding is a separate integration. Keep preview deployment bindings separate if enabling other branches.

The public deployment enables search indexing for the marketing pages listed in the sitemap on `https://blen.ro`. Demo, account and checkout pages carry noindex metadata. The Pages fallback and preview hostnames send a noindex header. Commercial transactions are disabled during review. Local-only SQLite and demonstration accounts are available through the existing development server.
