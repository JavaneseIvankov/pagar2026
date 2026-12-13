'use strict';

// Accounts, kitchens (SPPG) and schools of the demo dataset.
//
// Every institution and person here is fictional. Kecamatan, kelurahan and
// street names are real places in Kota Malang so the addresses read
// naturally, but no school, SPPG or person in this file refers to a real one.
// Emails use the reserved example.com domain because the backend sends real
// email (Resend). Times are local Malang time (WIB, UTC+7).

const ADMIN = {
  username: 'admin_malang',
  name: 'Rina Puspitasari',
  // SEED_ADMIN_EMAIL overrides this, so the admin can receive the
  // "new registration" notifications.
  email: 'admin.malang@example.com',
  registeredAt: '2026-09-01 09:00',
};

// menuCycle: the kitchen's 10-school-day menu cycle (siklus menu), as keys of
//   menus.js. Now and then a dish is swapped for one of `alternates`, the way
//   a kitchen changes a menu when an ingredient is scarce or expensive.
// milkDay: weekday (1 = Monday) when UHT milk replaces the fruit.
// monthlyBudget: rupiah per month. Lowokwaru and Klojen keep a comfortable
//   margin; Sukun is sized tightly and spends 95-99% of it in a full month.
// postedAt: when the kitchen usually submits the day's report.
const SPPGS = [
  {
    key: 'klojen',
    username: 'sppg_malang',
    name: 'Sri Wahyuningsih',
    email: 'sppg.klojen@example.com',
    bgnCode: 'BGN-3573-0142',
    sppgName: 'SPPG Klojen Cempaka Sari',
    address: 'Jl. Arief Margono No. 31, Kel. Kasin, Kec. Klojen, Kota Malang 65117',
    latitude: '-7.987214',
    longitude: '112.622861',
    monthlyBudget: 340000000,
    mealTime: 'Makan Siang (11:30 - 12:30)',
    postedAt: '13:15',
    milkDay: 5,
    menuCycle: [
      'ayam_bakar_kecap', 'lodeh_telur', 'ayam_goreng_tempe', 'nasgor_ayam_perkedel', 'ayam_bakar_serundeng',
      'telur_pindang_bacem', 'nasgor_telur_ceplok', 'ayam_suwir_telur', 'soto_ayam', 'ayam_balado_telur',
    ],
    alternates: ['nasgor_spesial', 'tahu_tempe_bayam'],
    registeredAt: '2026-09-07 10:15',
  },
  {
    key: 'lowokwaru',
    username: 'sppg_lowokwaru',
    name: 'Agus Setiawan',
    email: 'sppg.lowokwaru@example.com',
    bgnCode: 'BGN-3573-0157',
    sppgName: 'SPPG Lowokwaru Tirta Asih',
    address: 'Jl. Candi Panggung No. 58, Kel. Mojolangu, Kec. Lowokwaru, Kota Malang 65142',
    latitude: '-7.938406',
    longitude: '112.629517',
    monthlyBudget: 390000000,
    mealTime: 'Makan Siang (12:00 - 13:00)',
    postedAt: '13:50',
    milkDay: 3,
    menuCycle: [
      'ayam_suwir_telur', 'ikan_nila_bakar', 'ayam_bakar_tahu', 'nasgor_kampung_dadar', 'ayam_bakar_serundeng',
      'rendang_kering_tempe', 'nasgor_ayam_perkedel', 'ikan_kembung_goreng', 'nasgor_spesial', 'ayam_bakar_kecap',
    ],
    alternates: ['ayam_goreng_tempe', 'soto_ayam'],
    registeredAt: '2026-09-08 13:40',
  },
  {
    key: 'sukun',
    username: 'sppg_sukun',
    name: 'Bambang Hariyanto',
    email: 'sppg.sukun@example.com',
    bgnCode: 'BGN-3573-0173',
    sppgName: 'SPPG Sukun Wijaya Rasa',
    address: 'Jl. Janti Barat No. 12, Kel. Bandungrejosari, Kec. Sukun, Kota Malang 65148',
    latitude: '-8.002934',
    longitude: '112.619240',
    monthlyBudget: 272000000,
    mealTime: 'Makan Siang (11:00 - 12:00)',
    postedAt: '12:40',
    milkDay: 2,
    menuCycle: [
      'tempe_tahu_sop', 'ayam_goreng_tempe', 'nasgor_telur_ceplok', 'lodeh_telur', 'ikan_kembung_goreng',
      'ayam_balado_telur', 'tahu_tempe_bayam', 'nasgor_kampung_dadar', 'telur_pindang_bacem', 'soto_ayam',
    ],
    alternates: ['ayam_bakar_tahu', 'nasgor_ayam_perkedel'],
    registeredAt: '2026-09-09 08:50',
  },
];

