# Rilis ulang modul Vendor Partnership ke portal produksi

Disusun 30 Nov 2026 setelah insiden rilis pertama. Panduan rilis sisi VP (env VP, penautan akun, verifikasi) ada di repo
`sparta-vp`, `docs/DEPLOY.md` bagian 11.

## Apa yang terjadi

1. Migrasi `20261130100000`–`20261130100200` dijalankan saat API portal yang berjalan masih versi lama. API lama gagal
   membaca nilai enum baru `VENDOR_PARTNERSHIP` di tabel `AppModule`, sehingga daftar modul tidak bisa dimuat.
2. Dokploy (Login-backend, provider Docker/GHCR) macet menarik image API baru di layer `node_modules` (±148 MB). Jaringan
   VPS ke CDN GHCR putus-putus, padahal jalur ke GitHub dan Cloudflare lewat IPv4 cepat. VPS tidak memakai IPv6.
3. Kill Build menghentikan container lama, padahal container baru belum bisa jalan. API mati (502).
4. Pemulihan:
   - menjalankan image lama yang masih ada di VPS (`login-sparta-api:darurat`) dengan
     `docker service update --force --no-resolve-image`;
   - menghapus baris VP dari `ModuleRole`, `StoreBrand.moduleIds`, dan `AppModule`.

**Kondisi database sekarang:**

- Nilai enum `VENDOR_PARTNERSHIP` tetap ada.
- Ketiga migrasi tercatat selesai di `_prisma_migrations`.
- Baris VP sudah tidak ada.

Akibatnya, `prisma migrate deploy` tidak akan memasukkannya lagi. Baris VP dipulihkan dengan SQL di langkah 5.

## Yang berubah supaya tidak terulang

- `apps/api/Dockerfile`:
  - manifest dan lockfile disalin dan dipasang lebih dulu, baru source. Layer `node_modules` hanya berubah bila
    dependensi berubah, sehingga deploy kode biasa cukup menarik layer source yang kecil;
  - hanya dependensi API dan `@sparta/shared` yang dipasang (`--filter "@sparta/api..."`), dependensi web tidak ikut.
- `.dockerignore`: `node_modules`, `.git`, dan file `.env*` tidak ikut ke konteks build. Ini mencegah kredensial dari
  `.env.development` atau `.env.e2e` ikut masuk ke image bila image dibangun dari laptop.
- Workflow: image API dan web juga diberi tag `sha-<commit>`, sehingga rollback cukup dengan mengganti tag image di
  Dokploy.

Build pertama setelah perubahan ini tetap membuat layer `node_modules` baru, jadi tarikan pertamanya masih besar
(lebih kecil dari sebelumnya karena dependensi web tidak ikut). Deploy berikutnya baru terasa kecil.

## Langkah rilis

1. **Pastikan tidak ada deploy Login-backend yang sedang berjalan atau antre** di Dokploy. Jangan Kill Build saat
   container lama masih melayani.
2. **Push `master`.** Actions membangun image API dan web, lalu memanggil webhook Dokploy. Selama Dokploy menarik image,
   container lama (`darurat`) tetap melayani; tarikan yang lambat tidak mematikan apa pun.
3. **Bantu tarikan dari SSH VPS** bila deploy Dokploy lama di tahap pull. Ulangi bila macet (Ctrl+C lalu jalankan
   lagi); layer yang sudah selesai tidak diunduh ulang:

   ```sh
   docker pull ghcr.io/buildingprocess25/login-sparta-api:latest
   ```

   Setelah tarikan manual selesai, deploy Dokploy yang sedang berjalan ikut selesai. Bila deploy itu sudah gagal, klik
   **Deploy** lagi; image sudah ada di VPS.

4. **Pastikan API versi baru live:**

   ```sh
   curl -s https://api-login.sparta-alfamart.web.id/healthz
   ```

   ```sh
   curl -s -X POST https://api-login.sparta-alfamart.web.id/v1/sso/exchange -H "Content-Type: application/json" -d '{"moduleId":"vendor-partnership","launchToken":"cek-versi-0123456789abcdefghijklmnopqrstuv"}'
   ```

   - API baru membalas `INVALID_SSO_TOKEN`.
   - API lama membalas `INVALID_SSO_PAYLOAD`, karena belum mengenal `vendor-partnership`. Jangan lanjut ke langkah 5
     selama masih `INVALID_SSO_PAYLOAD`.

