'use strict';

// School-lunch menus, fruit and the kitchen's daily overheads.
//
// macros: one portion without the fruit or milk, rice included, in grams.
//   The generator adds the fruit (or milk) and stores
//   energy = 4 x protein + 4 x carbohydrate + 9 x fat, within 2.5%.
// items: [label, unit, quantity per portion, unit price in rupiah]. Prices are
//   Malang market prices for late 2026 (Pasar Besar, Pasar Blimbing).
// oil: litres of cooking oil per portion.
// short: how people refer to the dish in a review.
// photos: keys of seed-images.js; every photo shows this dish.
// `{buah}` in the description becomes the day's fruit or milk.

const AYAM = ['Ayam potong', 'kg', 0.1, 36000];
const TELUR = ['Telur ayam', 'butir', 1, 1850];
const TEMPE = ['Tempe', 'kg', 0.04, 14000];
const TAHU = ['Tahu', 'kg', 0.06, 12000];
const KECAP = ['Kecap manis', 'liter', 0.008, 28000];
const KERUPUK = ['Kerupuk mentah', 'kg', 0.008, 30000];

const MENUS = {
  ayam_bakar_kecap: {
    name: 'Nasi, Ayam Bakar Kecap, Lalapan, Sambal Tomat',
    short: 'ayam bakar kecap',
    description: 'Nasi putih, ayam bakar bumbu kecap, lalapan timun, selada dan kemangi, sambal tomat yang tidak terlalu pedas, serta {buah}.',
    photos: ['ayam_bakar_piring', 'nasi_ayam_goreng', 'nasi_ayam_bakar_lalapan'],
    macros: { protein: 24, carbohydrate: 69, fat: 15 },
    oil: 0.01,
    items: [AYAM, ['Lalapan (timun, selada, kemangi)', 'kg', 0.04, 12000], ['Tomat dan cabai untuk sambal', 'kg', 0.015, 30000], KECAP],
  },
  ayam_bakar_serundeng: {
    name: 'Nasi, Ayam Bakar Serundeng, Urap Tauge',
    short: 'ayam bakar serundeng',
    description: 'Nasi putih, ayam bakar bertabur serundeng kelapa, urap tauge, bayam dan kacang panjang, irisan timun, serta {buah}.',
    photos: ['nasi_ayam_serundeng', 'nasi_ayam_sambal'],
    macros: { protein: 24, carbohydrate: 71, fat: 19 },
    oil: 0.01,
    items: [AYAM, ['Kelapa parut (serundeng dan urap)', 'kg', 0.03, 16000], ['Tauge, bayam, kacang panjang', 'kg', 0.06, 11000]],
  },
  ayam_goreng_tempe: {
    name: 'Nasi, Ayam Goreng, Tempe Goreng, Lalapan',
    short: 'ayam goreng dan tempe',
    description: 'Nasi putih, ayam goreng bumbu kuning, tempe goreng, lalapan kol, timun dan tomat, sambal terasi terpisah, serta {buah}.',
    photos: ['ayam_bakar_lalapan', 'ayam_goreng_tempe'],
    macros: { protein: 25, carbohydrate: 69, fat: 20 },
    oil: 0.025,
    items: [AYAM, TEMPE, ['Lalapan (kol, timun, tomat)', 'kg', 0.05, 10000]],
  },
  ayam_bakar_tahu: {
    name: 'Nasi, Ayam Bakar Madu, Tahu Goreng, Tumis Tauge',
    short: 'ayam bakar madu',
    description: 'Nasi putih, ayam bakar madu, tahu goreng, tumis tauge dan daun bawang, sambal merah, serta {buah}.',
    photos: ['nasi_ayam_bakar_tahu'],
    macros: { protein: 25, carbohydrate: 70, fat: 19 },
    oil: 0.018,
    items: [AYAM, TAHU, ['Tauge dan daun bawang', 'kg', 0.05, 9000], ['Madu dan kecap manis', 'liter', 0.008, 45000]],
  },
  ayam_balado_telur: {
    name: 'Nasi, Ayam Goreng Balado, Telur Rebus, Timun',
    short: 'ayam balado',
    description: 'Nasi putih, ayam goreng bumbu balado, setengah telur rebus, irisan timun, abon sapi, serta {buah}.',
    photos: ['nasi_telur_balado', 'nasi_telur_ayam'],
    macros: { protein: 25, carbohydrate: 68, fat: 20 },
    oil: 0.02,
    items: [['Ayam potong', 'kg', 0.09, 36000], ['Telur ayam', 'butir', 0.5, 1850], ['Cabai merah keriting (balado)', 'kg', 0.012, 45000], ['Abon sapi', 'kg', 0.005, 140000], ['Timun', 'kg', 0.04, 8000]],
  },
  nasgor_telur_ceplok: {
    name: 'Nasi Goreng, Telur Ceplok, Kerupuk Udang, Lalapan',
    short: 'nasi goreng telur',
    description: 'Nasi goreng bumbu kecap dengan suwiran ayam dan sawi, telur ceplok, kerupuk udang, lalapan timun dan tomat, serta {buah}.',
    photos: ['nasi_goreng_telur', 'nasi_goreng_ceplok'],
    macros: { protein: 20, carbohydrate: 79, fat: 19 },
    oil: 0.022,
    items: [TELUR, ['Ayam potong (suwir)', 'kg', 0.04, 36000], ['Kerupuk udang mentah', 'kg', 0.01, 42000], ['Sawi, kol, wortel', 'kg', 0.05, 10000], ['Timun dan tomat', 'kg', 0.03, 10000], KECAP],
  },
  nasgor_kampung_dadar: {
    name: 'Nasi Goreng Kampung, Telur Dadar, Kerupuk, Acar',
    short: 'nasi goreng kampung',
    description: 'Nasi goreng kampung dengan teri dan suwiran ayam, telur dadar, kacang goreng, kerupuk, acar timun wortel dan lalapan, serta {buah}.',
    photos: ['nasi_goreng_dadar'],
    macros: { protein: 21, carbohydrate: 77, fat: 20 },
    oil: 0.022,
    items: [TELUR, ['Ayam potong (suwir)', 'kg', 0.04, 36000], ['Teri nasi', 'kg', 0.008, 110000], ['Kacang tanah', 'kg', 0.01, 32000], KERUPUK, ['Timun, wortel, selada', 'kg', 0.05, 10000]],
  },
  nasgor_ayam_perkedel: {
    name: 'Nasi Goreng Ayam, Perkedel Kentang, Capcay',
    short: 'nasi goreng ayam',
    description: 'Nasi goreng ayam, sepotong ayam bakar kecil, perkedel kentang, capcay wortel, sawi dan kembang kol, serta {buah}.',
    photos: ['nasi_goreng_ayam', 'nasi_goreng_ayam_perkedel'],
    macros: { protein: 22, carbohydrate: 77, fat: 20 },
    oil: 0.022,
    items: [['Ayam potong', 'kg', 0.08, 36000], ['Kentang (perkedel)', 'kg', 0.05, 17000], ['Telur ayam (perkedel)', 'butir', 0.25, 1850], ['Sayur capcay (wortel, sawi, kembang kol)', 'kg', 0.06, 13000]],
  },
  nasgor_spesial: {
    name: 'Nasi Goreng, Ayam Bakar, Telur Ceplok, Acar',
    short: 'nasi goreng ayam bakar',
    description: 'Nasi goreng merah, ayam bakar, telur ceplok, acar timun wortel, teri goreng sedikit, serta {buah}.',
    photos: ['mie_goreng_telur'],
    macros: { protein: 25, carbohydrate: 73, fat: 20 },
    oil: 0.02,
    items: [['Ayam potong', 'kg', 0.09, 36000], TELUR, ['Timun dan wortel (acar)', 'kg', 0.04, 10000], ['Teri nasi', 'kg', 0.004, 110000], KECAP],
  },
  lodeh_telur: {
    name: 'Nasi, Sayur Lodeh, Telur Rebus, Lumpia Sayur',
    short: 'sayur lodeh',
    description: 'Nasi putih, sayur lodeh labu siam, kacang panjang dan tempe dengan telur rebus, lumpia sayur, kerupuk, sambal terpisah, serta {buah}.',
    photos: ['sayur_lodeh_nasi'],
    macros: { protein: 18, carbohydrate: 75, fat: 20 },
    oil: 0.018,
    items: [TELUR, ['Labu siam, kacang panjang, terong', 'kg', 0.1, 9000], ['Kelapa (santan)', 'kg', 0.04, 16000], ['Tempe', 'kg', 0.03, 14000], ['Kulit lumpia dan isian rebung', 'buah', 1, 900], KERUPUK],
  },
  soto_ayam: {
    name: 'Nasi, Soto Ayam, Soun, Telur Rebus',
    short: 'soto ayam',
    description: 'Nasi putih dan soto ayam kuah kuning dengan suwiran ayam, soun, kol, tauge dan setengah telur rebus, kerupuk, sambal, jeruk nipis, serta {buah}.',
    photos: ['soto_ayam'],
    macros: { protein: 23, carbohydrate: 71, fat: 14 },
    oil: 0.006,
    items: [['Ayam potong', 'kg', 0.09, 36000], ['Telur ayam', 'butir', 0.5, 1850], ['Soun', 'kg', 0.01, 38000], ['Kol, tauge, seledri', 'kg', 0.05, 9000], KERUPUK],
  },
  ikan_kembung_goreng: {
    name: 'Nasi, Ikan Kembung Goreng, Perkedel Tahu, Lalapan',
    short: 'ikan kembung goreng',
    description: 'Nasi putih, ikan kembung goreng bumbu kunyit, perkedel tahu, lalapan selada, tomat dan timun, sambal tomat, serta {buah}.',
    photos: ['ikan_kembung_goreng'],
    macros: { protein: 23, carbohydrate: 67, fat: 18 },
    oil: 0.025,
    items: [['Ikan kembung', 'kg', 0.08, 42000], ['Tahu (perkedel)', 'kg', 0.03, 12000], ['Lalapan (selada, tomat, timun)', 'kg', 0.05, 12000], ['Tomat dan cabai untuk sambal', 'kg', 0.015, 30000]],
  },
  ikan_nila_bakar: {
    name: 'Nasi, Ikan Nila Bakar, Lalapan, Sambal Kecap',
    short: 'ikan nila bakar',
    description: 'Nasi putih, ikan nila bakar bumbu kecap (sudah dibersihkan dari duri besar), lalapan timun dan tomat, sambal kecap, serta {buah}.',
    photos: ['ikan_bakar_lalapan', 'ikan_nila_bakar'],
    macros: { protein: 24, carbohydrate: 67, fat: 12 },
    oil: 0.008,
    items: [['Ikan nila', 'kg', 0.12, 34000], ['Lalapan (timun, tomat, kemangi)', 'kg', 0.05, 12000], ['Cabai rawit dan bawang merah iris', 'kg', 0.008, 40000], KECAP],
  },
  telur_pindang_bacem: {
    name: 'Nasi, Telur Pindang, Ayam Bacem, Sambal Goreng Kentang',
    short: 'telur pindang dan ayam bacem',
    description: 'Nasi putih beralas daun pisang, telur pindang, ayam bacem, sambal goreng kentang, serta {buah}.',
    photos: ['nasi_telur_pindang'],
    macros: { protein: 24, carbohydrate: 73, fat: 20 },
    oil: 0.015,
    items: [TELUR, ['Ayam potong', 'kg', 0.07, 36000], ['Kentang', 'kg', 0.04, 17000], ['Gula merah dan daun salam', 'kg', 0.008, 22000], ['Daun pisang', 'lembar', 1, 250], KECAP],
  },
  rendang_kering_tempe: {
    name: 'Nasi, Rendang Daging, Kering Tempe, Timun',
    short: 'rendang daging',
    description: 'Nasi putih, rendang daging sapi, kering tempe kacang, irisan timun, kerupuk, serta {buah}.',
    photos: ['nasi_rendang'],
    macros: { protein: 22, carbohydrate: 71, fat: 21 },
    oil: 0.015,
    items: [['Daging sapi', 'kg', 0.04, 130000], TEMPE, ['Kelapa (santan)', 'kg', 0.03, 16000], ['Timun', 'kg', 0.03, 8000], KERUPUK],
  },
  ayam_suwir_telur: {
    name: 'Nasi, Ayam Suwir Sambal, Telur Ceplok, Tumis Buncis',
    short: 'ayam suwir sambal',
    description: 'Nasi putih, ayam suwir bumbu sambal merah, telur ceplok, tumis buncis wortel, irisan tomat dan selada, serta {buah}.',
    photos: ['nasi_ayam_suwir_telur', 'nasi_ayam_suwir_telur_atas'],
    macros: { protein: 25, carbohydrate: 69, fat: 20 },
    oil: 0.02,
    items: [['Ayam potong', 'kg', 0.08, 36000], TELUR, ['Buncis dan wortel', 'kg', 0.05, 14000], ['Tomat dan selada', 'kg', 0.03, 14000], ['Cabai merah keriting', 'kg', 0.01, 45000]],
  },
  tempe_tahu_sop: {
    name: 'Nasi, Tempe Mendoan, Tahu Isi, Sayur Sop, Telur Rebus',
    short: 'tempe mendoan dan tahu isi',
    description: 'Nasi putih, tempe mendoan, tahu isi sayuran, sayur sop wortel, kentang dan kol, telur rebus, kerupuk, sambal kecap, serta {buah}.',
    photos: ['tempe_mendoan', 'tahu_isi'],
    macros: { protein: 21, carbohydrate: 75, fat: 20 },
    oil: 0.028,
    items: [['Tempe', 'kg', 0.05, 14000], ['Tahu', 'kg', 0.05, 12000], ['Tepung terigu dan tepung beras', 'kg', 0.015, 12000], TELUR, ['Sayur sop (wortel, kentang, kol, buncis)', 'kg', 0.1, 12000], KERUPUK],
  },
  tahu_tempe_bayam: {
    name: 'Nasi, Tahu Crispy, Tempe Goreng, Telur Dadar, Sayur Bayam',
    short: 'tahu crispy dan tempe',
    description: 'Nasi putih, tahu crispy, tempe goreng, telur dadar iris, sayur bening bayam dan jagung manis, sambal kecap, serta {buah}.',
    photos: ['tahu_crispy', 'tempe_bacem', 'tempe_goreng'],
    macros: { protein: 22, carbohydrate: 73, fat: 20 },
    oil: 0.028,
    items: [['Tahu', 'kg', 0.08, 12000], ['Tempe', 'kg', 0.05, 14000], TELUR, ['Bayam dan jagung manis', 'kg', 0.08, 11000], ['Tepung bumbu', 'kg', 0.012, 18000], KECAP],
  },
};

