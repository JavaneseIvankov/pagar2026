# Seed images

Food photos used by the demo seeder (`src/seeders/20261213000000-demo-malang.js`).

Each photo was checked on its Unsplash page on 13 December 2026. All of them are published under the [Unsplash License](https://unsplash.com/license): free to use, including commercially, with no permission or attribution required. None of them is an Unsplash+ photo. The authors are credited here anyway.

The photos are hosted on Cloudinary in the `pagar/seed` folder, with the key below as the public_id. The seeder reads the URLs from `src/seeders/data/seed-image-urls.json` and adds a delivery transform (`c_limit,w_800,h_600,q_auto`) that matches the app's own 800x600 upload limit. Seeding never fetches anything over the network.

To add or replace a photo: download it from its Unsplash page as `<unsplashId>.jpg`, add an entry to `src/seeders/data/seed-images.js` and run `node scripts/upload-seed-images.js <folder>` with the Cloudinary variables set in the environment. Use `--force` to re-upload every photo.

| Cloudinary key | What it shows | Author | Source |
| --- | --- | --- | --- |
| `ayam_bakar_piring` | nasi, ayam bakar, sambal, lalapan | Brian Fathurohman | https://unsplash.com/photos/dPoNxtkaz0Q |
| `nasi_ayam_goreng` | nasi, ayam bakar kecap, lalapan, sambal | R Eris | https://unsplash.com/photos/RhanTswYckA |
| `nasi_ayam_bakar_lalapan` | nasi, ayam bakar, lalapan, sambal | Mufid Majnun | https://unsplash.com/photos/ljqmunR-oo4 |
| `nasi_ayam_serundeng` | nasi, ayam bakar, serundeng, urap tauge, timun | Mufid Majnun | https://unsplash.com/photos/PHOf-72Iw-A |
| `nasi_ayam_sambal` | nasi, ayam bakar, serundeng, urap, sambal | Mufid Majnun | https://unsplash.com/photos/Vs8BrdYbCh8 |
| `ayam_bakar_lalapan` | ayam goreng, tempe, lalapan kol dan tomat, sambal | Budi Puspa Wijaya | https://unsplash.com/photos/a2suzESBJZw |
| `ayam_goreng_tempe` | ayam goreng, tempe goreng, timun, sambal | Muhammad Fawdy | https://unsplash.com/photos/5Ul5TPHg88U |
| `nasi_ayam_bakar_tahu` | nasi, ayam bakar, tahu goreng, sambal | Fairuz Naufal Zaki | https://unsplash.com/photos/93Sb5ZgslVI |
| `nasi_telur_balado` | nasi, ayam goreng sambal balado, telur rebus, timun | Kevin kevin | https://unsplash.com/photos/szQFiGZH8wU |
| `nasi_telur_ayam` | nasi, ayam goreng sambal, telur rebus, timun, serundeng | Kevin kevin | https://unsplash.com/photos/Ce_4r4EeSF4 |
| `nasi_goreng_telur` | nasi goreng, telur ceplok, kerupuk, lalapan | Iosi Pratama | https://unsplash.com/photos/g0dBbrGmMe0 |
| `nasi_goreng_ceplok` | nasi goreng, telur ceplok, kerupuk, lalapan | agust moto | https://unsplash.com/photos/_mddutpjBiw |
| `nasi_goreng_dadar` | nasi goreng, telur dadar, kerupuk, lalapan | Inna Safa | https://unsplash.com/photos/uUMqL4Oen1Y |
| `nasi_goreng_ayam` | nasi goreng, ayam bakar, perkedel, capcay | Mohammad Fahim | https://unsplash.com/photos/gpkRa3elzrI |
| `nasi_goreng_ayam_perkedel` | nasi goreng, ayam bakar, perkedel, capcay | Mohammad Fahim | https://unsplash.com/photos/dE9Qyk_aY2A |
| `mie_goreng_telur` | nasi goreng, ayam bakar, telur ceplok, acar | P S | https://unsplash.com/photos/mjd_PGf-slk |
| `sayur_lodeh_nasi` | nasi, sayur lodeh telur, lumpia, kerupuk, sambal | Subagus Indra | https://unsplash.com/photos/XkaqvzSOgvE |
| `soto_ayam` | soto ayam, nasi, soun, kerupuk, sambal | Rafly Alfaridzy | https://unsplash.com/photos/9JC5KK9amxA |
| `ikan_kembung_goreng` | ikan goreng, perkedel, lalapan, sambal | M. Ghufanil Muta Ali | https://unsplash.com/photos/AviHpNCfIlw |
| `ikan_bakar_lalapan` | ikan bakar, lalapan, sambal | Faisal | https://unsplash.com/photos/cYCUqX97w4c |
| `ikan_nila_bakar` | ikan nila bakar bumbu | Francisca Dzise | https://unsplash.com/photos/KlDjAojLfRk |
| `nasi_telur_pindang` | nasi, telur pindang, ayam bacem, sambal goreng | Inna Safa | https://unsplash.com/photos/c0JWj9qrAB4 |
| `nasi_rendang` | nasi, rendang, kering tempe, kerupuk, timun | Aldrin Rachman Pradana | https://unsplash.com/photos/B_1GyWCsc1s |
| `nasi_ayam_suwir_telur` | nasi, ayam suwir sambal, telur ceplok, tomat | Nasik Lababan | https://unsplash.com/photos/wgxqkk8uljI |
| `nasi_ayam_suwir_telur_atas` | nasi, ayam suwir sambal, telur ceplok, tomat | Nasik Lababan | https://unsplash.com/photos/I6UwPwxSUEc |
| `tempe_mendoan` | tempe mendoan, sambal | ozan reds | https://unsplash.com/photos/RNa0Ex30C2w |
| `tahu_isi` | tahu isi, sambal | ozan reds | https://unsplash.com/photos/OtNABsD-vRk |
| `tahu_crispy` | tahu goreng tepung, sambal kecap | Fairuz Naufal Zaki | https://unsplash.com/photos/Yvj6nZfk564 |
| `tempe_bacem` | tempe goreng, perkedel | Fairuz Naufal Zaki | https://unsplash.com/photos/fITDc2L_3nA |
| `tempe_goreng` | tempe goreng, perkedel | Fairuz Naufal Zaki | https://unsplash.com/photos/VI4HvEfl2Aw |

Note: `mie_goreng_telur` is a nasi goreng photo. The key comes from an earlier upload and was kept so re-uploading overwrites the same asset.

## Unused assets

An earlier draft of the seed uploaded these public_ids to `pagar/seed`. Nothing references them any more, and they can be deleted from the Cloudinary console: `ayam_bakar_sambal`, `ayam_goreng_kremes`, `ayam_goreng_serundeng`, `ayam_panggang_lalap`, `nampan_daun_pisang`, `nasi_bungkus_daun`, `tahu_lontong`, `pasar_sayur_rempah`, `pasar_sayur_segar`, `nota_belanja`, `struk_belanja`.
