# Maintenance guide

## Backups

A full backup = **database** + **uploads folder** (`STORAGE_DIR`).

```bash
./scripts/backup.sh        # writes ./backups/db-<stamp>.dump and uploads-<stamp>.tar.gz, prunes after KEEP_DAYS (default 30)
```

Schedule it (cron example): `0 3 * * *  cd /srv/kainovate && ./scripts/backup.sh`. Copy the `backups/` folder **off the server** (object storage, another host). The admin's *Backup → JSON export* is a convenient content-level snapshot but not a replacement for the database dump.

### Restore

```bash
pg_restore --clean --if-exists --no-owner -d "$DATABASE_URL" backups/db-<stamp>.dump
tar -xzf backups/uploads-<stamp>.tar.gz -C "$STORAGE_DIR"
```

Test a restore on a scratch database at least once before relying on the backups.

## Updating

```bash
git pull && npm ci
npx drizzle-kit push      # applies schema changes (review the prompt output first on production)
npm run build && restart the process
```

Update dependencies regularly (`npm outdated`, `npm audit`), then re-run the build and a manual smoke test: home page scroll, contact form, admin login.

## Monitoring

* `GET /api/health` → `{ "ok": true }` when the app can reach the database. Point an uptime monitor at it.
* Application errors are logged to stdout/stderr (collect with Docker/systemd/your platform).
* Watch disk usage of `STORAGE_DIR`.

## Housekeeping

* The `rate_limits` table cleans itself opportunistically; expired sessions can be pruned with `delete from sessions where expires_at < now();`.
* Delete old applications/CVs according to your retention statement in the Privacy Policy.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Public pages show default copy | Database unreachable or empty — check `DATABASE_URL`, run `npx drizzle-kit push` |
| "Please wait a moment…" on forms | Token fetch blocked or form submitted within 2.5 s; also check `APP_SECRET` is stable between restarts |
| Can't sign in behind HTTPS proxy | Proxy must send `X-Forwarded-Proto: https`, or set `COOKIE_SECURE=true` |
| Uploads fail | `STORAGE_DIR` missing/not writable; or the proxy limits body size (server actions allow 8 MB) |
| 3D scene shows the simplified view | No WebGL, Save-Data, reduced-motion preference, or the user chose "Switch to simplified view" (stored in `sessionStorage` key `kv-view`) |
| Choppy 3D on a weak GPU | The scene auto-lowers pixel ratio via `PerformanceMonitor`; lower `lite` thresholds in `StoryExperience.detect()` or remove entries from `OBJECTS` |
