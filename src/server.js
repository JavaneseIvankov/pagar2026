require('dotenv').config();

const {
  isProduction,
  getMissingProductionEnv,
  warnAboutOptionalEnv,
} = require('./utils/env');

// Fail fast on a misconfigured deploy instead of crashing on first use.
if (isProduction()) {
  const missingEnv = getMissingProductionEnv();

  if (missingEnv.length > 0) {
    console.error(`Missing required environment variables: ${missingEnv.join(', ')}`);
    process.exit(1);
  }

  warnAboutOptionalEnv();
}

const db = require('./models');
const app = require('./app');

// In production the schema is owned by migrations (`sequelize-cli db:migrate`).
// sync() would create tables from the models and later collide with them.
const databaseReady = isProduction()
  ? db.sequelize.authenticate().then(() => 'Database Connected')
  : db.sequelize.sync().then(() => 'Database Connected & Synced');

databaseReady
  .then((message) => console.log(message))
  .catch(err => console.error('Database Error:', err));

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Your prefix API: http://localhost:${PORT}/pagar/v1`);
});
