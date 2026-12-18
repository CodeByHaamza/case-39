#!/bin/sh
# Compare les ecrans a leurs images de reference, dans le conteneur de Playwright.
# Les memes polices et le meme navigateur partout : sur ton poste comme dans la CI.
#   sh e2e/images.sh                        compare
#   sh e2e/images.sh --update-snapshots     refait les images
set -eu
cd "$(dirname "$0")/.."

PORT=3941
VERSION=$(node -p "require('@playwright/test/package.json').version")
# Sous Git Bash, Docker veut un chemin Windows, et les chemins du conteneur tels quels.
ICI=$(pwd -W 2>/dev/null || pwd)
export MSYS_NO_PATHCONV=1

npm run build
CASE39_SECRET=images-seulement-pas-un-vrai-secret-01234 node node_modules/next/dist/bin/next start -p "$PORT" &
SERVEUR=$!
trap 'kill "$SERVEUR"' EXIT
for _ in $(seq 1 30); do
  curl -fs -o /dev/null "http://localhost:$PORT/api/sante" && break
  sleep 1
done

docker run --rm --ipc=host \
  --add-host host.docker.internal:host-gateway \
  -v "$ICI:/jeu" -v "$ICI/../affaire:/affaire:ro" -w /jeu \
  -e IMAGES=1 -e CI -e E2E_URL="http://host.docker.internal:$PORT" \
  "mcr.microsoft.com/playwright:v$VERSION-noble" \
  npx playwright test images "$@"
