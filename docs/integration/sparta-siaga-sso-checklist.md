# SPARTA SIAGA SSO & Provisioning Checklist

Checklist integrasi SSO dan provisioning user untuk **SPARTA SIAGA** (`sparta-siaga`) dengan **SPARTA Login Portal** (`login-sparta`).

> Status per 2026-12-02: kode SIAGA untuk SSO v2 dan receiver provisioning selesai dan teruji di branch `dev` repo `sparta-siaga`, belum dideploy. Item bertanda `[ ]` adalah langkah operasional saat deploy.
> Integrasi master cabang, toko, dan fasilitas SIAGA belum dikerjakan pada tahap ini.
> Dokumentasi lengkap di repo SIAGA: `docs/05-production/SIAGA_PORTAL_INTEGRATION_MASTER_CONTEXT.md`.

---

## 1. Identitas Portal di SIAGA (`users`)

- [x] `users.external_user_id` menyimpan `spartaUserId`; `users.nik` menyimpan `employeeId`
- [x] Pencocokan berurutan `spartaUserId` → `employeeId` → `email`, dengan penolakan bila identitas cocok ke lebih dari satu akun
- [x] Akun System Administrator darurat lokal SIAGA tidak bisa login lewat SSO dan tidak disentuh provisioning
- [ ] Bandingkan `external_user_id` 563 akun SSO SIAGA dengan ID portal sebelum replay awal

## 2. SSO v2 Callback

- [x] `GET /auth/sso/callback` menukar launch token lewat `POST /v1/sso/exchange` (`moduleId: "siaga"`), menerima payload v1 dan v2
- [x] User tanpa akses `"siaga"` atau berstatus nonaktif ditolak; SSO tidak membuat akun baru
- [x] Sesi SIAGA terpisah dari portal; logout SIAGA kembali ke launcher portal

## 3. Provisioning Terpusat & Katalog Role

- [x] Katalog 8 role SIAGA di `ModuleRole` (`20261202100000_siaga_module_roles` & `seed.ts`), `ADMIN` = Admin HO dengan `isModuleAdmin`
- [x] Receiver `POST /internal/sparta/provision` dengan verifikasi HMAC-SHA256 dari raw body, timestamp ≤ 5 menit, dan checkpoint per user (`sparta_provisioning_state`, `last_provisioned_at`)
- [x] `access.granted` membuat atau mengaktifkan akun; `user.updated` memperbarui identitas dan cabang; `access.revoked` / `user.deactivated` menonaktifkan akun dan memutus sesi (`token_version` + `user_sessions`)
- [x] Transisi role `USER`: akun lama mempertahankan role lokal SIAGA; akun baru wajib role dari katalog
- [x] Menu Manajemen Pengguna SIAGA tidak lagi membuat, mengubah, atau menghapus user operasional
- [ ] Terapkan migrasi SIAGA `018` dan `020` di database `siaga` (uji di database salinan dulu)
- [ ] Deploy SIAGA berisi receiver ke produksi
- [ ] Jalankan migrasi `20261202100000_siaga_module_roles` di database Portal produksi
- [ ] Set `SPARTA_PROVISIONING_SECRET_SIAGA` (Portal) sama dengan `SPARTA_PROVISIONING_SECRET` (SIAGA), lalu isi URL lewat `apps/api/prisma/ops/provisioning-siaga.sql` atau `set-provisioning-url.ts --module=SIAGA`
- [ ] Rapikan role 563 akses SIAGA yang masih `USER` lewat Manajemen User (bisa bertahap)

## 4. Cabang

- [x] Cabang portal dipetakan ke nama cabang SIAGA lewat `code` → `name` → `aliases` dari `/v1/master/branches`; cabang induk yang sama tidak dianggap pindah
- [x] Pindah cabang di portal ikut diterapkan di SIAGA; cabang tanpa satu padanan dibalas `422 LEGACY_BRANCH_MAPPING_REQUIRED`
- [ ] Bereskan alias atau cabang resmi untuk 12 user SIAGA yang cabangnya berbeda dengan portal sebelum replay awal

## 5. Pengujian

- [x] Tes SIAGA terkait portal, dummy, dan read-only: 126/126 lulus (adapter database tiruan dan worker portal lokal)
- [ ] Uji satu user pasca-deploy: buat, ganti role, pindah cabang, cabut akses, dan pastikan sesi lama ditolak
- [ ] Replay awal seluruh user SIAGA sampai status `DELIVERED`; replay pertama memutus sesi akun SSO lama satu kali, jadwalkan di luar jam sibuk

## 6. Rollback

- [ ] Backup database Portal & SIAGA sebelum migrasi produksi
- [ ] Hentikan pengiriman: kosongkan `AppModule.provisioningUrl` (`SIAGA`); event baru dicatat `SKIPPED`
