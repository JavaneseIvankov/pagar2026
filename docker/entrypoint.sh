#!/bin/sh
# Starts the API in the local Docker stack: applies pending migrations, runs
# seeders that have not run yet (the demo seed runs once per database, see
# seederStorage in src/config/config.js), then starts the server.
set -e

npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all

exec node src/server.js
