-- Isi AppModule.provisioningUrl untuk SIAGA.
--
-- JANGAN jalankan sebelum:
--   1. Endpoint POST /internal/sparta/provision di SIAGA sudah ada dan live
--      (migrasi SIAGA 018 dan 020 sudah diterapkan di database siaga).
--   2. SPARTA_PROVISIONING_SECRET_SIAGA di portal sama dengan
--      SPARTA_PROVISIONING_SECRET di SIAGA (minimal 32 karakter).
--   3. Migrasi 20261202100000_siaga_module_roles sudah dijalankan.
--   4. Target database sudah dicek (produksi atau lokal).
--
-- Cara pakai sama dengan provisioning-building.sql. Baris ROLLBACK di bawah
-- membuat perubahan dibatalkan dulu, supaya Anda bisa memeriksa hasil SELECT.
-- Setelah hasilnya sesuai, ganti ROLLBACK jadi COMMIT lalu jalankan lagi.

BEGIN;

-- Sebelum: harus NULL (kalau sudah terisi, berhenti dan periksa dulu).
SELECT "id", "provisioningUrl" FROM "AppModule" WHERE "id" = 'SIAGA';

-- Harus mengubah tepat 1 baris.
UPDATE "AppModule"
SET "provisioningUrl" = 'https://siaga.sparta-alfamart.web.id/internal/sparta/provision'
WHERE "id" = 'SIAGA' AND "provisioningUrl" IS NULL;

-- Sesudah: harus menampilkan URL di atas.
SELECT "id", "provisioningUrl" FROM "AppModule" WHERE "id" = 'SIAGA';

ROLLBACK; -- ganti jadi COMMIT setelah hasil di atas sesuai

-- Untuk menghentikan pengiriman kemudian (event baru dicatat SKIPPED lagi):
-- UPDATE "AppModule" SET "provisioningUrl" = NULL WHERE "id" = 'SIAGA';