// students: enrolment the kitchen cooks for on every school day.
// Schools and kitchens are not linked in the schema; `sppg` is the kitchen
// that serves the school, used for the school's reviews.
const SCHOOLS = [
  {
    username: 'sdn_kauman1',
    name: 'Endang Purwanti',
    email: 'sdn.kauman1@example.com',
    registrationCode: 'MBG-SKL-3573-0011',
    schoolName: 'SD Negeri Kenanga Kauman',
    address: 'Jl. Hasyim Ashari Gg. II No. 9, Kel. Kauman, Kec. Klojen, Kota Malang 65119',
    sppg: 'klojen',
    students: 286,
    registeredAt: '2026-09-14 08:30',
  },
  {
    username: 'sd_teratai_kasin',
    name: 'Yohanes Kristanto',
    email: 'sd.teratai.kasin@example.com',
    registrationCode: 'MBG-SKL-3573-0012',
    schoolName: 'SD Teratai Kasin',
    address: 'Jl. Arief Margono Gg. 4 No. 7, Kel. Kasin, Kec. Klojen, Kota Malang 65117',
    sppg: 'klojen',
    students: 248,
    registeredAt: '2026-09-15 10:05',
  },
  {
    username: 'sd_cahaya_bareng',
    name: 'Nur Aini',
    email: 'sd.cahaya.bareng@example.com',
    registrationCode: 'MBG-SKL-3573-0013',
    schoolName: 'SD Cahaya Bareng',
    address: 'Jl. Bareng Tenes 4A No. 22, Kel. Bareng, Kec. Klojen, Kota Malang 65116',
    sppg: 'klojen',
    students: 224,
    registeredAt: '2026-09-16 09:20',
  },
  {
    username: 'smp_tunasmulia',
    name: 'Heru Santoso',
    email: 'smp.tunasmulia@example.com',
    registrationCode: 'MBG-SKL-3573-0014',
    schoolName: 'SMP Tunas Mulia Klojen',
    address: 'Jl. Bandung No. 40, Kel. Penanggungan, Kec. Klojen, Kota Malang 65113',
    sppg: 'klojen',
    students: 452,
    registeredAt: '2026-09-16 13:45',
  },
  {
    username: 'sdn_mojolangu',
    name: 'Lilik Mardiana',
    email: 'sdn.mojolangu@example.com',
    registrationCode: 'MBG-SKL-3573-0021',
    schoolName: 'SD Negeri Asri Mojolangu',
    address: 'Jl. Sudimoro No. 15, Kel. Mojolangu, Kec. Lowokwaru, Kota Malang 65142',
    sppg: 'lowokwaru',
    students: 402,
    registeredAt: '2026-09-15 08:10',
  },
  {
    username: 'sdi_baktiinsani',
    name: 'Ahmad Fauzi',
    email: 'sdi.baktiinsani@example.com',
    registrationCode: 'MBG-SKL-3573-0022',
    schoolName: 'SD Islam Bakti Insani',
    address: 'Jl. Akordion Selatan No. 9, Kel. Tunggulwulung, Kec. Lowokwaru, Kota Malang 65143',
    sppg: 'lowokwaru',
    students: 356,
    registeredAt: '2026-09-17 11:30',
  },
  {
    username: 'smp_cakrawala',
    name: 'Dwi Rahmawati',
    email: 'smp.cakrawala@example.com',
    registrationCode: 'MBG-SKL-3573-0023',
    schoolName: 'SMP Cakrawala Lowokwaru',
    address: 'Jl. Soekarno Hatta Indah No. 6, Kel. Jatimulyo, Kec. Lowokwaru, Kota Malang 65141',
    sppg: 'lowokwaru',
    students: 584,
    registeredAt: '2026-09-18 09:00',
  },
  {
    username: 'sdn_bandungrejosari',
    name: 'Suparmi',
    email: 'sdn.bandungrejosari@example.com',
    registrationCode: 'MBG-SKL-3573-0031',
    schoolName: 'SD Negeri Sekar Bandungrejosari',
    address: 'Jl. Janti Selatan No. 27, Kel. Bandungrejosari, Kec. Sukun, Kota Malang 65148',
    sppg: 'sukun',
    students: 330,
    registeredAt: '2026-09-15 13:15',
  },
  {
    username: 'sdn_kebonsari',
    name: 'Mulyono',
    email: 'sdn.kebonsari@example.com',
    registrationCode: 'MBG-SKL-3573-0032',
    schoolName: 'SD Negeri Melati Kebonsari',
    address: 'Jl. Satsui Tubun No. 52, Kel. Kebonsari, Kec. Sukun, Kota Malang 65149',
    sppg: 'sukun',
    students: 274,
    registeredAt: '2026-09-17 08:40',
  },
  {
    username: 'smp_lentera',
    name: 'Fransiska Wulandari',
    email: 'smp.lentera@example.com',
    registrationCode: 'MBG-SKL-3573-0033',
    schoolName: 'SMP Lentera Sukun',
    address: 'Jl. S. Supriadi No. 74, Kel. Sukun, Kec. Sukun, Kota Malang 65147',
    sppg: 'sukun',
    students: 468,
    registeredAt: '2026-09-18 14:20',
  },
];

