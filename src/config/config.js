// Database settings for Sequelize and sequelize-cli (see .sequelizerc).
//
// config.json holds the defaults. In development, DB_HOST, DB_PORT, DB_NAME,
// DB_USER and DB_PASSWORD override them, which is how the Docker stack
// (docker-compose.yml) points the API at its own MySQL container.
// Production reads DB_URL_PROD and is not changed here.

require('dotenv').config();

const config = require('./config.json');

const fromEnv = (name) => process.env[name] || undefined;

const developmentOverrides = Object.fromEntries(
  Object.entries({
    host: fromEnv('DB_HOST'),
    port: fromEnv('DB_PORT') && Number(fromEnv('DB_PORT')),
    database: fromEnv('DB_NAME'),
    username: fromEnv('DB_USER'),
    password: fromEnv('DB_PASSWORD'),
  }).filter(([, value]) => value !== undefined),
);

module.exports = {
  ...config,
  development: {
    ...config.development,
    ...developmentOverrides,
    // Record applied seeders in the SequelizeData table, so `db:seed:all`
    // runs the demo seed once instead of failing on duplicate rows.
    seederStorage: 'sequelize',
  },
};