// Fruit served with lunch. macros are per portion.
const FRUITS = {
  pisang: { text: 'pisang', item: ['Pisang ambon', 'kg', 0.1, 18000], macros: { protein: 1.1, carbohydrate: 23, fat: 0.3 } },
  jeruk: { text: 'jeruk', item: ['Jeruk manis', 'kg', 0.1, 20000], macros: { protein: 0.9, carbohydrate: 12, fat: 0.1 } },
  apel: { text: 'apel Malang', item: ['Apel Malang', 'kg', 0.1, 22000], macros: { protein: 0.3, carbohydrate: 14, fat: 0.2 } },
  semangka: { text: 'potongan semangka', item: ['Semangka', 'kg', 0.15, 8000], macros: { protein: 0.9, carbohydrate: 11, fat: 0.2 } },
  pepaya: { text: 'potongan pepaya', item: ['Pepaya', 'kg', 0.12, 9000], macros: { protein: 0.6, carbohydrate: 13, fat: 0.3 } },
  melon: { text: 'potongan melon', item: ['Melon', 'kg', 0.12, 12000], macros: { protein: 1, carbohydrate: 10, fat: 0.2 } },
  salak: { text: 'salak pondoh', item: ['Salak pondoh', 'kg', 0.08, 15000], macros: { protein: 0.4, carbohydrate: 17, fat: 0.1 } },
};

