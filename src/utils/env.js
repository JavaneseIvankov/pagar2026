// Environment checks shared by the local server (src/server.js) and the
// Netlify Function (netlify/functions/api.js).

const REQUIRED_PRODUCTION_ENV = [
  'DB_URL_PROD',
  'JWT_SECRET',
  'FRONTEND_URL',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
];

function isProduction() {
  return process.env.NODE_ENV === 'production';
}

/** Names of required production variables that are unset or empty. */
function getMissingProductionEnv() {
  return REQUIRED_PRODUCTION_ENV.filter((name) => !process.env[name]);
}

function warnAboutOptionalEnv() {
  if (!process.env.RESEND_API_KEY) {
    console.warn('RESEND_API_KEY is not set: emails will not be sent.');
  }
}

module.exports = {
  isProduction,
  getMissingProductionEnv,
  warnAboutOptionalEnv,
};
