# KAINOVATE — website

A premium, light-themed, scroll-driven 3D storytelling website for **KAINOVATE**, a technology-focused venture-building organisation (sole proprietorship), with a built-in content management system.

> *Ideas are only the beginning. We build what comes next.*

## What is in the box

| Area | Implementation |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| 3D | Three.js · React Three Fiber · Drei — **one continuous workspace** (`src/three`) |
| Scroll | GSAP + ScrollTrigger (master timeline) · Framer Motion (UI transitions) |
| Data | PostgreSQL via Drizzle ORM (`src/db/schema.ts`) |
| CMS | Native, role-based admin at `/admin` (see *CMS decision* below) |
| Auth | scrypt password hashing, hashed server-side sessions, rate-limited login |
| Forms | Contact enquiries and CV/job applications — validated server-side (Zod), honeypot + signed time-trap + DB-backed rate limiting |
| Uploads | Type/size/magic-byte validated, stored **outside** `/public`, CVs private to staff |
| SEO | Per-page metadata (CMS-editable), canonical URLs, Open Graph image, sitemap, robots, JSON-LD (Organization, Article) |
| Privacy | No tracking cookies; optional cookieless Plausible analytics via env var |
| Security | CSP + HSTS + frame/MIME/referrer/permissions headers, origin-checked server actions, hashed IPs |

## The signature experience

`/` contains one fixed 3D workspace that evolves as you scroll through eight stages — **Idea → Plan → Design → Develop → Integrate → Test & Refine → Launch → Ventures** — and reverses naturally when you scroll back.

* Every object has **its own independent animation track** (x, y, z, rotation, scale, opacity, entry/exit, duration, easing, scroll range) — see `src/three/tracks.ts`.
* The **camera has a separate path** (position, look-at, FOV, framing shift) on a smooth spline.
* Only the four brand colours are used (`#E8E8E5`, `#BFC2C1`, `#333B45`, `#637D9B`); tints come from opacity, lighting and material.
* All paper, blueprint, UI-screen and diagram art is **procedurally drawn at runtime** (`src/three/textures.ts`), so there are no external 3D/image assets, no licensing risk and almost no asset weight. Geometry is built from primitives in code.
* Desktop gets the full scene; mobile/low-power devices get a **lite** scene (fewer objects, 1024 shadow map, smaller textures, capped DPR, shorter runway). Users with `prefers-reduced-motion`, Save-Data, no WebGL or a lost GL context get an **elegant static rendition** of the same eight stages; a toggle lets anyone switch views.

See [`docs/3D_SYSTEM.md`](docs/3D_SYSTEM.md) for how to edit the tracks.

## Quick start

```bash
cp .env.example .env            # fill in DATABASE_URL, APP_SECRET, NEXT_PUBLIC_SITE_URL
npm install
npx drizzle-kit push            # creates the tables
npm run dev                     # http://localhost:3000
```

Open `/admin/setup` once to create the first administrator (or run `node scripts/create-admin.mjs "Your Name" you@example.com`). The setup page disables itself as soon as an account exists; set `ADMIN_SETUP_TOKEN` to require a token.

Production: `npm run build && npm run start` — or use the included `Dockerfile` / `docker-compose.yml`. See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

## Documentation

* [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — environment, Docker, VPS/PaaS notes, HTTPS, going live checklist
* [`docs/CMS_GUIDE.md`](docs/CMS_GUIDE.md) — day-to-day administration, roles, content model
* [`docs/MAINTENANCE.md`](docs/MAINTENANCE.md) — backups, restores, updates, monitoring, troubleshooting
* [`docs/3D_SYSTEM.md`](docs/3D_SYSTEM.md) — animation-track engine, camera, performance model

## CMS decision (Sanity / Strapi vs native)

The brief allowed Sanity or Strapi. Both are external services/servers that need their own accounts, hosting and API tokens, none of which can be created or verified inside this build environment. Instead of leaving an unverifiable integration, the CMS is **built into the application on the same PostgreSQL database**, so everything in the brief that must work (auth, roles, validation, uploads, enquiries, CVs, SEO fields, legal pages, backups) is implemented, running and testable here. The content layer is isolated in `src/lib/content.ts`, so replacing it with Sanity or Strapi later only means re-implementing those getters.

## Honest status

* Built and visually verified in headless Chromium with software WebGL (SwiftShader) at 1440×810 desktop and a phone viewport. Frame rates there are not representative of real GPUs; test on target hardware before launch.
* **Not deployed.** Nothing in this repository claims a live deployment. `docs/DEPLOYMENT.md` explains how to deploy and verify.
* The privacy policy and terms are sensible drafts based on what the site actually does. **Have them reviewed by a qualified professional** for your jurisdiction before launch.
* No clients, partners, awards, funding, revenue or statistics are claimed anywhere. ANBIZO is presented only as *under development*.
* Email notifications are not wired (no mail provider is configured). Enquiries and applications appear in `/admin`. Adding SMTP/Resend in `src/app/actions/public.ts` is a small, isolated change.

## Project layout

```
src/
  app/
    (site)/…          public pages (home, about, what-we-do, ventures, innovation, leadership, careers, insights, contact, legal)
    admin/…           CMS (login, setup, dashboard, pages, content CRUD, enquiries, applications, media, users, backup)
    actions/public.ts public form server actions
    api/              health, form-token, media, cv (private), backup (admin)
    sitemap.ts · robots.ts · opengraph-image.tsx · icon.tsx · not-found.tsx
  three/              the 3D workspace (engine, tracks, textures, objects, canvas)
  components/         layout, story overlay/fallback, forms, admin UI
  content/            default copy (seed + fallback), stage timeline, nav
  db/schema.ts        Drizzle schema
  lib/                auth, security, storage, validation, content, seo
scripts/              backup.sh, create-admin.mjs
docs/                 deployment, CMS, maintenance, 3D system
```
