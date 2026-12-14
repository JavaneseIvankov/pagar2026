require('dotenv').config();
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;
const HttpError = require('../utils/HttpError');

// Photos go to Cloudinary when CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and
// CLOUDINARY_API_SECRET are all set (production requires them, see
// src/utils/env.js). Without them, e.g. in the local Docker demo, photos are
// written to UPLOAD_DIR and served by src/app.js under /uploads.

const ALLOWED_FORMATS = ['jpg', 'jpeg', 'png', 'webp'];
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || 'uploads');
const UPLOADS_ROUTE = '/uploads';

const usesCloudinary = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

function createCloudinaryStorage() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });

  return new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: 'pagar_api_uploads',
      allowed_formats: ALLOWED_FORMATS,
      transformation: [{
          width: 800,
          height: 600,
          crop: 'limit'
      }]
    }
  });
}

// The repositories save file.path as the attachment URL, because that is
// where multer-storage-cloudinary puts the Cloudinary URL. Multer's disk
// storage puts the path on disk there instead, so this wrapper replaces it
// with the file's public URL on this server.
function createLocalStorage() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });

  const disk = multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => {
      const extension = path.extname(file.originalname).toLowerCase();
      cb(null, `${crypto.randomUUID()}${extension}`);
    }
  });

  return {
    _handleFile(req, file, cb) {
      disk._handleFile(req, file, (err, info) => {
        if (err) return cb(err);
        const publicUrl = `${req.protocol}://${req.get('host')}${UPLOADS_ROUTE}/${info.filename}`;
        cb(null, { ...info, diskPath: info.path, path: publicUrl });
      });
    },
    _removeFile(req, file, cb) {
      fs.unlink(file.diskPath, () => cb(null));
    }
  };
}

// Cloudinary rejects other formats itself (allowed_formats); the local
// storage needs the same check.
function imagesOnly(req, file, cb) {
  const extension = path.extname(file.originalname).slice(1).toLowerCase();
  if (ALLOWED_FORMATS.includes(extension) && ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return cb(null, true);
  }
  cb(new HttpError(400, `Upload error: only ${ALLOWED_FORMATS.join(', ')} images are allowed`));
}

if (!usesCloudinary) {
  console.warn(`Cloudinary is not configured: uploads are stored locally in ${UPLOAD_DIR}.`);
}

const upload = multer({
  storage: usesCloudinary ? createCloudinaryStorage() : createLocalStorage(),
  fileFilter: usesCloudinary ? undefined : imagesOnly,
  limits: { fileSize: 3 * 1024 * 1024 }
});

module.exports = upload;
module.exports.usesCloudinary = usesCloudinary;
module.exports.UPLOAD_DIR = UPLOAD_DIR;
module.exports.UPLOADS_ROUTE = UPLOADS_ROUTE;