const WARGA = [
  { username: 'warga_malang', name: 'Siti Rahayu', email: 'warga.malang@example.com', registeredAt: '2026-09-21 19:10' },
  { username: 'warga_dewi', name: 'Dewi Kusumawati', email: 'dewi.kusumawati@example.com', registeredAt: '2026-09-26 20:35' },
  { username: 'warga_hendra', name: 'Hendra Prasetyo', email: 'hendra.prasetyo@example.com', registeredAt: '2026-10-03 07:55' },
  { username: 'warga_yuli', name: 'Yuliana Safitri', email: 'yuliana.safitri@example.com', registeredAt: '2026-10-19 21:05' },
];

// Registrations still waiting for (or refused by) an admin. The registration
// endpoints create the school/SPPG row together with the user, so these get
// profile rows too. A new SPPG has no budget or coordinates yet.
const PENDING_SCHOOLS = [
  {
    username: 'sdn_polowijen',
    name: 'Kusnul Khotimah',
    email: 'sdn.polowijen@example.com',
    registrationCode: 'MBG-SKL-3573-0041',
    schoolName: 'SD Negeri Wijaya Polowijen',
    address: 'Jl. Cakalang No. 30, Kel. Polowijen, Kec. Blimbing, Kota Malang 65126',
    status: 'PENDING',
    registeredAt: '2026-12-09 10:12',
  },
  {
    username: 'smp_mutiara_arjosari',
    name: 'Rudi Hartono',
    email: 'smp.mutiara.arjosari@example.com',
    registrationCode: 'MBG-SKL-3573-0042',
    schoolName: 'SMP Mutiara Arjosari',
    address: 'Jl. Raya Arjosari No. 88, Kel. Arjosari, Kec. Blimbing, Kota Malang 65126',
    status: 'PENDING',
    registeredAt: '2026-12-11 14:27',
  },
  {
    // Registered without a registration code and with an address outside
    // any kitchen's service area, so the admin rejected it.
    username: 'sd_bintang_kdk',
    name: 'Eko Prasetyo',
    email: 'sd.bintang.kdk@example.com',
    registrationCode: null,
    schoolName: 'SD Bintang Kedungkandang',
    address: 'Jl. Ki Ageng Gribig No. 140, Kel. Lesanpuro, Kec. Kedungkandang, Kota Malang 65138',
    status: 'REJECTED',
    registeredAt: '2026-11-23 16:48',
  },
];

const PENDING_SPPGS = [
  {
    username: 'sppg_blimbing',
    name: 'Wahyu Nugroho',
    email: 'sppg.blimbing@example.com',
    bgnCode: 'BGN-3573-0188',
    sppgName: 'SPPG Blimbing Sekar Arum',
    address: 'Jl. Letjen S. Parman No. 112, Kel. Purwantoro, Kec. Blimbing, Kota Malang 65122',
    status: 'PENDING',
    registeredAt: '2026-12-10 09:05',
  },
];

module.exports = { ADMIN, SPPGS, SCHOOLS, WARGA, PENDING_SCHOOLS, PENDING_SPPGS };
