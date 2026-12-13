'use strict';

// Prints an overview of the demo seed without touching a database:
// row counts, monthly spending against each kitchen's budget, nutrition and
// cost ranges, and how often each menu is served. generate() also runs its
// consistency checks, so this doubles as a quick test of the data tables.
//
//   node scripts/seed-summary.js

const { generate } = require('../src/seeders/data/generate');

const data = generate();
const rupiah = (n) => `Rp ${Math.round(n).toLocaleString('id-ID')}`;
const range = (values) => `${Math.min(...values)} - ${Math.max(...values)}`;

console.log('Rows per table');
for (const [table, rows] of Object.entries(data)) console.log(`  ${table.padEnd(13)} ${rows.length}`);

console.log('\nAccounts');
for (const role of ['ADMIN', 'SPPG', 'SCHOOL', 'PUBLIC']) {
  const users = data.user.filter((u) => u.role === role);
  const byStatus = {};
  for (const u of users) byStatus[u.account_status] = (byStatus[u.account_status] || 0) + 1;
  console.log(`  ${role.padEnd(7)} ${JSON.stringify(byStatus)}`);
}

for (const sppg of data.sppg.filter((s) => s.monthly_budget > 0)) {
  const reports = data.daily_report.filter((r) => r.id_sppg === sppg.id_sppg);
  console.log(`\n${sppg.sppg_name} (budget ${rupiah(sppg.monthly_budget)} / bulan)`);
  for (const month of ['2026-10', '2026-11', '2026-12']) {
    const rows = reports.filter((r) => r.date_report.startsWith(month));
    const spent = rows.reduce((sum, r) => sum + r.total_expense, 0);
    const share = ((spent / sppg.monthly_budget) * 100).toFixed(1);
    console.log(`  ${month}: ${rows.length} laporan, ${rupiah(spent)} (${share}%)`);
  }
  console.log(`  porsi/hari ${range(reports.map((r) => r.total_portion))}`);
  console.log(`  biaya/porsi ${range(reports.map((r) => Math.round(r.total_expense / r.total_portion)))}`);
  console.log(`  energi ${range(reports.map((r) => r.energy))} kkal, protein ${range(reports.map((r) => r.protein))} g`);
  const menus = {};
  for (const r of reports) menus[r.menu_name] = (menus[r.menu_name] || 0) + 1;
  console.log(`  ${Object.keys(menus).length} menu: ${Object.entries(menus).map(([m, n]) => `${n}x ${m}`).join('; ')}`);
}

const byStatus = {};
for (const r of data.review) byStatus[r.status_review] = (byStatus[r.status_review] || 0) + 1;
console.log(`\nReviews: ${JSON.stringify(byStatus)}, ratings ${JSON.stringify(
  data.review.reduce((acc, r) => ({ ...acc, [r.rating_score]: (acc[r.rating_score] || 0) + 1 }), {}),
)}`);
