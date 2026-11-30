# SPARTA Building SSO & Master Data Checklist

Checklist integrasi SSO, Provisioning, dan Master Data untuk **SPARTA Building** (`sparta-be` / `sparta-fe`) dengan **SPARTA Login Portal** (`login-sparta`).

> Status per 2026-11-30: implementasi kode **Tahap 1 s/d 4** telah selesai dan teruji di branch `development`. Item bertanda `[ ]` adalah langkah operasional saat cutover/deploy ke produksi.
> Dokumentasi teknis lengkap Building tersedia di `sparta-be/docs/sparta-login-integration.md`.

---

## 1. Skema & Linking Identitas Portal (`user_cabang`)

- [x] Tambah kolom `sparta_user_id` (`TEXT`, nullable) dan `employee_id` (`TEXT`, nullable) ke `user_cabang` beserta partial index (`idx_user_cabang_sparta_user_id`, `idx_user_cabang_employee_id`)
- [x] Kolom dibuat non-unique agar kompatibel dengan pola multi-role / multi-cabang di Building
- [x] `User.employeeId` di Portal tetap opsional sehingga akun kontraktor dan karyawan berjalan di satu portal
- [ ] Jalankan migrasi/sinkronisasi awal data user Building produksi ke Portal sebelum cutover SSO

## 2. Normalisasi Cabang & Master Data (Tahap 3 & 4)

- [x] Sinkronisasi malam otomatis (01:00 WIB) & manual dari `/v1/master/areas`, `/v1/master/branches`, dan `/v1/master/stores?moduleId=building`
- [x] Tambah `branch_code` pada tabel operasional (`user_cabang`, `toko`, `projek_planning`, `dc_project`, `dc_archive_project`, `spk_backdate_branch_policy`) dan `covered_branch_code` pada `user_branch_coverage`
- [x] Pemetaan alias cabang otomatis (`code` → `name` → `aliases`) dan pencatatan cabang yang belum terpetakan untuk ditindaklanjuti ke admin Portal
- [x] Dokumentasikan aturan pembatasan cakupan lokal `user_branch_coverage` (pembagian wilayah kerja di dalam induk `KZ01` Cikokol / `JZ01` Cileungsi 2) sesuai `module-sso-contract.md`
- [x] Migrasi sumber toko Maintenance ke `sparta_master_store` (dengan toggle fallback `STORE_MASTER_SOURCE`) serta dukungan validasi & pengayaan `toko` (`VALIDATE_STORE_CODE_AGAINST_MASTER`)
- [ ] Jalankan **Sync Cabang** dan **Sync Toko** di produksi, lalu periksa `/api/master-data/sync-status` bila ada cabang lama yang perlu didaftarkan alias-nya di Portal

## 3. SSO v2 Callback, Resolve & S2S Sync (Tahap 1)

- [x] Implementasi `GET /api/auth/sso/callback` dan `POST /api/auth/sso/resolve` mendukung payload kontrak v2 (`spartaUserId`, `employeeId`, `email`, `branchCode`, `access`) dengan fallback v1
- [x] Pencocokan berurutan `spartaUserId` → `employeeId` → `email` dengan auto-linking & guard konflik email
- [x] Tolak user yang tidak memiliki akses `"building"` (`sso_no_access`) atau berstatus nonaktif (`user_inactive`)
- [x] Simpan `spartaUserId` dari `POST /v1/admin/users/sync` dan panggil `/v1/admin/users/sync-delete` hanya saat baris terakhir user dihapus
- [x] Pemetaan kode error SSO di FE (`sparta-fe/app/auth/page.tsx`) dan penyimpanan identitas portal di sesi

## 4. Provisioning Terpusat & Katalog Role (Tahap 2)

- [x] Daftarkan 24 jabatan Building di katalog `ModuleRole` Portal (`20261130100000_building_module_roles` & `seed.ts`)
- [x] Implementasi receiver `POST /api/sparta/provisioning` dengan verifikasi HMAC-SHA256 + timestamp ≤ 5 menit dari raw body (`SPARTA_PROVISIONING_SECRET`)
- [x] Tambah `is_active` & `last_provisioned_at` di `user_cabang`, sinkronisasi email sesi aktif, dan pemutusan sesi instan (`auth_session`) saat `access.revoked` / `user.deactivated`
- [x] Kunci pengeditan field identitas yang dikelola Portal di UI Manajemen User FE (`email_sat`, `nama_lengkap`, `employee_id`) untuk user ber-`sparta_user_id`
- [ ] Jalankan migrasi `20261130100000_building_module_roles` di database Portal produksi
- [ ] Set `SPARTA_PROVISIONING_SECRET_BUILDING` (Portal) sama dengan `SPARTA_PROVISIONING_SECRET` (Building), lalu aktifkan URL lewat `apps/api/prisma/ops/provisioning-building.sql` atau `set-provisioning-url.ts --module=BUILDING`

## 5. Maintain Building Authorization & Historical Data

- [x] Otorisasi Building (24 jabatan, approval flow, dan `user_branch_coverage`) tetap dikelola di Building
- [x] Akun yang dinonaktifkan lewat provisioning hanya diubah `is_active = false` agar referensi historis proyek tetap utuh
- [ ] Verifikasi ulang di lingkungan staging/produksi bahwa laporan historis & audit log tetap me-resolve nama user dengan benar

## 6. Pengujian Otomatis & Uji Produksi

- [x] Test unit & integrasi SSO (`npm run test:sso` — 13/13 lulus)
- [x] Test unit & integrasi Provisioning (`npm run test:provisioning` — 7/7 lulus)
- [x] Test unit & integrasi Master Branch & Area (`npm run test:master-branch` — 4/4 lulus)
- [x] Test unit & integrasi Master Store (`npm run test:master-store` — 5/5 lulus)
- [x] Typecheck FE (`sparta-fe`) dan API tests Portal (`login-sparta`: 12 file / 108 test lulus)
- [ ] Uji end-to-end pasca-deploy produksi (login SSO user baru & existing, provisioning update/deactivate memutus sesi, logout Building terpisah dari Portal)

## 7. Cutover & Rollback Plan

- [ ] Backup database Portal & Building sebelum migrasi produksi
- [ ] Setelah SSO produksi terverifikasi stabil, arahkan halaman login Building langsung ke SPARTA Login Portal sesuai jadwal cutover
- [ ] Rollback cepat bila diperlukan: kosongkan `AppModule.provisioningUrl` (`BUILDING`), set `STORE_MASTER_SOURCE=maintenance`, dan `VALIDATE_STORE_CODE_AGAINST_MASTER=false`
