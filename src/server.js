require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

// Fail fast on a misconfigured deploy instead of crashing on first use.
if (isProduction) {
  const requiredEnv = [
    'DB_URL_PROD',
    'JWT_SECRET',
    'FRONTEND_URL',
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
  ];
  const missingEnv = requiredEnv.filter((name) => !process.env[name]);

  if (missingEnv.length > 0) {
    console.error(`Missing required environment variables: ${missingEnv.join(', ')}`);
    process.exit(1);
  }

  if (!process.env.RESEND_API_KEY) {
    console.warn('RESEND_API_KEY is not set: emails will not be sent.');
  }
}

const express = require('express');
const cors = require('cors');
const db = require('./models');
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const sppgRoutes = require('./routes/sppgRoutes');
const schoolRoutes = require('./routes/schoolRoutes');
const publicRoutes = require('./routes/publicRoutes');
const errorHandler = require('./middlewares/errorHandler');
const HttpError = require('./utils/HttpError');

// In production the schema is owned by migrations (`sequelize-cli db:migrate`).
// sync() would create tables from the models and later collide with them.
const databaseReady = isProduction
  ? db.sequelize.authenticate().then(() => 'Database Connected')
  : db.sequelize.sync().then(() => 'Database Connected & Synced');

databaseReady
  .then((message) => console.log(message))
  .catch(err => console.error('Database Error:', err));

app.get('/', (req, res) => {
  res.json({ message: "Welcome to PAGAR API 2026" });
});

app.use('/pagar/v1/auth', authRoutes);
app.use('/pagar/v1/admin', adminRoutes);
app.use('/pagar/v1/sppg', sppgRoutes);
app.use('/pagar/v1/school', schoolRoutes);
app.use('/pagar/v1/public', publicRoutes);

app.use((req, res, next) => {
    next(new HttpError(404, `Can't find ${req.originalUrl} on this server!`));
});

app.use(errorHandler);

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Your prefix API: http://localhost:${PORT}/pagar/v1`);
});
