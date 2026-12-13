'use strict';

// Builds the rows of the demo dataset from the tables in this folder.
//
// Deterministic: ids are name-based UUIDs and all variation comes from a
// seeded PRNG (no Math.random, no clock), so every run produces identical
// rows. generate() throws if a row breaks one of the checks in check(),
// e.g. stored energy vs. macros or budget lines vs. total_expense.

const crypto = require('crypto');
const accounts = require('./accounts');
const { MENUS, FRUITS, MILK, DAILY, MONTH_PRICE_FACTOR } = require('./menus');
const { REVIEWS } = require('./reviews');
const imageUrls = require('./seed-image-urls.json');

const PERIOD = { start: '2026-10-01', end: '2026-12-11' };

// Bounds for a school lunch portion. check() enforces them.
const LIMITS = {
  minKcal: 450, maxKcal: 700, minProtein: 15, maxProtein: 30,
  minCostPerPortion: 10000, maxCostPerPortion: 15000, maxEnergyDrift: 0.05,
};

// ---- helpers ---------------------------------------------------------------

const NAMESPACE = 'pagar-demo-seed-2026';

/** Name-based UUID (version 5 layout, SHA-1 of a fixed namespace + name). */
function id(name) {
  const hash = crypto.createHash('sha1').update(`${NAMESPACE}:${name}`).digest();
  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const hex = hash.subarray(0, 16).toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** mulberry32, seeded from a string. */
function prng(seedText) {
  let a = 2166136261;
  for (const ch of seedText) a = Math.imul(a ^ ch.charCodeAt(0), 16777619);
  a >>>= 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Local Malang time (WIB, UTC+7) to a Date. */
const wib = (date, time) => new Date(`${date}T${time}:00+07:00`);
const wibText = (text) => wib(text.slice(0, 10), text.slice(11, 16));

const addMinutes = (date, minutes) => new Date(date.getTime() + minutes * 60000);
const round1 = (n) => Math.round(n * 10) / 10;
const round500 = (n) => Math.max(500, Math.round(n / 500) * 500);
const fmtQty = (n) => String(n).replace('.', ',');
const pad = (n) => String(n).padStart(2, '0');

function schoolDays(start, end) {
  const days = [];
  for (let d = new Date(`${start}T00:00:00Z`); d <= new Date(`${end}T00:00:00Z`); d = new Date(d.getTime() + 86400000)) {
    const weekday = d.getUTCDay();
    if (weekday >= 1 && weekday <= 5) days.push({ date: d.toISOString().slice(0, 10), weekday });
  }
  return days;
}

/**
 * Delivery URL of a seed photo, limited to 800x600 like the app's own
 * uploads (uploadMiddleware), so list pages stay light.
 */
function photoUrl(key) {
  const entry = imageUrls[key];
  if (!entry) throw new Error(`Photo ${key} is not in seed-image-urls.json`);
  return entry.url.replace('/image/upload/', '/image/upload/c_limit,w_800,h_600,q_auto/');
}

// ---- accounts --------------------------------------------------------------

function generateAccounts(adminEmail) {
  const users = [];
  const schools = [];
  const sppgs = [];

  const addUser = (key, fields, registeredAt) => {
    const at = wibText(registeredAt);
    const row = {
      id_user: id(`user:${key}`),
      role: fields.role,
      name: fields.name,
      username: fields.username,
      email: fields.email,
      registration_code: fields.registration_code || null,
      bgn_code: fields.bgn_code || null,
      account_status: fields.account_status || 'APPROVED',
      reset_password_token: null,
      reset_password_expires: null,
      createdAt: at,
      // A reviewed registration was updated when the admin decided on it.
      updatedAt: fields.decidedAt ? wibText(fields.decidedAt) : at,
    };
    users.push(row);
    return row;
  };
  const addSchool = (user, s) => schools.push({
    id_school: id(`school:${s.username}`),
    id_user: user.id_user,
    school_name: s.schoolName,
    school_address: s.address,
    createdAt: user.createdAt,
    updatedAt: user.createdAt,
  });
  const addSppg = (user, s, extra) => sppgs.push({
    id_sppg: id(`sppg:${s.username}`),
    id_user: user.id_user,
    sppg_name: s.sppgName,
    sppg_address: s.address,
    latitude: extra.latitude,
    longitude: extra.longitude,
    monthly_budget: extra.monthlyBudget,
    createdAt: user.createdAt,
    updatedAt: user.createdAt,
  });

  const { ADMIN } = accounts;
  addUser(ADMIN.username, { role: 'ADMIN', username: ADMIN.username, name: ADMIN.name, email: adminEmail || ADMIN.email }, ADMIN.registeredAt);

  for (const s of accounts.SPPGS) {
    const user = addUser(s.username, { role: 'SPPG', username: s.username, name: s.name, email: s.email, bgn_code: s.bgnCode }, s.registeredAt);
    addSppg(user, s, s);
  }
  for (const s of accounts.SCHOOLS) {
    const user = addUser(s.username, { role: 'SCHOOL', username: s.username, name: s.name, email: s.email, registration_code: s.registrationCode }, s.registeredAt);
    addSchool(user, s);
  }
  for (const w of accounts.WARGA) {
    addUser(w.username, { role: 'PUBLIC', username: w.username, name: w.name, email: w.email }, w.registeredAt);
  }
  for (const s of accounts.PENDING_SCHOOLS) {
    const decidedAt = s.status === 'REJECTED' ? `${s.registeredAt.slice(0, 10)} 20:10` : null;
    const user = addUser(s.username, {
      role: 'SCHOOL', username: s.username, name: s.name, email: s.email,
      registration_code: s.registrationCode, account_status: s.status, decidedAt,
    }, s.registeredAt);
    addSchool(user, s);
  }
  for (const s of accounts.PENDING_SPPGS) {
    const user = addUser(s.username, {
      role: 'SPPG', username: s.username, name: s.name, email: s.email, bgn_code: s.bgnCode, account_status: s.status,
    }, s.registeredAt);
    addSppg(user, s, { latitude: null, longitude: null, monthlyBudget: 0 });
  }

  return { users, schools, sppgs };
}

// ---- daily reports ---------------------------------------------------------

/**
 * The cycle's dish for the day. Now and then (at most once a week) the
 * kitchen swaps it for an alternate that was not served in the last week.
 */
function menuForDay(sppg, dayIndex, history, rng) {
  const cycle = sppg.menuCycle;
  let key = cycle[dayIndex % cycle.length];
  const lastWeek = history.slice(-5);
  const roll = rng();
  if (roll < 0.15 && !lastWeek.some((h) => h.swapped)) {
    const options = sppg.alternates.filter((k) => k !== key && !lastWeek.some((h) => h.key === k));
    if (options.length) key = options[Math.floor(rng() * options.length)];
  }
  history.push({ key, swapped: key !== cycle[dayIndex % cycle.length] });
  if (!MENUS[key]) throw new Error(`Unknown menu ${key} for ${sppg.key}`);
  return key;
}

function budgetLines({ menu, side, portions, schoolCount, month, rng }) {
  const factor = MONTH_PRICE_FACTOR[month];
  const lines = [];
  const market = ([label, unit, perPortion, unitPrice]) => {
    let qty = perPortion * portions;
    qty = unit === 'kg' || unit === 'liter' ? Math.max(0.5, Math.ceil(qty * 2) / 2) : Math.ceil(qty);
    const price = round500(qty * unitPrice * factor * (0.97 + 0.06 * rng()));
    lines.push({ item_name: `${label}: ${fmtQty(qty)} ${unit}`, item_price: price });
  };

  market(DAILY.rice);
  menu.items.forEach(market);
  market(side.item);
  market([DAILY.oilPrice[0], DAILY.oilPrice[1], menu.oil, DAILY.oilPrice[2]]);
  market(DAILY.onions);
  lines.push({ item_name: DAILY.spices[0], item_price: round500(DAILY.spices[1] * portions * factor) });

  const tanks = Math.ceil(portions / DAILY.gas.portionsPerTank);
  lines.push({ item_name: `${DAILY.gas.label}: ${tanks} tabung`, item_price: tanks * DAILY.gas.price });
  lines.push({ item_name: DAILY.cleaning[0], item_price: round500(DAILY.cleaning[1] * portions) });
  lines.push({
    item_name: `${DAILY.fuel.label}: ${schoolCount} sekolah`,
    item_price: DAILY.fuel.base + DAILY.fuel.perSchool * schoolCount,
  });
  const volunteers = Math.ceil(portions / DAILY.volunteers.portionsPerPerson);
  lines.push({ item_name: `${DAILY.volunteers.label}: ${volunteers} orang`, item_price: volunteers * DAILY.volunteers.wage });
  return lines;
}

function generateReports() {
  const days = schoolDays(PERIOD.start, PERIOD.end);
  const reports = [];
  const budgets = [];
  const attachments = [];
  const fruitKeys = Object.keys(FRUITS);

  accounts.SPPGS.forEach((sppg, sppgIndex) => {
    const rng = prng(`reports:${sppg.key}`);
    const sppgId = id(`sppg:${sppg.username}`);
    const schools = accounts.SCHOOLS.filter((s) => s.sppg === sppg.key);
    const photoUse = {};
    const menuHistory = [];
    let previousFruit = null;

    days.forEach(({ date, weekday }, dayIndex) => {
      const menuKey = menuForDay(sppg, dayIndex, menuHistory, rng);
      const menu = MENUS[menuKey];

      let side = MILK;
      if (weekday !== sppg.milkDay) {
        const options = fruitKeys.filter((k) => k !== previousFruit);
        previousFruit = options[Math.floor(rng() * options.length)];
        side = FRUITS[previousFruit];
      }

      // Attendance varies a little per school and day (sick, permission).
      const portions = schools.reduce((sum, s) => sum + Math.round(s.students * (0.955 + 0.04 * rng())), 0);
      const lines = budgetLines({ menu, side, portions, schoolCount: schools.length, month: date.slice(0, 7), rng });
      const totalExpense = lines.reduce((sum, l) => sum + l.item_price, 0);

      const jitter = () => 1 + (rng() * 0.08 - 0.04);
      const protein = round1((menu.macros.protein + side.macros.protein) * jitter());
      const carbohydrate = round1((menu.macros.carbohydrate + side.macros.carbohydrate) * jitter());
      const fat = round1((menu.macros.fat + side.macros.fat) * jitter());
      const energy = Math.round((4 * protein + 4 * carbohydrate + 9 * fat) * (1 + (rng() * 0.05 - 0.025)));

      const reportId = id(`report:${sppg.key}:${date}`);
      const postedAt = addMinutes(wib(date, sppg.postedAt), Math.round(rng() * 55) - 20);

      reports.push({
        id_daily_report: reportId,
        id_sppg: sppgId,
        date_report: date,
        menu_name: menu.name,
        meal_time: sppg.mealTime,
        total_portion: portions,
        menu_description: menu.description.replace('{buah}', side.text),
        total_expense: totalExpense,
        energy,
        protein,
        fat,
        carbohydrate,
        createdAt: postedAt,
        updatedAt: postedAt,
      });

      lines.forEach((line, i) => budgets.push({
        id_budget: id(`budget:${reportId}:${i}`),
        id_daily_report: reportId,
        item_name: line.item_name,
        item_price: line.item_price,
        createdAt: postedAt,
        updatedAt: postedAt,
      }));

      // One photo per report: the public and school lists page over joined
      // rows (subQuery: false), so a second attachment would split a report
      // across pages.
      const used = photoUse[menuKey] || 0;
      photoUse[menuKey] = used + 1;
      const photoKey = menu.photos[(used + sppgIndex) % menu.photos.length];
      attachments.push({
        id_attachment: id(`attachment:report:${reportId}`),
        entity_type: 'DAILY_REPORT',
        id_entity: reportId,
        file_url: photoUrl(photoKey),
        file_type: 'image/jpeg',
        file_size: null,
        file_category: null,
        createdAt: postedAt,
        updatedAt: postedAt,
      });

      // Kept for the reviews; stripped before insert.
      reports[reports.length - 1]._meta = { sppg: sppg.key, short: menu.short, sideText: side.text, isMilk: side === MILK, photoKey };
    });
  });

  return { reports, budgets, attachments };
}

// ---- reviews ---------------------------------------------------------------

function findReport(reports, review) {
  const candidates = reports
    .filter((r) => r._meta.sppg === review.sppg && r.date_report >= review.on)
    .sort((a, b) => a.date_report.localeCompare(b.date_report));
  const match = review.menuHas
    ? candidates.find((r) => r.menu_name.includes(review.menuHas) && r.date_report <= addDays(review.on, 10))
    : candidates.find((r) => r.date_report === review.on);
  if (!match) throw new Error(`No ${review.sppg} report for the review "${review.title}" on ${review.on}`);
  return match;
}

const addDays = (date, n) => new Date(new Date(`${date}T00:00:00Z`).getTime() + n * 86400000).toISOString().slice(0, 10);

function generateReviews(reports, users) {
  const reviews = [];
  const attachments = [];
  const userByName = Object.fromEntries(users.map((u) => [u.username, u]));
  const schoolByUser = Object.fromEntries(accounts.SCHOOLS.map((s) => [s.username, s]));

  REVIEWS.forEach((r, i) => {
    const report = findReport(reports, r);
    const author = userByName[r.by];
    if (!author) throw new Error(`Review ${i} is by unknown user ${r.by}`);
    const school = schoolByUser[r.by];
    if (school && school.sppg !== r.sppg) throw new Error(`Review ${i}: ${r.by} is not served by ${r.sppg}`);

    const at = wib(report.date_report, r.at);
    if (at < author.createdAt) throw new Error(`Review ${i} predates the registration of ${r.by}`);
    if (`${r.title}${r.description}`.includes('{buah}') && report._meta.isMilk) {
      throw new Error(`Review ${i} talks about fruit on a milk day (${report.date_report})`);
    }
    const fill = (text) => text.replace('{menu}', report._meta.short).replace('{buah}', report._meta.sideText);
    const reviewId = id(`review:${r.sppg}:${r.by}:${r.on}`);
    // Handled reviews were last updated when the admin changed the status.
    const updatedAt = r.status === 'MENUNGGU' ? at : addMinutes(at, (r.status === 'SELESAI' ? 2 : 1) * 1440 + 125);

    reviews.push({
      id_review: reviewId,
      id_sppg: report.id_sppg,
      id_school: school ? id(`school:${r.by}`) : null,
      id_user: author.id_user,
      is_anonymous: !school,
      title: fill(r.title),
      description: fill(r.description),
      rating_score: r.rating,
      status_review: r.status,
      createdAt: at,
      updatedAt,
    });

    if (r.photo) {
      attachments.push({
        id_attachment: id(`attachment:review:${reviewId}`),
        entity_type: 'REVIEW',
        id_entity: reviewId,
        file_url: photoUrl(report._meta.photoKey),
        file_type: 'image/jpeg',
        file_size: null,
        file_category: null,
        createdAt: at,
        updatedAt: at,
      });
    }
  });

  return { reviews, attachments };
}

// ---- checks ----------------------------------------------------------------

function check(data) {
  const errors = [];
  const budgetsByReport = {};
  for (const b of data.budget) budgetsByReport[b.id_daily_report] = (budgetsByReport[b.id_daily_report] || 0) + b.item_price;

  for (const r of data.daily_report) {
    const tag = `${r.id_sppg.slice(0, 8)} ${r.date_report}`;
    const atwater = 4 * r.protein + 4 * r.carbohydrate + 9 * r.fat;
    if (Math.abs(r.energy - atwater) / atwater > LIMITS.maxEnergyDrift) errors.push(`${tag}: energy ${r.energy} vs macros ${atwater}`);
    if (r.energy < LIMITS.minKcal || r.energy > LIMITS.maxKcal) errors.push(`${tag}: ${r.energy} kcal`);
    if (r.protein < LIMITS.minProtein || r.protein > LIMITS.maxProtein) errors.push(`${tag}: ${r.protein} g protein`);
    const perPortion = r.total_expense / r.total_portion;
    if (perPortion < LIMITS.minCostPerPortion || perPortion > LIMITS.maxCostPerPortion) errors.push(`${tag}: Rp ${Math.round(perPortion)} per portion`);
    if (budgetsByReport[r.id_daily_report] !== r.total_expense) errors.push(`${tag}: budget lines do not add up to total_expense`);
  }

  // Full months must stay within the kitchen's monthly budget.
  for (const sppg of data.sppg.filter((s) => s.monthly_budget > 0)) {
    for (const month of ['2026-10', '2026-11']) {
      const spent = data.daily_report
        .filter((r) => r.id_sppg === sppg.id_sppg && r.date_report.startsWith(month))
        .reduce((sum, r) => sum + r.total_expense, 0);
      if (spent > sppg.monthly_budget) errors.push(`${sppg.sppg_name} overspent in ${month}: ${spent} > ${sppg.monthly_budget}`);
    }
  }

  const reportIds = new Set(data.daily_report.map((r) => r.id_daily_report));
  const reportPhotos = data.attachment.filter((a) => a.entity_type === 'DAILY_REPORT');
  if (reportPhotos.length !== reportIds.size || reportPhotos.some((a) => !reportIds.has(a.id_entity))) {
    errors.push('every daily report needs exactly one photo');
  }

  if (errors.length) throw new Error(`Seed data failed its checks:\n  ${errors.join('\n  ')}`);
}

// ---- entry point -----------------------------------------------------------

/**
 * Rows for every table, keyed by table name, in insert order. Users have no
 * password yet: the seeder adds the hashes.
 */
function generate({ adminEmail } = {}) {
  const { users, schools, sppgs } = generateAccounts(adminEmail);
  const daily = generateReports();
  const rev = generateReviews(daily.reports, users);
  const data = {
    user: users,
    school: schools,
    sppg: sppgs,
    daily_report: daily.reports.map(({ _meta, ...row }) => row),
    budget: daily.budgets,
    review: rev.reviews,
    attachment: [...daily.attachments, ...rev.attachments],
  };
  check(data);
  return data;
}

module.exports = { generate, generateReports, id, PERIOD, LIMITS };
