# Deployment guide

> This repository has **not** been deployed by the author of this build. Follow the checklist below and verify each item on your own infrastructure.

## 1. Requirements

* Node.js 20.9+ (22 recommended)
* PostgreSQL 14+
* A **persistent, writable directory** for uploads (`STORAGE_DIR`) — media and CVs are stored on disk, not in the database
* HTTPS termination (reverse proxy, load balancer or platform)

## 2. Environment variables

Copy `.env.example` → `.env` (or set them in your platform). Never commit real values.

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `NEXT_PUBLIC_SITE_URL` | yes | Canonical origin, e.g. `https://www.example.com` (sitemap, canonicals, Open Graph) |
| `APP_SECRET` | yes (prod) | Random 32+ byte secret for form tokens and IP hashing. `openssl rand -hex 32` |
| `ADMIN_SETUP_TOKEN` | recommended | Required on `/admin/setup` while no admin exists |
| `STORAGE_DIR` | yes (prod) | Absolute path to persistent upload storage |
| `COOKIE_SECURE` | optional | `true` when TLS ends inside Node; behind a proxy that sends `x-forwarded-proto: https` it is automatic |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | optional | Enables cookieless Plausible analytics (CSP is extended automatically) |

## 3. Option A — Docker (recommended)

```bash
cat > .env <<EOF
POSTGRES_PASSWORD=$(openssl rand -hex 16)
APP_SECRET=$(openssl rand -hex 32)
ADMIN_SETUP_TOKEN=$(openssl rand -hex 16)
NEXT_PUBLIC_SITE_URL=https://www.example.com
EOF
docker compose up -d --build
```

The container applies the schema on start (`drizzle-kit push`) and serves on port 3000. Put Caddy, nginx or a cloud load balancer in front for HTTPS and forward `X-Forwarded-For` / `X-Forwarded-Proto`. Uploads and the database live in named volumes — include both in backups.

Example Caddyfile:

```
www.example.com {
  reverse_proxy localhost:3000
}
```

## 4. Option B — VPS without Docker

```bash
npm ci
npx drizzle-kit push           # apply schema
npm run build
NODE_ENV=production npm run start -- -p 3000   # run under systemd or pm2
```

Create the first admin at `/admin/setup`, or `node scripts/create-admin.mjs "Name" email@example.com`.

## 5. Option C — Vercel / serverless platforms

The site itself deploys to Vercel, but **file uploads need persistent storage** and serverless disks are ephemeral. Before using such a platform:

1. Replace `src/lib/storage.ts` (`storeUpload`, `readStored`, `removeStored`) with an object-storage implementation (S3, R2, Vercel Blob). The rest of the app only uses those three functions.
2. Use a managed PostgreSQL (Neon, Supabase, RDS) for `DATABASE_URL`.
3. Run `npx drizzle-kit push` from CI as a release step.

## 6. Reverse-proxy and rate-limit notes

Rate limiting and abuse hashing use the first value of `X-Forwarded-For`. Only expose the app through a proxy that **overwrites** that header, otherwise clients could spoof it.

## 7. Go-live checklist

- [ ] `APP_SECRET`, `ADMIN_SETUP_TOKEN` set; first admin created; setup page now redirects to login
- [ ] `NEXT_PUBLIC_SITE_URL` is the final HTTPS origin; `/sitemap.xml` and `/robots.txt` show it
- [ ] HTTPS works; HSTS header present (`curl -I https://…`)
- [ ] `/api/health` returns `{"ok":true}`
- [ ] Contact form submits; enquiry appears in `/admin/enquiries`
- [ ] CV upload works; CV downloads only when signed in (open `/api/cv/1` signed out → 403)
- [ ] Legal pages reviewed by a qualified professional and edited in the CMS
- [ ] Backups scheduled (`scripts/backup.sh`) and a restore has been tested
- [ ] Lighthouse / Web Vitals measured on real devices; 3D tested on target phones and laptops
- [ ] Venture statuses in the CMS are accurate (ANBIZO must read "Under development" until it is live)
