# Pagar API

> Pantau Gizi & Anggaran: transparansi program Makan Bergizi Gratis (MBG).

The REST API behind **Pagar**, a platform where SPPG kitchens publish their daily Makan Bergizi Gratis (MBG) reports (menu, nutrition, budget, photos), and schools and residents review them. It is built with Express 5, Sequelize and MySQL.

- **Frontend:** [JavaneseIvankov/pagar-fe](https://github.com/JavaneseIvankov/pagar-fe). Its README covers the product, the screenshots and a one-command local demo of the full stack (`pnpm demo`).
- **Live app:** https://pagar-gizi.netlify.app

This repository is a fork of [jasmineeer/pagar2026](https://github.com/jasmineeer/pagar2026), where the API was originally written. The fork adds serverless deployment on Netlify, a realistic demo dataset and the local Docker stack.

## Run it locally

Requirements: Docker with Compose v2. Nothing else needs to be installed or configured.

```bash
git clone https://github.com/JavaneseIvankov/pagar2026.git
cd pagar2026
docker compose up -d --build --wait     # or: npm run demo:up
```

The first start takes a minute or two. It starts MySQL 8, applies the migrations, seeds the demo data once and serves the API at **http://127.0.0.1:8080/pagar/v1**.

```bash
curl http://127.0.0.1:8080/          # {"message":"Welcome to PAGAR API 2026"}
```

| Command | What it does |
| --- | --- |
| `npm run demo:up` | Build and start the stack, wait until it is healthy |
| `npm run demo:logs` | Follow the API logs (emails and reset links are printed here) |
| `npm run demo:down` | Stop and remove the containers; the data is kept |
| `npm run demo:reset` | Delete the database and uploads, start again with a fresh seed |
| `docker compose --profile tools up -d` | Also start phpMyAdmin at http://127.0.0.1:8081 |

The npm scripts only call `docker compose`, so they work without `npm install`.

Ports are bound to `127.0.0.1` and can be changed with `PAGAR_API_PORT` (default 8080), `PAGAR_DB_PORT` (3307) and `PAGAR_PMA_PORT` (8081), e.g. `PAGAR_API_PORT=18080 docker compose up -d --wait`.

### What the local stack does differently

The stack runs with `NODE_ENV=development` and fixed development values: no real secrets are needed or used.

- **Uploads:** without the `CLOUDINARY_*` variables, uploaded photos are saved to disk (a Docker volume) and served by the API under `/uploads`. With them set, photos go to Cloudinary as in production. Seeded photos are public Cloudinary URLs and load either way.
- **Email:** without `RESEND_API_KEY`, emails are not sent but logged, including password reset links (`npm run demo:logs`).

### Demo accounts (local only)

The seeder sets the password `password123` for every account when `SEED_ADMIN_PASSWORD` and `SEED_DEMO_PASSWORD` are unset, which is the case in the local stack. **These credentials exist only in your local database; they do not work on the live app.**

| Username | Role | Status |
| --- | --- | --- |
| `admin_malang` | Admin | Approved |
| `sppg_malang`, `sppg_lowokwaru`, `sppg_sukun` | SPPG (kitchen) | Approved |
| `sdn_kauman1`, `smp_tunasmulia`, `sdn_mojolangu`, ... (10 schools) | School | Approved |
| `warga_malang`, `warga_dewi`, `warga_hendra`, `warga_yuli` | Resident (public) | Approved |
| `sdn_polowijen`, `smp_mutiara_arjosari`, `sppg_blimbing` | School / SPPG | Pending, for the approval flow |
| `sd_bintang_kdk` | School | Rejected |

The full list is in [`src/seeders/data/accounts.js`](src/seeders/data/accounts.js).

### Demo data

The seed ([`src/seeders/20261213000000-demo-malang.js`](src/seeders/20261213000000-demo-malang.js)) describes Kota Malang: 3 SPPG kitchens serving 10 schools, a daily report for every school day from 1 October to 11 December 2026 (156 reports with menus, nutrition facts, budget lines and photos) and 40 reviews from schools and residents. All institutions and people are fictional; street and district names are real. `npm run seed:summary` prints an overview without a database.

The food photos are from Unsplash, under the Unsplash License. Authors and sources are listed in [SEED_IMAGES.md](SEED_IMAGES.md).

### Running the API on the host

To work on the API code, run only the database in Docker and the server with Node 22:

```bash
docker compose up -d --wait db
npm install
npm run db:migrate
npm run db:seed          # runs each seeder once
npm start                # http://localhost:8080
```

The development database settings in [`src/config/config.json`](src/config/config.json) already match the Compose database. `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` and `DB_PASSWORD` override them for another MySQL server. In development the server also calls `sequelize.sync()`, which creates missing tables; production relies on migrations only.

## API overview

All routes are prefixed with `/pagar/v1`. Authenticated routes expect `Authorization: Bearer <token>` from the login response, and each group is limited to its role.

| Group | Role | Main endpoints |
| --- | --- | --- |
| `/auth` | none | `POST /register/public`, `/register/school`, `/register/sppg`, `/login`, `/forgot_password`, `/reset_password/:token` |
| `/admin` | Admin | dashboard, pending and active accounts, `PATCH /accounts/:id_user/status` (approve or reject), SPPG and school lists, reviews and `PATCH /reviews/:id_review/status` |
| `/sppg` | SPPG | dashboard, `POST /daily_report` (multipart, up to 2 photos), daily and periodic reports, `GET /reports/export` (PDF or Excel), reviews about the kitchen, profile, `PATCH /monthly-budget` |
| `/school` | School | SPPG list, daily reports, `POST /review` (multipart), review and report feeds, profile |
| `/public` | Resident | SPPG list, `POST /reviews` (multipart), review and report feeds, profile |

New school and SPPG accounts start as `PENDING` and can log in only after an admin approves them. Reviews move through `MENUNGGU`, `INVESTIGASI` and `SELESAI`.

Code layout: `routes` -> `validators` (express-validator) -> `controllers` -> `service` -> `repositories` -> `models` (Sequelize), with `middlewares` for auth, uploads and errors.

## Environment variables

See [`.env.example`](.env.example) for descriptions. Names only:

| Variable | Needed |
| --- | --- |
| `NODE_ENV` | `production` on Netlify (the function sets it by default) |
| `DB_URL_PROD` | production database URL (TiDB Cloud, TLS) |
| `JWT_SECRET` | production |
| `FRONTEND_URL` | production, used in email links |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | production; optional locally |
| `RESEND_API_KEY`, `EMAIL_FROM` | optional |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `UPLOAD_DIR` | optional, development only |
| `SEED_ADMIN_PASSWORD`, `SEED_DEMO_PASSWORD`, `SEED_ADMIN_EMAIL` | seeder; both passwords are required when seeding with `NODE_ENV=production` |

In production the server refuses to start when a required variable is missing.

## Deployment

Production runs the whole Express app as a single **Netlify Function** ([`netlify/functions/api.js`](netlify/functions/api.js), via `serverless-http`), with a TiDB Cloud (MySQL-compatible) database and Cloudinary for photos. [`netlify.toml`](netlify.toml) rewrites every path to the function, so URLs are the same as on a long-running server. Database connections are opened and closed per invocation.

Migrations are not run at deploy time. They are applied from a local checkout with the production variables set: `NODE_ENV=production npx sequelize-cli db:migrate`. The Docker files in this repository are for local use only.

## Tech stack

Node.js 22, Express 5, Sequelize 6 with mysql2, express-validator, JWT (jsonwebtoken) and bcryptjs, Multer with Cloudinary storage, Resend (HTTP API) for email, PDFKit and ExcelJS for report exports, serverless-http on Netlify Functions.
