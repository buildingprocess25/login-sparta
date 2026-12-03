# Sisa Plan SPARTA (diperbarui 2026-11-20)

Catatan sisa pekerjaan setelah sesi 2026-11-19. Rencana lengkap ada di dokumen "Rencana Master Data SPARTA" (https://claude.ai/artifact/6QET764pBQovN97zU8g5jh). Kontrak teknis untuk modul ada di [module-sso-contract.md](../integration/module-sso-contract.md).

## Aturan kerja (berlaku untuk semua sesi)

- Jangan pernah commit atau push.
- Setelah setiap perubahan, tulis ulang graph: `graphify update .` dari root repo. Untuk perubahan dokumen, jalankan `/graphify --update`.
- UI pakai shadcn/ui dulu, dengan antislop (mode DURING). Jangan menambah margin/padding/gap langsung ke komponen shadcn.
- Database: hanya boleh query baca. Jangan mengubah data atau menjalankan migrasi tanpa izin.
- Sesi lain: `test-14` = CarbonTrack (`c:\ALfa\Test`), `sparta-energy-83` = SPARTA Audit/Energy (`c:\ALfa\sparta-energy`). Kabari mereka setiap kali fase maju.

Langkah deploy rinci: [deploy-checklist.md](deploy-checklist.md).

## Status fase

| Fase | Isi | Status |
|---|---|---|
| 0 | Kontrak SSO v2 (`spartaUserId`, `employeeId`, `branchCode`) | Selesai di portal |
| 1 | Modul menyimpan `spartaUserId` | Selesai di CarbonTrack dan Energy |
| 2 | Master Cabang + Area + alias, halaman Data Master, mode dev tiruan | Selesai di portal. Modul belum mulai Fase 2 |
| 2B | Manajemen user terpusat (provisioning) | Portal selesai (backend + UI). Modul: commit selesai, deploy belum |
| 3 | Master Toko, sync Google Sheet pindah ke portal | Portal: selesai dan jalan di produksi (sync Sheet pertama 2026-12-02 10.28 WIB). Modul belum memakai toko portal |
| 4 | Master Fasilitas (bandingkan CarbonTrack dan SIAGA) | Belum |

## Langkah berikutnya: Fase 2B

### Portal (sesi ini)

- [x] (2026-11-20) Halaman admin **Manajemen User** di `#/manajemen-user` (shadcn + antislop): daftar user, cari, buat user (NIK wajib), ubah data, nonaktifkan, beri/cabut akses modul dengan pilihan role dari `GET /v1/admin/users/module-roles`, riwayat event provisioning per user beserta tombol kirim ulang untuk event yang gagal.
- [x] Tambah data tiruan untuk halaman itu di `apps/web/src/lib/dev-mock/mock-api.ts`.
- [x] Navigasi "Manajemen User" hanya untuk `SYSTEM_ADMIN` (menu AppShell sekarang satu daftar, `getNavItems`).
- [x] (2026-11-20) Uji klik di browser oleh user: Manajemen User, Data Master, tab Toko, Akses brand, login terenkripsi. Dinyatakan aman.
- [ ] Setelah semua modul punya endpoint provisioning: hapus tulis langsung ke DB modul di `changeEmailAndBroadcast` (`apps/api/src/modules/users/users.service.ts`).

### Modul (menunggu izin user)

- [x] CarbonTrack (commit 30be73d5 di repo CarbonTrack): `POST https://grk.sparta-alfamart.web.id/api/sparta/provisioning`. Kolom `app_user.is_active`, sesi ditolak paling lama 15 detik setelah event, balasan `applied` / `ignored` (`unknown_user`, `stale_event`) / 409 bentrok email / 401 signature salah / 503 secret kosong.
  - [ ] Saat deploy (butuh izin user karena mengubah DB/env): isi `AppModule.provisioningUrl` CARBONTRACK dengan URL di atas, set `SPARTA_PROVISIONING_SECRET_CARBONTRACK` di portal sama dengan `SPARTA_PROVISIONING_SECRET` di CarbonTrack, lalu nyalakan worker.
- [x] Energy (commit 64a59e2 di repo Energy, belum deploy): `POST https://<domain-energy>/api/sparta/provisioning`. `access.granted` membuat akun otomatis (role dari `access.role`, cabang hanya untuk role USER); `user.updated` mengubah email, nama, NIK saja; revoke/deactivate set `is_active=false` dan hapus semua sesi. Balasan 401/400/409/422 (role tidak dikenal) = FAILED, 503 = retry, `ignored` untuk user tak dikenal atau event lama. Sisa rencana Energy: `docs/sso-v2-sisa-rencana.md` di repo Energy.
  - [ ] Saat deploy (butuh izin user): isi `AppModule.provisioningUrl` ENERGY, set `SPARTA_PROVISIONING_SECRET_ENERGY` sama dengan `SPARTA_PROVISIONING_SECRET` di Energy, nyalakan worker.
  - [ ] Setelah endpoint Energy aktif di produksi: hapus `changeEmailAndBroadcast` bagian Energy, dan bersihkan `branchCode` (Fase 2 modul).
- [x] SIAGA (repo sparta-siaga branch `dev`, belum deploy): `POST https://siaga.sparta-alfamart.web.id/internal/sparta/provision`. Katalog 8 role lewat migrasi `20261202100000_siaga_module_roles`. `access.granted` membuat atau mengaktifkan akun dengan role dari portal; `user.updated` mengubah identitas dan cabang (dipetakan lewat alias), role tidak; revoke/deactivate menonaktifkan akun dan memutus sesi. Role `USER` lama diterima untuk akun yang sudah ada selama transisi. Rincian di bagian "Role SIAGA" pada `module-sso-contract.md`.
  - [ ] Saat deploy (butuh izin user): jalankan migrasi katalog SIAGA, isi `AppModule.provisioningUrl` SIAGA (`set-provisioning-url.ts --module=SIAGA` atau `prisma/ops/provisioning-siaga.sql`), set `SPARTA_PROVISIONING_SECRET_SIAGA` sama dengan `SPARTA_PROVISIONING_SECRET` di SIAGA, nyalakan worker.
- [ ] Maintenance, Building, Engineering: belum dihubungi.
- Syarat lanjut ke Fase 3: satu karyawan uji coba dibuat di portal lalu otomatis muncul di semua modul yang dipilih.

### Keputusan yang menunggu user

- [x] (diputuskan user, dilaporkan sesi Energy 2026-11-20: YA, monitoring ikut menolak user nonaktif lewat `AND u.is_active` setelah migrasi is_active Energy jalan) Tabel `users` Energy juga dipakai smart-energy-monitoring, yang belum mengecek `is_active`. Apakah user nonaktif juga harus ditolak di sana?
- [x] Energy membuat akun otomatis saat `access.granted` (diputuskan user 2026-11-19). CarbonTrack tidak membuat akun (balas `ignored`).
- [ ] NIK wajib di `/sync` (ditunda atas permintaan user). Form Manajemen User sudah mewajibkan NIK.
- [x] (diputuskan user 2026-11-20: YA, kode cabang Alfamart jadi kode resmi master Cabang) **Standar kode cabang resmi portal.** CarbonTrack menemukan data Scope 2 sudah memakai kode cabang Alfamart (BZ01 = BANDUNG, JZ01 = CILEUNGSI2, KZ01 = CIKOKOL, 33 kode). Apakah kode Alfamart dipakai sebagai kode resmi master Cabang? Fase 2 di semua modul menunggu keputusan ini.

## Fase 2 di modul (belum mulai)

- [x] (2026-11-20, working tree CarbonTrack, belum commit/migrasi) CarbonTrack: sync /v1/master/areas, /branches (pakai aliases), /stores?moduleId=carbontrack dengan cursor syncedAt; isActive=false dinonaktifkan tanpa hapus; ownership REGULAR=R, FRANCHISE=F, UNKNOWN/null kosong; `STORE_MASTER_SOURCE=sheet` tetap bawaan sampai portal dideploy. Menunggu portal: konversi kode Alfamart, alias CILEUNGSI_2 dan nama lama, deploy /v1/master/*.
- [x] (2026-11-20, working tree Energy, belum commit/migrasi) Energy: migrasi `20261120000000_sparta_branch_code`, ambil daftar cabang penuh tiap run (tanpa updatedSince, disetujui portal), dry-run nama tak terpetakan, `branch_code` baru ditulis setelah daftar kosong.
- Cara konversi kode Alfamart (dijanjikan ke modul): kode lama TIDAK diubah atau dihapus. Buat cabang baru berkode Alfamart, nonaktifkan cabang lama, dan jadikan namanya alias cabang baru.
- [ ] Tiap modul menambah kolom `branchCode` dan membaca `GET /v1/master/branches` lewat sync malam. Alias portal sudah menangani `HEAD OFFICE` dan nama cabang lama.
- [x] (2026-11-20) `GET /v1/master/branches` mengirim `aliases: string[]`; tambah/hapus alias mengubah `updatedAt` cabang. Kontrak di `module-sso-contract.md`.
- Syarat mulai: keputusan standar kode cabang + migrasi portal dideploy. CarbonTrack dan Energy sudah menyiapkan rencana dan menunggu kabar dari portal. Nama yang gagal dipetakan dilaporkan modul sebagai daftar, lalu admin membuat alias (contoh: `CILEUNGSI_2` ke cabang CILEUNGSI2).
- Syarat lanjut: tidak ada lagi nama cabang yang gagal dipetakan.

## Fase 3: master Toko

- [x] (2026-11-20, di working tree) Portal: master Toko. Tabel `Store` (migrasi `20261120024911_add_store_master`, baru dijalankan di `sparta_local`), API admin `/v1/admin/master/stores` (cari, saring cabang/status, paginasi server, tambah, ubah, audit), API modul `GET /v1/master/stores` (API key, `updatedSince`), tab Toko di Data Master. Lokal sudah diisi 22.530 toko Maintenance (read-only dari produksi), semua cabang dikenal.
- [x] (2026-11-20, di working tree) Aturan brand toko per modul: tabel `StoreBrand` (migrasi `20261120030225_add_store_brand_modules`, awal ALFAMART semua modul, LAWSON hanya Maintenance), kartu "Akses modul per brand" di tab Toko, `GET /v1/master/stores` wajib `moduleId`. Toko yang ditutup aksesnya dikirim `isActive:false` di sync bertahap.
- [x] (dicek 2026-12-02, baca saja: produksi `Etc/UTC`, aman) **Cek sebelum deploy:** zona waktu DB produksi. Laragon lokal `Asia/Bangkok` (UTC+7) membuat `now()` di SQL mentah tersimpan 7 jam ke depan (sudah terjadi di impor toko lokal, sudah dibetulkan). Prisma menulis UTC, tapi default `CURRENT_TIMESTAMP` di migrasi ikut zona waktu server. Kalau produksi bukan UTC, `updatedSince` modul bisa melewatkan data.
- [ ] Ke depan: API key per modul, agar portal mengenali pemanggil tanpa parameter `moduleId`.
- [x] (2026-12-02, working tree, belum migrasi) **Sync Google Sheet ke portal.** Pembaca Sheet dipindah dari CarbonTrack (`apps/api/src/modules/master/store-sheet.ts`, scope readonly). Keputusan user 2026-12-02: (1) Sheet selalu menang untuk nama, cabang, F/R, koordinat; sel koordinat/F-R kosong tidak menghapus nilai portal. (2) Toko aktif yang tidak ada di Sheet hanya DILAPORKAN, tidak dinonaktifkan (sekitar 1.567 toko asal Maintenance/Energy/Building/Lawson). (3) Kredensial = yang dipakai CarbonTrack, diisi sebagai env `GOOGLE_STORE_*`. (4) Jadwal tiap malam 01.00 WIB, maks 3 percobaan per malam berjarak 1 jam, `SPARTA_STORE_SHEET_SYNC_ENABLED=true` di satu instance. Cabang Sheet dipetakan lewat kode aktif, alias, nama cabang aktif, lalu kode nonaktif; toko baru dengan cabang tak dikenal tidak ditambahkan dan masuk daftar bermasalah. Batal bila Sheet berisi kurang dari 50% toko aktif. Kunci advisory Postgres mencegah dua sync menulis bersamaan. `updatedAt` hanya berubah untuk toko yang benar-benar berubah, jadi sync modul tidak menerima ulang 21 ribu toko tiap malam. Riwayat di tabel `StoreSyncRun` (migrasi `20261202090000_add_store_sync_run`). API: `GET/POST /v1/admin/master/store-sync`, `GET /v1/admin/master/store-sync/:id`. UI: baris "Sync Google Sheet" di tab Toko + dialog Rincian (perubahan, tidak ada di Sheet, bermasalah, unduh CSV). Langkah deploy: [deploy-checklist.md](deploy-checklist.md) 3.6.
- [ ] Toko baru dari Sheet masuk tanpa `brand` (Sheet tidak punya kolom brand), jadi dikirim ke semua modul. Aman selama Sheet hanya berisi toko Alfamart; perlu dicek bila Sheet juga memuat Lawson.
- [x] (2026-12-02, PRODUKSI) Sync Sheet sungguhan pertama: 0 baru, 5.096 diperbarui, 22 diaktifkan lagi, 1.243 tidak ada di Sheet, 0 masalah.
- [x] (2026-12-02, PRODUKSI, izin user) Migrasi `20261202090000_add_store_sync_run` dijalankan user. Konversi kode cabang Alfamart diterapkan di produksi (lihat deploy-checklist 3.2-3.4). Building, Maintenance, SIAGA belum dikonfirmasi soal perubahan branch/branchCode; user menerima risikonya. Kabari pemilik modul.
- [x] (2026-12-02, PRODUKSI, izin user) Area (9) + 23.117 toko disalin dari `sparta_local` ke produksi (deploy-checklist 3.5). `GET /v1/master/stores` produksi kini berisi toko; modul belum memakainya (CarbonTrack masih `STORE_MASTER_SOURCE=sheet`).
- [x] (2026-11-20, lokal) Toko Energy (476) dan Building (111) sudah ditambahkan. Google Sheet tetap rencana sumber resmi.
- [x] (2026-11-20, lokal) Konversi kode Alfamart: skrip `apps/api/src/scripts/convert-branch-codes.ts` (dry-run bawaan, `--apply`, `--stores-by-subarea`, menolak DB non-lokal tanpa `--allow-remote`) + data `apps/api/prisma/data/alfamart-branch-codes.json` (36 kode dari building.alamat_cabang dan grk.store_kwh_monthly, plus HEAD). Hasil lokal: 36 cabang Alfamart + HEAD, cabang lama nonaktif dan jadi alias, 5.563 toko dipindah sesuai sub-area. `/sync` sekarang mendahulukan kode aktif, lalu alias, lalu kode nonaktif (diuji: CIKOKOL -> KZ01, CILEUNGSI_2 -> JZ01). Alias boleh sama dengan kode cabang nonaktif.
- [x] (2026-11-20, lokal) Toko tambahan: 476 dari Energy, 111 dari Building (total 23.117). 2 toko Building tidak masuk (cabang SIDOARJO BPN SMD).
- [x] (2026-11-20) **Temuan bahaya:** meng-import `@prisma/client` memuat `apps/api/.env` yang berisi DATABASE_URL PRODUKSI. `seed.ts`, skrip konversi, dan `prisma/import-users.ts` sudah memuat env lebih dulu dan memberi `datasourceUrl` eksplisit. Sisa (user): Saran: hapus DATABASE_URL dari `apps/api/.env` lokal (pakai env platform saat deploy).
- Data Energy (2026-11-20): nama gabungan dan "all" di users.branch berarti user multi-cabang (Energy memecah per koma), jadi tidak perlu alias. Di stores Energy yang bermasalah hanya BANDUNG RAYA (1.344 toko, PRIORITAS), CILEUNGSI_2 (52, sudah JZ01), dan HO (1, sudah HEAD). Ejaan Energy: "CILEUNGSI2" (sudah alias JZ01) dan "SIDOARJO BPN_SMD" (underscore), jadi alias nanti harus untuk kedua ejaan. Fase 2 Energy di-commit 7ed2543.
- [x] (2026-12-02, PRODUKSI, keputusan user) Skrip `apps/api/src/scripts/cleanup-branches.ts`: 18 cabang kosong (nama gabungan, ALL, PUSAT, SORONG, SUMBAWA, WH) dinonaktifkan tanpa alias; 5 user "BEKASI, CILEUNGSI_2, CILEUNGSI2, BOGOR, KARAWANG" pindah ke JZ01; 2 user "all" (Energy, semua cabang) pindah ke HEAD; nama cabang asal ditambahkan ke validBranchNames. Hasil: 39 cabang aktif, 91 nonaktif, 0 user di cabang nonaktif.
- [x] (2026-12-02, PRODUKSI, keputusan user setelah dicocokkan read-only dengan DB `maintenance`) Wilayah tanpa kode = sub-wilayah cabang Alfamart, digabung lewat `cleanup-branches.ts`: BANDUNG RAYA -> BZ01, ACEH -> WZ01, BANGKA dan BELITUNG -> PZ01, KOTABUMI -> LZ01, NTT dan MANOKWARI -> UZ01 (38 user, 28 toko; nama wilayah jadi alias induk dan sub-area tokonya). Bukti: user Maintenance (BANDUNG RAYA->BANDUNG, BELITUNG->PALEMBANG, NTT->SIDOARJO) dan nama gabungan dari modul. Hasil: 32 cabang aktif = 29 cabang Maintenance (28 kode Alfamart + HEAD) + 1GYX PALANGKARAYA dan PY06 BENGKULU (kode resmi dari Building, dibiarkan aktif) + DEMO (akun demo). 0 user/toko di cabang nonaktif.
- [x] (2026-12-02, PRODUKSI) Sync Sheet pertama berhasil 10.28 WIB (run NIGHTLY susulan saat API start): 21.673 toko Sheet, 0 baru, 5.096 diperbarui (koordinat), 22 aktif lagi, 1.243 tidak di Sheet (dilaporkan saja), 0 bermasalah.
- [x] (2026-12-02, PRODUKSI, izin user, temuan perbandingan CarbonTrack) `apps/api/src/scripts/deactivate-stores.ts`: 36 toko dinonaktifkan (31 toko uji di HEAD + kode tidak sah "-", "BELUM DIISI", "P26", "46023", "46235"). Tersisa di HEAD/DEMO: AHO1-AHO9, AH07, SPK2, DEM1, DEM2. Toko aktif: 22.880.
- [x] (2026-12-02) Pengecekan dari portal: 30 nama cabang CarbonTrack (28 nama Sheet + kode Scope 2 lama CZ01, 2GZ1) semuanya cocok, tidak perlu alias baru. Ekspor master untuk perbandingan modul tanpa API key: `C:\ALfa\sparta-master-export\2026-12-02\`. Peralihan CarbonTrack (STORE_MASTER_SOURCE=portal) menunggu keputusan user soal F/R di Scope 2 (5.904 toko keluar dari inScope setelah F/R dari portal; 587 toko tanpa brand/ownership dan 174 UNKNOWN). Energy: dry-run perbandingan menunggu izin user di sesi Energy.
- [x] (2026-12-02, dilaporkan sesi CarbonTrack) CarbonTrack produksi sudah memuat master cabang dan area portal (dari ekspor 10.47 WIB): 130 cabang, 9 area, 21.770 toko Sheet punya branch_code; check-branch-mapping bersih (hanya kode NCH). Toko masih dari Sheet. Sisa, menunggu user: env SPARTA_MASTER_SYNC_ENABLED di server CarbonTrack, keputusan F/R Scope 2, lalu STORE_MASTER_SOURCE=portal.
- [x] (2026-12-02, PRODUKSI, keputusan user, permintaan Energy) Alias baru: "SIDOARJO BPN_SMD" dan "SIDOARJO BPN SMD" -> UZ01 (toko Balikpapan/Samarinda di Maintenance ada di SIDOARJO), "BINTAN" -> 2DZ1 BATAM (pilihan user; 3 user Energy). Energy: 40 nama cabang di stores terpetakan; provisioning Energy kini memakai payload.user.branchCode. Migrasi/sync/jadwal Energy menunggu izin user.
- [x] (2026-12-02) BUG diperbaiki: tambah/hapus alias tidak mengubah Branch.updatedAt (Prisma tidak menyentuh @updatedAt bila hanya relasi yang ditulis), jadi modul dengan `updatedSince` tidak menerima alias baru. `master-admin.repository.ts` kini mengisi updatedAt eksplisit (berlaku setelah deploy). Produksi: updatedAt 14 cabang yang aliasnya berubah hari ini diperbarui (03:56 UTC). Skrip konversi/cleanup menulis alias langsung; kalau dipakai lagi, perbarui updatedAt cabang induknya.
- [x] (2026-12-02) BUG diperbaiki: tambah user dengan email/NIK yang sudah terdaftar membalas 500 "Request SPARTA API gagal."; kini 409 USER_EMAIL_TAKEN / USER_EMPLOYEE_ID_TAKEN (berlaku setelah deploy).
- [ ] User yang dibuat modul lewat `/sync` mendapat password awal dari env `SPARTA_SYNC_DEFAULT_PASSWORD` (RESET_REQUIRED), bukan nama cabang (mis. dienda, dibuat CarbonTrack 2026-12-02). Keputusan user: biarkan, atau kosongkan env agar ikut nama cabang.
- [ ] Efek di Energy: user wilayah yang digabung (mis. 15 user BANDUNG RAYA) memakai branchCode induk, sehingga melihat semua toko cabang induk (aturan akses berbasis branchCode). Toko wilayah itu punya sub-area bernama wilayahnya bila Energy perlu membatasi lebih sempit.
- (riwayat) (ditunda user 2026-11-20) Keputusan user, cabang aktif tanpa kode Alfamart (CILEUNGSI sudah = JZ01; nama gabungan dan "all" tidak perlu alias): BANDUNG RAYA (15 user), ACEH, BANGKA, BELITUNG, KOTABUMI, MANOKWARI, NTT, SORONG, SUMBAWA (perlu kode Alfamart), SIDOARJO BPN SMD, nama gabungan (mis. "CILEUNGSI, BOGOR"), dan data sampah (all, ALL, DEMO, PUSAT, TEST, WH BANDUNG).
- [x] (2026-11-20) DIBATALKAN: pemindahan toko per sub-area. Dicek per kode toko terhadap CarbonTrack (yang dikonfirmasi user benar): sub-area Maintenance adalah pembagian wilayah DI DALAM cabang (KZ01 = CIKOKOL, BALARAJA, SERANG, PARUNG; JZ01 = CILEUNGSI 2, KARAWANG, BEKASI, BOGOR). Opsi `--stores-by-subarea` dihapus dari skrip. CILEUNGSI (Maintenance) = JZ01, sudah dipetakan. Hasil: 21.548 dari 21.550 toko CarbonTrack sama cabangnya dengan portal; 2 sisanya CarbonTrack=MALANG vs Maintenance=JEMBER (YZ01).
- [x] (diputuskan: ya, gabungkan) Keputusan user (dari CarbonTrack): STORE_BRANCH_MERGES CarbonTrack baru menggabungkan TZ01, 1MZ1 ke KZ01 dan XZ01, 1JZ1 ke JZ01. SERANG (2GZ1) dan BEKASI (CZ01) masih terpisah di Scope 2, padahal di portal keduanya sub-area KZ01/JZ01. Menggabungkan keduanya hanya mengubah angka per cabang Jan-Jun 2026; total Scope 2 tetap.
- [x] (2026-11-20, lokal) Keputusan user: TZ01, 2GZ1, 1MZ1 digabung ke KZ01; 1JZ1, CZ01, XZ01 ke JZ01 (`mergedInto` di alfamart-branch-codes.json, langkah gabung di skrip konversi). Toko (118, asal Energy/Building), user (26) dan alias pindah ke induk; kode/nama lama jadi alias induk; keenam cabang nonaktif. Diuji: /sync BALARAJA -> KZ01; 21.548/21.550 toko CarbonTrack tetap cocok. CarbonTrack diminta menggabungkan SERANG dan BEKASI juga di STORE_BRANCH_MERGES (keputusan user: ya).
- [x] (diputuskan user 2026-11-20: (a) akses melebar diterima, karena master dipakai semua project. Dikunci sebagai aturan umum di module-sso-contract.md "Aturan akses berbasis cabang": unit akses bawaan = branchCode; diperbarui user: modul BOLEH membatasi lebih sempit, mis. lewat subArea, kalau benar-benar butuh, asal branchCode tetap kunci cabang, aturannya didokumentasikan dan dikabarkan ke portal, dan subArea dilengkapi portal dulu) **Keputusan user (efek penggabungan, dari Energy):** setelah branch_code aktif, akses toko di Energy dicocokkan lewat kode cabang. Sekitar 40 user Energy bercabang tunggal (BALARAJA 8, KARAWANG 6, PARUNG 5, SERANG 5, BOGOR 5, CILEUNGSI2 5, CIKOKOL 4) akan melihat SEMUA toko cabang induknya (KZ01 atau JZ01). Pilihan: (a) akses melebar diterima; (b) dibatasi per sub-area. Untuk (b), master Toko harus mengisi sub-area untuk toko asal Energy/Building (saat ini kosong; hanya toko asal Maintenance yang punya sub-area).
- (riwayat) Keputusan user: kode resmi TZ01 (Balaraja), 2GZ1 (Serang), 1MZ1 (Parung), 1JZ1 (Karawang), CZ01 (Bekasi), XZ01 (Bogor) sekarang tanpa toko (wilayahnya ada di KZ01/JZ01). Biarkan aktif (mungkin masih dipakai Building) atau nonaktifkan? Catatan CarbonTrack: kalau tetap aktif, keenamnya muncul di dropdown cabang form pengguna CarbonTrack.
- (riwayat) Konfirmasi user: "sub-area Maintenance = cabang Alfamart" (dasar `--stores-by-subarea`). Masukan CarbonTrack 2026-11-20: di laporan KWH, TZ01 (Balaraja), 1MZ1 (Parung), XZ01 (Bogor), 1JZ1 (Karawang) hanya muncul Jan-Jun 2026; sejak Juli tokonya melapor di bawah KZ01/JZ01. Kemungkinan besar cabang itu sudah digabung, dan sub-area = bekas cabang. Rekomendasi: batalkan pemindahan per sub-area (toko tetap di KZ01/JZ01). Jawaban CarbonTrack: SERANG (2GZ1, 6 toko, Jan-Apr 2026) dan BEKASI (CZ01, 6 toko, Jan-Jun 2026) TIDAK tergabung. Keduanya berhenti melapor, dan tokonya tidak muncul lagi di cabang mana pun. Catatan: bukti "TZ01/1MZ1/XZ01/1JZ1 digabung" berasal dari catatan di kode import CarbonTrack (bukan query hari ini), karena data mentahnya sudah digabung saat import. Pembanding: di Maintenance, sub-area SERANG 594 toko dan BEKASI 783 toko masih tercatat.
- CarbonTrack: NCH (6A00/6B00/6C00) tidak perlu jadi cabang portal (grid PLN dari pemetaan lokal).
- [x] Sebelumnya: **Wajib sebelum deploy:** ganti kode cabang ke kode Alfamart (kontrak `/v1/master/stores` sudah menjanjikan `branchCode` Alfamart ke CarbonTrack). Toko ikut otomatis karena terhubung lewat ID cabang, bukan teks kode.
- Catatan asal: master Toko, termasuk **sub-area toko** di dalam cabang (gaya Maintenance `Store.areaName`, mis. cabang CILEUNGSI: BEKASI, KARAWANG, CILEUNGSI 2, BOGOR). Berbeda dari Area portal (wilayah berisi cabang). Google Sheet tetap sumber baca saja (portal tidak pernah menulis ke Sheet), koreksi disimpan di DB portal, sync tiap malam.
- [ ] Urutan pemakai: CarbonTrack, Maintenance, SIAGA, Audit, lalu Building (validasi kode toko). Building mengabari portal saat serah terima.
- Syarat lanjut: jumlah toko aktif di portal sama dengan di Sheet.
- Laporan data toko 2026-11-20 (baca saja dari produksi):

  | Modul | Baris | Kode unik | Nama cabang unik | Cocok master cabang portal |
  |---|---|---|---|---|
  | Maintenance (`Store`) | 22.530 | 22.530 | 29 | 29 |
  | Energy (`stores`) | 22.483 | 22.483 | 39 | 37 |
  | SIAGA (`stores`) | 21.550 | 21.550 | 28 | 27 |
  | CarbonTrack (`store_master`) | 21.550 | 21.550 | 28 | 27 |
  | Building (`toko`) | 2.185 | 711 | 46 | 42 |

  Gabungan 23.119 kode toko unik; 21.550 muncul di 4-5 modul. Maintenance memuat semua kode SIAGA dan CarbonTrack, 22.007 dari 22.483 kode Energy, dan 593 dari 711 kode Building, jadi Maintenance kandidat sumber awal yang paling lengkap. Nama cabang toko yang belum ada di master portal: `CILEUNGSI_2` (Energy, SIAGA, CarbonTrack), `HO` (Energy), `BINTAN`, `PALANGKARAYA`, `SIDOARJO BPN SMD`, `SIDOARJO BPN_SMD` (Building). Cukup diselesaikan dengan alias. Building punya kode toko berulang (2.185 baris, 711 kode): satu toko bisa punya beberapa proyek.

## Fase 4: master Fasilitas

- [ ] Portal lalu CarbonTrack, SIAGA, Engineering, dan Building. Bandingkan data fasilitas CarbonTrack dan SIAGA dulu.

## Migrasi yang belum dijalankan ke database mana pun

- `20261119100000_add_area_and_branch_alias`
- `20261119100100_add_master_admin_role`
- `20261119110000_add_module_roles_and_provisioning` (termasuk isi katalog role)
- `20261123100000_carbontrack_module_roles` (katalog role CarbonTrack; mengubah akses CarbonTrack `USER` menjadi `ADMIN`)
- `20261202090000_add_store_sync_run` (tabel riwayat sync Sheet toko; hanya menambah)

## Temuan testing lokal (2026-11-20, Laragon)

- Keputusan user 2026-11-20: deploy portal (migrasi, provisioningUrl, secret, worker) dilakukan setelah semua plan selesai.
- [ ] **DITAHAN (keputusan user 2026-11-20): area untuk cabang yang belum punya area** (Head Office, Tangerang 1 dan 2, Cirebon, BANDUNG RAYA, dan cabang luar Jawa). Dilihat lagi ke depan.
- [ ] Data Area: ada dua arti "area" di modul. (a) CarbonTrack `facility_master.region`: 9 wilayah yang mengelompokkan cabang/DC (Jabodetabek, Jawa Barat, Jawa Tengah, Jawa Timur, Banten, Bali & Nusra, Kalimantan, Sulawesi, Sumatera), sesuai model Area portal. (b) Maintenance `User.areaNames` / `Store.areaName`: pembagian toko DI DALAM cabang (cabang CILEUNGSI punya area BEKASI, KARAWANG, CILEUNGSI 2, BOGOR), kebalikan dari model portal. Diputuskan user 2026-11-20: pilihan C. (a) 9 wilayah CarbonTrack jadi Area portal (sudah diisi di lokal: 50 cabang dipasangkan otomatis karena namanya persis sama; Head Office Corporate, Tangerang 1, Tangerang 2, Cirebon dan BANDUNG RAYA belum dipasangkan karena tidak ada pasangan pasti). (b) sub-area toko gaya Maintenance masuk Fase 3. Catatan lama: `Store.areaName` di Maintenance berisi nama cabang, bukan area (16.310 toko kosong). Daftar area dan pembagian cabang per area perlu datang dari user/bisnis, lalu diisi lewat tab Area.
- Building `alamat_cabang` (36 baris) berisi kode cabang resmi Alfamart (1AZ1 Pekanbaru, 1JZ1 Karawang, 2GZ1 Serang, dst.) dan alamatnya. Bahan untuk keputusan standar kode cabang dan untuk mengisi alamat master Cabang.

- [x] (diperbaiki lewat seed, lihat catatan keamanan) Di database baru, migrasi `20261119110000` tidak mengisi katalog role Energy dan Maintenance, karena `INSERT ... WHERE EXISTS AppModule` jalan sebelum seed membuat `AppModule`. Produksi aman karena modul sudah ada. Perbaikan yang disarankan: seed juga meng-upsert katalog role. Sementara ini katalog lokal diisi manual dengan menjalankan ulang INSERT tersebut.

## Catatan keamanan yang belum dibereskan

- [ ] Rotate password DB `aku-sparta` (103.127.99.241). Password masih ada di riwayat git (`get-modules.js`, `check-users.ts`, `seed-users.ts` versi lama), jadi rotate wajib walau file sudah dibersihkan.
- [x] (2026-11-20) `get-modules.js` dan `check-users.ts` dihapus. `seed-users.ts` membaca koneksi modul dari env (`SPARTA_BUILDING_DATABASE_URL`, `SPARTA_ENERGY_DATABASE_URL`, `SPARTA_MAINTENANCE_DATABASE_URL`) dan menolak jalan tanpa `SPARTA_SEED_USERS_CONFIRM=hapus-semua-user`.
- [x] (2026-11-20) Seed mengisi katalog role modul, jadi database baru tidak lagi kosong (diuji di DB baru: 11 role).
- [x] (2026-11-20) Password login terlihat di DevTools: dicek, bukan celah. Itu isi form user sendiri; jalurnya HTTPS (web dialihkan ke HTTPS, API HTTPS + HSTS), body tidak dicatat logger, password disimpan Argon2.
- [x] (2026-11-20, working tree) Web: `apps/web/nginx.conf` menggantikan `sed` di Dockerfile (routing SPA + HSTS tanpa includeSubDomains, nosniff, Referrer-Policy, X-Frame-Options DENY). Sintaks diuji dengan nginx 1.22 Laragon. Alamat localhost dev dan env dev tidak lagi ikut ke bundle produksi.
- [x] (2026-11-20, working tree) Password dikirim tersegel dari browser (permintaan user): `GET /v1/auth/credential-key`, middleware `openSealedCredentials`, RSA-OAEP + AES-GCM (Web Crypto). Dipakai di login, password pertama, lupa password, ganti password, ganti email. Request biasa tetap diterima (kompatibel), dan web jatuh ke kirim biasa bila Web Crypto tidak ada (HTTP non-localhost).
- [ ] **Saat deploy API:** kalau API berjalan lebih dari satu instance, isi `SPARTA_CREDENTIAL_PRIVATE_KEY` (PEM RSA 2048) yang sama di semua instance. Tanpa itu tiap instance membuat kunci sendiri dan login bisa gagal bergantian.
- [ ] Setelah deploy web: cek header HSTS muncul di https://sparta-alfamart.web.id, dan pastikan tidak ada modul yang memuat portal di dalam iframe (X-Frame-Options DENY akan memblokirnya).
- [ ] `SPARTA_INTERNAL_API_KEY` punya nilai bawaan di `apps/api/src/config/env.ts`. Hapus nilai bawaan setelah semua server dipastikan mengisi env ini.
- [ ] `changeEmailAndBroadcast` menulis langsung ke DB Building, Energy, dan Maintenance (lihat Fase 2B).
- [x] (2026-11-23, working tree) `/sync` tidak lagi menambah `branchName` kiriman modul ke `validBranchNames` user yang sudah ada (keputusan user: opsi pertama). Sebelumnya setiap nama cabang dari modul menjadi password tambahan untuk akun `BRANCH_DEFAULT`, mis. "HEAD OFFICE" dari tambah pengguna CarbonTrack.
- [ ] **Data produksi:** entri "HEAD OFFICE" yang mungkin sudah tertambah lewat `/sync` lama belum dibersihkan. Jangan hapus massal: `seed-users.ts:117` sengaja menambah HEAD OFFICE untuk sebagian user. Audit dulu (query baca saja di bawah), lalu user memutuskan per akun.
  ```sql
  SELECT u.email, b."name" AS "branchName", u."validBranchNames", u."passwordState"
  FROM "User" u
  JOIN "Branch" b ON b."id" = u."branchId"
  WHERE u."passwordState" = 'BRANCH_DEFAULT'
    -- login membandingkan upper(trim(...)), jadi variasi huruf/spasi ikut dicek
    AND EXISTS (
      SELECT 1 FROM unnest(u."validBranchNames") AS v(name)
      WHERE upper(trim(v.name)) = 'HEAD OFFICE'
    )
    AND upper(trim(b."name")) <> 'HEAD OFFICE'
    AND EXISTS (
      SELECT 1 FROM "UserModuleAccess" a
      WHERE a."userId" = u."id" AND a."moduleId" = 'CARBONTRACK'
    );
  ```
- [ ] `/sync` belum memvalidasi `role` terhadap katalog `ModuleRole`. Ditambahkan setelah CarbonTrack versi baru (yang tidak lagi mengirim `USER`) dideploy.
- [x] (2026-11-20) Dependensi npm `cn` dihapus. Ternyata dipakai keliru oleh `ui/pagination.tsx` hasil CLI shadcn; import diganti ke `@/lib/utils`.

## Lingkungan dev

- Mode tiruan web: `VITE_SPARTA_DEV_MOCK=true` (hanya saat `pnpm dev`), role lewat `VITE_SPARTA_DEV_ROLE`. API lokal tidak bisa menjangkau DB portal.
- Testing lokal dengan Laragon: database `sparta_local` di PostgreSQL Laragon (port 5432, user `postgres`). Konfigurasi di `apps/api/.env.development` dan `apps/web/.env.development.local` (keduanya gitignored, `.env.development.local` mematikan mode tiruan). Kredensial Google diisi nilai palsu, jadi OTP lupa/ganti password tidak bisa dikirim. Akun uji: `admin@sparta.local`, `masteradmin@sparta.local` (password `SpartaLokal2026!`).
- 2026-11-20: `sparta_local` diisi salinan DB portal produksi (`sparta` di 103.127.99.241), dibaca dengan koneksi read-only: 1.074 user, 94 cabang, 1.930 akses. `passwordHash`, sesi, OTP dan audit tidak disalin. Temuan dari data asli: 1.054 user belum punya NIK, 66 dari 94 kode cabang tidak baku, dan CarbonTrack baru 3 user di portal (DB `grk` punya 7 akun, sebagian tanpa email).
