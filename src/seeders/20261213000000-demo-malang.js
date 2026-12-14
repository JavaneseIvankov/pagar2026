'use strict';

// Demo dataset for Kota Malang: 3 SPPG kitchens, 10 schools, 4 residents,
// daily reports for every school day from 1 October to 11 December 2026,
// their budget lines and photos, and 40 reviews. The rows are built by
// ./data/generate.js; see the files in ./data for the tables behind them.
//
// Passwords come from the environment only:
//   SEED_ADMIN_PASSWORD  admin accounts
//   SEED_DEMO_PASSWORD   every other account (a shareable demo password)
// Outside production both default to "password123". SEED_ADMIN_EMAIL, when
// set, replaces the admin's example.com address.
//
// `db:seed:undo` removes exactly the seeded accounts and everything that
// belongs to them, including reports or reviews created while demoing.

const bcrypt = require('bcryptjs');
const { generate, id } = require('./data/generate');
const accounts = require('./data/accounts');

const DEV_PASSWORD = 'password123';
const CHUNK = 500;

function seedPassword(name) {
  if (process.env[name]) return process.env[name];
  if (process.env.NODE_ENV === 'production') {
    throw new Error(`${name} must be set when seeding a production database.`);
  }
  return DEV_PASSWORD;
}

function seededUsernames() {
  return [
    accounts.ADMIN.username,
    ...accounts.SPPGS.map((s) => s.username),
    ...accounts.SCHOOLS.map((s) => s.username),
    ...accounts.WARGA.map((w) => w.username),
    ...accounts.PENDING_SCHOOLS.map((s) => s.username),
    ...accounts.PENDING_SPPGS.map((s) => s.username),
  ];
}

module.exports = {
  async up(queryInterface) {
    const adminHash = await bcrypt.hash(seedPassword('SEED_ADMIN_PASSWORD'), 10);
    const demoHash = await bcrypt.hash(seedPassword('SEED_DEMO_PASSWORD'), 10);
    const data = generate({ adminEmail: process.env.SEED_ADMIN_EMAIL });

    data.user = data.user.map((u) => ({ ...u, password: u.role === 'ADMIN' ? adminHash : demoHash }));

    await queryInterface.sequelize.transaction(async (transaction) => {
      // Parents before children, so the foreign keys are satisfied.
      for (const table of ['user', 'school', 'sppg', 'daily_report', 'budget', 'review', 'attachment']) {
        const rows = data[table];
        for (let i = 0; i < rows.length; i += CHUNK) {
          await queryInterface.bulkInsert(table, rows.slice(i, i + CHUNK), { transaction });
        }
      }
    });
  },

  async down(queryInterface) {
    const userIds = seededUsernames().map((username) => id(`user:${username}`));
    const sppgIds = [...accounts.SPPGS, ...accounts.PENDING_SPPGS].map((s) => id(`sppg:${s.username}`));
    const { sequelize } = queryInterface;
    const q = (sql, replacements, transaction) => sequelize.query(sql, { replacements, transaction });

    await sequelize.transaction(async (t) => {
      // Attachments have no foreign key (entity_type + id_entity), so they
      // go first, while their reports and reviews can still be found.
      await q(
        `DELETE FROM attachment WHERE entity_type = 'DAILY_REPORT'
           AND id_entity IN (SELECT id_daily_report FROM daily_report WHERE id_sppg IN (:sppgIds))`,
        { sppgIds }, t,
      );
      await q(
        `DELETE FROM attachment WHERE entity_type = 'REVIEW'
           AND id_entity IN (SELECT id_review FROM review WHERE id_sppg IN (:sppgIds) OR id_user IN (:userIds))`,
        { sppgIds, userIds }, t,
      );
      await q(
        'DELETE FROM budget WHERE id_daily_report IN (SELECT id_daily_report FROM daily_report WHERE id_sppg IN (:sppgIds))',
        { sppgIds }, t,
      );
      await q('DELETE FROM daily_report WHERE id_sppg IN (:sppgIds)', { sppgIds }, t);
      await q('DELETE FROM review WHERE id_sppg IN (:sppgIds) OR id_user IN (:userIds)', { sppgIds, userIds }, t);
      await q('DELETE FROM school WHERE id_user IN (:userIds)', { userIds }, t);
      await q('DELETE FROM sppg WHERE id_user IN (:userIds)', { userIds }, t);
      await q('DELETE FROM user WHERE id_user IN (:userIds)', { userIds }, t);
    });
  },
};