5. **Pulihkan baris VP.**
   - Cek dulu dari container API (`/app/apps/api`) atau dari laptop di folder `apps/api`:

     ```sh
     npx prisma migrate status
     ```

     Hasilnya harus "Database schema is up to date". `migrate deploy` tidak perlu dijalankan.

   - Lalu jalankan SQL ini sekali di database produksi portal. Isinya sama dengan migrasi `20261130100100` dan
     `20261130100200`, dan aman diulang:

     ```sql
     BEGIN;

     INSERT INTO "AppModule" ("id", "name", "shortName", "description", "callbackUrl", "colorHex", "isActive", "sortOrder", "createdAt", "updatedAt")
     VALUES ('VENDOR_PARTNERSHIP', 'SPARTA Vendor Partnership', 'Vendor Partnership',
             'Jadwal cleaning signage toko, PJU, SPK, dan pelaksanaan pekerjaan vendor rekanan.',
             'https://vp.sparta-alfamart.web.id/auth/sso/callback', '#0e6fc6', true, 6, NOW(), NOW())
     ON CONFLICT ("id") DO UPDATE SET "isActive" = true, "updatedAt" = NOW();

     UPDATE "StoreBrand"
     SET "moduleIds" = array_append("moduleIds", 'VENDOR_PARTNERSHIP'::"SpartaModuleId"), "updatedAt" = CURRENT_TIMESTAMP
     WHERE "code" = 'ALFAMART' AND NOT ('VENDOR_PARTNERSHIP'::"SpartaModuleId" = ANY("moduleIds"));

     INSERT INTO "ModuleRole" ("id", "moduleId", "code", "label", "sortOrder", "isModuleAdmin", "updatedAt")
     VALUES
       ('mr_vendor_partnership_bmc', 'VENDOR_PARTNERSHIP', 'BMC', 'BMC', 1, false, CURRENT_TIMESTAMP),
       ('mr_vendor_partnership_bnm_manager', 'VENDOR_PARTNERSHIP', 'BNM_MANAGER', 'BnM Manager', 2, false, CURRENT_TIMESTAMP),
       ('mr_vendor_partnership_vendor', 'VENDOR_PARTNERSHIP', 'VENDOR', 'Admin Vendor', 3, false, CURRENT_TIMESTAMP),
       ('mr_vendor_partnership_pic', 'VENDOR_PARTNERSHIP', 'PIC', 'PIC Lapangan', 4, false, CURRENT_TIMESTAMP),
       ('mr_vendor_partnership_admin_ho', 'VENDOR_PARTNERSHIP', 'ADMIN_HO', 'Admin HO', 5, true, CURRENT_TIMESTAMP)
     ON CONFLICT ("moduleId", "code") DO NOTHING;

     COMMIT;
     ```

6. **Deploy web portal** bila belum ikut ter-deploy (cara yang sama dengan langkah 3, image
   `login-sparta-web:latest`). Halaman login portal menampilkan logo Vendor Partnership.
7. **Lanjutkan sisi VP:** `sparta-vp` `docs/DEPLOY.md` bagian 11.1 mulai langkah 5 (env API portal, URL provisioning, env
   VP, penautan akun).

## Rollback

API baru bermasalah setelah langkah 5:

1. Hapus dulu semua baris yang memakai nilai `VENDOR_PARTNERSHIP` (API lama gagal membaca nilai itu di tabel mana pun).
   Akses VP yang sudah diberikan ke user, riwayat launch, dan riwayat provisioning VP ikut terhapus; akses diberikan ulang
   setelah rilis berikutnya:

   ```sql
   BEGIN;
   DELETE FROM "UserModuleAccess" WHERE "moduleId" = 'VENDOR_PARTNERSHIP';
   DELETE FROM "ModuleLaunch" WHERE "moduleId" = 'VENDOR_PARTNERSHIP';
   DELETE FROM "ProvisioningEvent" WHERE "moduleId" = 'VENDOR_PARTNERSHIP';
   DELETE FROM "ModuleRole" WHERE "moduleId" = 'VENDOR_PARTNERSHIP';
   UPDATE "StoreBrand" SET "moduleIds" = array_remove("moduleIds", 'VENDOR_PARTNERSHIP'::"SpartaModuleId");
   DELETE FROM "AppModule" WHERE id = 'VENDOR_PARTNERSHIP';
   COMMIT;
   ```

2. Jalankan image lama dari VPS tanpa menarik apa pun:

   ```sh
   docker service update --force --no-resolve-image --image login-sparta-api:darurat sparta-loginbackend-ujo0sq
   ```

   Setelah workflow memberi tag `sha-<commit>`, rollback berikutnya cukup mengganti image Login-backend di Dokploy ke tag
   commit sebelumnya.