const MILK = { text: 'susu UHT 125 ml', item: ['Susu UHT 125 ml', 'kotak', 1, 3200], macros: { protein: 3.8, carbohydrate: 6, fat: 4 } };

// Lines on every day's shopping list besides the menu's own items.
const DAILY = {
  rice: ['Beras medium', 'kg', 0.07, 13800],
  oilPrice: ['Minyak goreng', 'liter', 18500],
  onions: ['Bawang merah dan bawang putih', 'kg', 0.012, 36000],
  spices: ['Bumbu kering (garam, gula, ketumbar, kunyit)', 250], // rupiah per portion
  gas: { label: 'Gas LPG 12 kg', price: 195000, portionsPerTank: 650 },
  volunteers: { label: 'Upah relawan dapur', wage: 110000, portionsPerPerson: 55 },
  fuel: { label: 'BBM mobil distribusi', base: 40000, perSchool: 30000 },
  cleaning: ['Sabun cuci ompreng dan sanitasi', 100], // rupiah per portion
};

// Prices drift a little towards the end of the year (cabai, telur, ayam).
const MONTH_PRICE_FACTOR = { '2026-10': 1.0, '2026-11': 1.012, '2026-12': 1.028 };

module.exports = { MENUS, FRUITS, MILK, DAILY, MONTH_PRICE_FACTOR };
