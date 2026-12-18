# syntax=docker/dockerfile:1
# Case 39 : le jeu dans une image Node, sans rien d'autre.
# Le contexte est la racine du depot : l'image a besoin de jeu/ et de l'affaire, une par langue.
# Le secret CASE39_SECRET n'est jamais dans l'image : il arrive au demarrage.

ARG NODE=24-alpine

# 1. Les dependances, en cache tant que le package-lock ne bouge pas.
FROM node:${NODE} AS deps
WORKDIR /app/jeu
COPY jeu/package.json jeu/package-lock.json ./
RUN npm ci --no-audit --no-fund

# 2. Le build de Next, en sortie autonome (standalone).
FROM node:${NODE} AS build
WORKDIR /app/jeu
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/jeu/node_modules ./node_modules
COPY jeu/ ./
RUN npm run build

# 3. Ce qui tourne : le serveur autonome, les images des documents et l'affaire.
FROM node:${NODE} AS runner
WORKDIR /app/jeu
ARG VERSION=dev
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    CASE39_VERSION=${VERSION}
# Le code appartient a root, en lecture seule pour l'utilisateur node qui le fait tourner.
COPY --from=build /app/jeu/.next/standalone ./
COPY --from=build /app/jeu/.next/static ./.next/static
COPY --from=build /app/jeu/public ./public
COPY jeu/documents ./documents
COPY affaire /app/affaire
# npm, npx, corepack et yarn ne servent qu'a installer : ils restent dans les etapes du dessus.
# Les retirer enleve aussi leurs failles (le tar de npm, par exemple).
# L'image de Node met quelques jours a suivre Alpine : les correctifs deja publies sont pris ici.
RUN apk upgrade --no-cache
RUN rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
      /usr/local/bin/yarn /usr/local/bin/yarnpkg /opt/yarn-* \
 && mkdir -p .next/cache && chown node:node .next/cache
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --start-interval=2s --retries=3 \
  CMD wget -qO /dev/null http://127.0.0.1:3000/api/sante || exit 1
CMD ["node", "server.js"]
