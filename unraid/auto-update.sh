#!/bin/bash
# Automatisch bijwerken van de stack "energiekondernemen" op Unraid.
# Zet dit in de plugin User Scripts met een eigen schema, bijvoorbeeld elk kwartier: */15 * * * *
#
# Werking: haalt de nieuwste image op. Alleen als die nieuw is: eerst een back-up van de database,
# dan de app opnieuw starten met de nieuwe image. Is er niets nieuws, dan gebeurt er niets.

set -o pipefail

STACK=energiekondernemen
PROJECT_DIR=/boot/config/plugins/compose.manager/projects/$STACK
IMAGE=ghcr.io/reonsmits/energiekondernemen:latest
APP_CONTAINER=energiekondernemen
DB_CONTAINER=eo-db
BACKUP_DIR=/mnt/user/backups/energiekondernemen

cd "$PROJECT_DIR" || { echo "Map $PROJECT_DIR niet gevonden"; exit 1; }

# Dezelfde projectnaam als Compose Manager gebruikt, anders maakt compose dubbele containers.
PROJECT=$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}}' "$APP_CONTAINER" 2>/dev/null)
[ -n "$PROJECT" ] || { echo "Container $APP_CONTAINER niet gevonden; start de stack eerst met Compose Up"; exit 1; }

# Vergelijk de image van de draaiende app met de nieuwste image. Zo wordt een eerder mislukte update ook later nog gedaan.
running=$(docker inspect -f '{{.Image}}' "$APP_CONTAINER")
docker pull -q "$IMAGE" >/dev/null || { echo "Ophalen van $IMAGE mislukt"; exit 1; }
latest=$(docker image inspect --format '{{.Id}}' "$IMAGE")

if [ "$running" = "$latest" ]; then
  echo "Geen nieuwe versie"
  exit 0
fi

echo "Nieuwe versie gevonden, eerst een back-up"
mkdir -p "$BACKUP_DIR"
docker exec "$DB_CONTAINER" pg_dump -U eo eo | gzip > "$BACKUP_DIR/eo-voor-update-$(date +%F-%H%M).sql.gz" \
  || { echo "Back-up mislukt, update afgebroken"; exit 1; }

docker compose -p "$PROJECT" -f docker-compose.yml -f docker-compose.override.yml --env-file .env up -d app || { echo "Opnieuw starten mislukt"; exit 1; }
docker image prune -f >/dev/null
echo "Bijgewerkt naar $(docker image inspect --format '{{index .RepoDigests 0}}' "$IMAGE")"
