-- Isi AppModule.provisioningUrl untuk BUILDING.
--
-- JANGAN jalankan sebelum:
--   1. Endpoint POST /api/sparta/provisioning di Building sudah ada dan live.
--   2. SPARTA_PROVISIONING_SECRET_BUILDING di portal sama dengan
--      SPARTA_PROVISIONING_SECRET di sparta-be.
--   3. Target database sudah dicek (produksi atau lokal).
--
-- Cara pakai: lihat README di folder ini. Baris ROLLBACK di bawah membuat
-- perubahan dibatalkan dulu, supaya Anda bisa memeriksa hasil SELECT.
-- Setelah hasilnya sesuai, ganti ROLLBACK jadi COMMIT lalu jalankan lagi.

BEGIN;

-- Sebelum: harus NULL (kalau sudah terisi, berhenti dan periksa dulu).
SELECT "id", "provisioningUrl" FROM "AppModule" WHERE "id" = 'BUILDING';

-- Harus mengubah tepat 1 baris.
UPDATE "AppModule"
SET "provisioningUrl" = 'https://api-building.sparta-alfamart.web.id/api/sparta/provisioning'
WHERE "id" = 'BUILDING' AND "provisioningUrl" IS NULL;

-- Sesudah: harus menampilkan URL di atas.
SELECT "id", "provisioningUrl" FROM "AppModule" WHERE "id" = 'BUILDING';

ROLLBACK; -- ganti jadi COMMIT setelah hasil di atas sesuai

-- Untuk menghentikan pengiriman kemudian (event baru dicatat SKIPPED lagi):
-- UPDATE "AppModule" SET "provisioningUrl" = NULL WHERE "id" = 'BUILDING';
