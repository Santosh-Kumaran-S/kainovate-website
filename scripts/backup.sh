#!/usr/bin/env bash
# KAINOVATE backup: PostgreSQL dump + uploads archive, with retention.
# Usage: DATABASE_URL=... STORAGE_DIR=... ./scripts/backup.sh   (reads ./.env if present)
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -f .env ]; then set -a; . ./.env; set +a; fi
: "${DATABASE_URL:?DATABASE_URL is required}"
STORAGE_DIR="${STORAGE_DIR:-./storage}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
KEEP_DAYS="${KEEP_DAYS:-30}"
STAMP="$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR"
umask 077
pg_dump --format=custom --no-owner "$DATABASE_URL" > "$BACKUP_DIR/db-$STAMP.dump"
if [ -d "$STORAGE_DIR" ]; then tar -czf "$BACKUP_DIR/uploads-$STAMP.tar.gz" -C "$STORAGE_DIR" .; fi
find "$BACKUP_DIR" -type f \( -name 'db-*.dump' -o -name 'uploads-*.tar.gz' \) -mtime +"$KEEP_DAYS" -delete
echo "Backup complete: $BACKUP_DIR (db-$STAMP.dump, uploads-$STAMP.tar.gz)"
echo "Restore DB:      pg_restore --clean --if-exists --no-owner -d \"\$DATABASE_URL\" $BACKUP_DIR/db-$STAMP.dump"
echo "Restore uploads: tar -xzf $BACKUP_DIR/uploads-$STAMP.tar.gz -C \"$STORAGE_DIR\""
