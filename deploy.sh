#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# deploy.sh  –  One-command production deploy
# Usage:  chmod +x deploy.sh && ./deploy.sh
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

BOLD='\033[1m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log()  { echo -e "${GREEN}[DEPLOY]${NC} $1"; }
warn() { echo -e "${YELLOW}[WARN]${NC}  $1"; }
err()  { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# ─── Pre-flight checks ────────────────────────────────────────
log "Running pre-flight checks..."

command -v docker   &>/dev/null || err "Docker not installed"
command -v docker   &>/dev/null && docker compose version &>/dev/null || err "Docker Compose v2 not installed"

[[ -f ".env" ]] || { warn ".env not found — copying from .env.example"; cp .env.example .env; warn "Please edit .env and re-run deploy.sh"; exit 1; }

# Validate required secrets
source .env
[[ "${JWT_ACCESS_SECRET:-}" == "change_this"* ]]  && err "JWT_ACCESS_SECRET is still default. Change it in .env!"
[[ "${JWT_REFRESH_SECRET:-}" == "change_this"* ]] && err "JWT_REFRESH_SECRET is still default. Change it in .env!"
[[ "${ENCRYPTION_KEY:-}" == "change_this"* ]]     && err "ENCRYPTION_KEY is still default. Change it in .env!"

# ─── Create nginx SSL dir if missing ──────────────────────────
mkdir -p nginx/ssl

if [[ ! -f "nginx/ssl/cert.pem" ]]; then
  warn "No SSL cert found — generating self-signed cert for local use"
  openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout nginx/ssl/key.pem \
    -out    nginx/ssl/cert.pem \
    -subj "/C=IN/ST=MP/L=Indore/O=App/CN=localhost" 2>/dev/null
  warn "Replace nginx/ssl/cert.pem & key.pem with real certs for production!"
fi

# ─── Build & start ────────────────────────────────────────────
log "Pulling latest images..."
docker compose pull --quiet

log "Building services..."
docker compose build --no-cache

log "Starting services..."
docker compose up -d

# ─── Wait for backend health ──────────────────────────────────
log "Waiting for backend to be healthy..."
ATTEMPTS=0
until docker compose exec -T backend wget -q --spider http://localhost:5000/api/v1/health 2>/dev/null; do
  ATTEMPTS=$((ATTEMPTS+1))
  [[ $ATTEMPTS -ge 30 ]] && err "Backend failed to start after 60s. Check logs: docker compose logs backend"
  sleep 2
done

# ─── Run Prisma migrations ────────────────────────────────────
log "Running database migrations..."
docker compose exec -T backend npx prisma migrate deploy

log "Seeding database (if needed)..."
docker compose exec -T backend node src/database/seed.js || warn "Seeder skipped or already ran"

# ─── Done ─────────────────────────────────────────────────────
echo ""
echo -e "${BOLD}${GREEN}✅  Deployment complete!${NC}"
echo ""
echo -e "  🌐  App:      http://localhost  (or https://localhost)"
echo -e "  🔧  API:      http://localhost/api/v1"
echo -e "  📊  Health:   http://localhost/api/v1/health"
echo ""
echo -e "  Logs:  docker compose logs -f"
echo -e "  Stop:  docker compose down"
echo ""
