# Nightly backup: PostgreSQL dump + uploaded files.
#
# Installed by deploy/README.md as a cron job:
#   0 3 * * * /opt/quanta/deploy/backup.sh >> /var/log/quanta-backup.log 2>&1
#
# Restoring is described in deploy/README.md. Backups land in BACKUP_DIR and the
# newest KEEP dumps are kept.
set -euo pipefail

COMPOSE_FILE="${COMPOSE_FILE:-/opt/quanta/deploy/docker-compose.prod.yml}"
ENV_FILE="${ENV_FILE:-/opt/quanta/deploy/env.prod}"
BACKUP_DIR="${BACKUP_DIR:-/opt/quanta/backups}"
KEEP="${KEEP:-7}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"

mkdir -p "$BACKUP_DIR"

# 1. Database dump (plain SQL, gzip-compressed).
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T postgres \
    sh -c 'pg_dump --clean --if-exists --no-owner -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
    | gzip > "$BACKUP_DIR/db-$STAMP.sql.gz"

# 2. Uploaded files (course materials and submissions).
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T app \
    tar -czf - -C /app uploads > "$BACKUP_DIR/uploads-$STAMP.tar.gz"

# 3. Retention: keep only the newest $KEEP of each kind.
ls -1t "$BACKUP_DIR"/db-*.sql.gz 2>/dev/null | tail -n +$((KEEP + 1)) | xargs -r rm -f
ls -1t "$BACKUP_DIR"/uploads-*.tar.gz 2>/dev/null | tail -n +$((KEEP + 1)) | xargs -r rm -f

echo "$(date -u +%FT%TZ) backup complete: db-$STAMP.sql.gz uploads-$STAMP.tar.gz"
