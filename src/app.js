// The Express application, without a listening server. It is used by
// src/server.js (long-running process) and netlify/functions/api.js
// (serverless).

const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const sppgRoutes = require('./routes/sppgRoutes');
const schoolRoutes = require('./routes/schoolRoutes');
const publicRoutes = require('./routes/publicRoutes');
const errorHandler = require('./middlewares/errorHandler');
const upload = require('./middlewares/uploadMiddleware');
const HttpError = require('./utils/HttpError');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.json({ message: "Welcome to PAGAR API 2026" });
});

// Photos uploaded without Cloudinary (local development and the Docker demo)
// are stored on disk; see src/middlewares/uploadMiddleware.js.
if (!upload.usesCloudinary) {
  app.use(upload.UPLOADS_ROUTE, express.static(upload.UPLOAD_DIR, { index: false }));
}

app.use('/pagar/v1/auth', authRoutes);
app.use('/pagar/v1/admin', adminRoutes);
app.use('/pagar/v1/sppg', sppgRoutes);
app.use('/pagar/v1/school', schoolRoutes);
app.use('/pagar/v1/public', publicRoutes);

app.use((req, res, next) => {
    next(new HttpError(404, `Can't find ${req.originalUrl} on this server!`));
});

app.use(errorHandler);

module.exports = app;
