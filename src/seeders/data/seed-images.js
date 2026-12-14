'use strict';

// Food photos used by the demo seed, one entry per photo.
//
// Every photo was checked on its Unsplash page: all are published under the
// Unsplash License (free to use, commercial use included, no attribution
// required), none is Unsplash+. Credits and source links: SEED_IMAGES.md.
//
// `key` is the Cloudinary public_id inside the `pagar/seed` folder. Some keys
// predate this list and are kept as they are, so re-running the upload script
// overwrites the same asset instead of creating a second copy of a photo.
//
// `node scripts/upload-seed-images.js` uploads the photos that are not yet in
// seed-image-urls.json. The seeder only reads that JSON file: it never fetches
// anything over the network.
module.exports = [
  { key: 'ayam_bakar_piring', unsplashId: 'dPoNxtkaz0Q', author: 'Brian Fathurohman', shows: 'nasi, ayam bakar, sambal, lalapan' },
  { key: 'nasi_ayam_goreng', unsplashId: 'RhanTswYckA', author: 'R Eris', shows: 'nasi, ayam bakar kecap, lalapan, sambal' },
  { key: 'nasi_ayam_bakar_lalapan', unsplashId: 'ljqmunR-oo4', author: 'Mufid Majnun', shows: 'nasi, ayam bakar, lalapan, sambal' },
  { key: 'nasi_ayam_serundeng', unsplashId: 'PHOf-72Iw-A', author: 'Mufid Majnun', shows: 'nasi, ayam bakar, serundeng, urap tauge, timun' },
  { key: 'nasi_ayam_sambal', unsplashId: 'Vs8BrdYbCh8', author: 'Mufid Majnun', shows: 'nasi, ayam bakar, serundeng, urap, sambal' },
  { key: 'ayam_bakar_lalapan', unsplashId: 'a2suzESBJZw', author: 'Budi Puspa Wijaya', shows: 'ayam goreng, tempe, lalapan kol dan tomat, sambal' },
  { key: 'ayam_goreng_tempe', unsplashId: '5Ul5TPHg88U', author: 'Muhammad Fawdy', shows: 'ayam goreng, tempe goreng, timun, sambal' },
  { key: 'nasi_ayam_bakar_tahu', unsplashId: '93Sb5ZgslVI', author: 'Fairuz Naufal Zaki', shows: 'nasi, ayam bakar, tahu goreng, sambal' },
  { key: 'nasi_telur_balado', unsplashId: 'szQFiGZH8wU', author: 'Kevin kevin', shows: 'nasi, ayam goreng sambal balado, telur rebus, timun' },
  { key: 'nasi_telur_ayam', unsplashId: 'Ce_4r4EeSF4', author: 'Kevin kevin', shows: 'nasi, ayam goreng sambal, telur rebus, timun, serundeng' },
  { key: 'nasi_goreng_telur', unsplashId: 'g0dBbrGmMe0', author: 'Iosi Pratama', shows: 'nasi goreng, telur ceplok, kerupuk, lalapan' },
  { key: 'nasi_goreng_ceplok', unsplashId: '_mddutpjBiw', author: 'agust moto', shows: 'nasi goreng, telur ceplok, kerupuk, lalapan' },
  { key: 'nasi_goreng_dadar', unsplashId: 'uUMqL4Oen1Y', author: 'Inna Safa', shows: 'nasi goreng, telur dadar, kerupuk, lalapan' },
  { key: 'nasi_goreng_ayam', unsplashId: 'gpkRa3elzrI', author: 'Mohammad Fahim', shows: 'nasi goreng, ayam bakar, perkedel, capcay' },
  { key: 'nasi_goreng_ayam_perkedel', unsplashId: 'dE9Qyk_aY2A', author: 'Mohammad Fahim', shows: 'nasi goreng, ayam bakar, perkedel, capcay' },
  // The key is a leftover name: the photo shows nasi goreng, not mie.
  { key: 'mie_goreng_telur', unsplashId: 'mjd_PGf-slk', author: 'P S', shows: 'nasi goreng, ayam bakar, telur ceplok, acar' },
  { key: 'sayur_lodeh_nasi', unsplashId: 'XkaqvzSOgvE', author: 'Subagus Indra', shows: 'nasi, sayur lodeh telur, lumpia, kerupuk, sambal' },
  { key: 'soto_ayam', unsplashId: '9JC5KK9amxA', author: 'Rafly Alfaridzy', shows: 'soto ayam, nasi, soun, kerupuk, sambal' },
  { key: 'ikan_kembung_goreng', unsplashId: 'AviHpNCfIlw', author: 'M. Ghufanil Muta Ali', shows: 'ikan goreng, perkedel, lalapan, sambal' },
  { key: 'ikan_bakar_lalapan', unsplashId: 'cYCUqX97w4c', author: 'Faisal', shows: 'ikan bakar, lalapan, sambal' },
  { key: 'ikan_nila_bakar', unsplashId: 'KlDjAojLfRk', author: 'Francisca Dzise', shows: 'ikan nila bakar bumbu' },
  { key: 'nasi_telur_pindang', unsplashId: 'c0JWj9qrAB4', author: 'Inna Safa', shows: 'nasi, telur pindang, ayam bacem, sambal goreng' },
  { key: 'nasi_rendang', unsplashId: 'B_1GyWCsc1s', author: 'Aldrin Rachman Pradana', shows: 'nasi, rendang, kering tempe, kerupuk, timun' },
  { key: 'nasi_ayam_suwir_telur', unsplashId: 'wgxqkk8uljI', author: 'Nasik Lababan', shows: 'nasi, ayam suwir sambal, telur ceplok, tomat' },
  { key: 'nasi_ayam_suwir_telur_atas', unsplashId: 'I6UwPwxSUEc', author: 'Nasik Lababan', shows: 'nasi, ayam suwir sambal, telur ceplok, tomat' },
  { key: 'tempe_mendoan', unsplashId: 'RNa0Ex30C2w', author: 'ozan reds', shows: 'tempe mendoan, sambal' },
  { key: 'tahu_isi', unsplashId: 'OtNABsD-vRk', author: 'ozan reds', shows: 'tahu isi, sambal' },
  { key: 'tahu_crispy', unsplashId: 'Yvj6nZfk564', author: 'Fairuz Naufal Zaki', shows: 'tahu goreng tepung, sambal kecap' },
  { key: 'tempe_bacem', unsplashId: 'fITDc2L_3nA', author: 'Fairuz Naufal Zaki', shows: 'tempe goreng, perkedel' },
  { key: 'tempe_goreng', unsplashId: 'VI4HvEfl2Aw', author: 'Fairuz Naufal Zaki', shows: 'tempe goreng, perkedel' },
];
