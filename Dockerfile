# Image for running the API locally (docker-compose.yml). Production runs as a
# Netlify Function instead and does not use this file.
FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json .npmrc ./
# Dev dependencies are kept: the entrypoint runs sequelize-cli.
RUN npm ci --no-audit --no-fund

COPY . .

ENV NODE_ENV=development \
    PORT=8080 \
    UPLOAD_DIR=/app/uploads

EXPOSE 8080

ENTRYPOINT ["sh", "docker/entrypoint.sh"]
