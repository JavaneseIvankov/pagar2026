'use strict';

// One-off maintenance script, not part of the seeder: uploads the demo photos
// listed in src/seeders/data/seed-images.js to Cloudinary as
// pagar/seed/<key> and records their URLs in
// src/seeders/data/seed-image-urls.json.
//
//   node scripts/upload-seed-images.js <dir> [<dir> ...]          # upload photos missing from the JSON
//   node scripts/upload-seed-images.js --force <dir> [<dir> ...]  # re-upload every photo
//
// Each <dir> holds the photos downloaded from Unsplash, named <unsplashId>.jpg
// (Unsplash's download endpoint now needs an API key, so the files are
// fetched by hand from the photo pages listed in SEED_IMAGES.md). Every photo
// is uploaded with a fixed public_id and overwrite: true, so a re-run
// replaces the same asset and never creates a copy. Nothing else in the
// Cloudinary account is touched.
//
// Credentials come from the environment only and are never printed or
// written: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET.
// The JSON file holds public URLs only.

const fs = require('fs');
const path = require('path');
const cloudinary = require('cloudinary').v2;
const images = require('../src/seeders/data/seed-images');

const FOLDER = 'pagar/seed';
const OUT = path.join(__dirname, '..', 'src', 'seeders', 'data', 'seed-image-urls.json');

function readPhoto(dirs, unsplashId) {
  const file = dirs.map((dir) => path.join(dir, `${unsplashId}.jpg`)).find((f) => fs.existsSync(f));
  if (!file) throw new Error(`${unsplashId}.jpg was not found in ${dirs.join(', ')}`);
  return fs.readFileSync(file);
}

function upload(buffer, key) {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder: FOLDER, public_id: key, overwrite: true, invalidate: true, resource_type: 'image' },
        (err, result) => (err ? reject(err) : resolve(result)),
      )
      .end(buffer);
  });
}

async function main() {
  const missingEnv = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']
    .filter((name) => !process.env[name]);
  if (missingEnv.length) throw new Error(`Missing environment variables: ${missingEnv.join(', ')}`);

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const dirs = args.filter((arg) => arg !== '--force').map((dir) => path.resolve(dir));
  const existing = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  const urls = {};

  for (const img of images) {
    if (!force && existing[img.key]) {
      urls[img.key] = { url: existing[img.key].url };
      continue;
    }
    const result = await upload(readPhoto(dirs, img.unsplashId), img.key);
    urls[img.key] = { url: result.secure_url };
    console.log(`uploaded ${result.public_id} (${result.width}x${result.height})`);
  }

  fs.writeFileSync(OUT, `${JSON.stringify(urls, null, 2)}\n`);
  console.log(`${Object.keys(urls).length} photos listed in ${path.relative(process.cwd(), OUT)}`);
}

main().catch((err) => {
  // Print the message only: SDK errors can carry request details.
  console.error(err.message);
  process.exit(1);
});
