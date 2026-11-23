-- Isi AppModule.provisioningUrl untuk MAINTENANCE.
--
-- JANGAN jalankan sebelum:
--   1. Endpoint POST /api/sparta/provisioning di Maintenance sudah ada dan live.
--   2. SPARTA_PROVISIONING_SECRET_MAINTENANCE di portal sama dengan
--      SPARTA_PROVISIONING_SECRET di Maintenance.
--   3. Keputusan mengaktifkan provisioning Maintenance sudah disetujui pemilik
--      modul (Maintenance belum ada di Tahap 2 checklist).
--   4. Target database sudah dicek (produksi atau lokal).
--
-- Cara pakai: jalankan blok ini di psql / client DB. Baris terakhir masih
-- ROLLBACK; cek hasil SELECT pertama dan kedua, lalu ganti ROLLBACK jadi COMMIT.

BEGIN;

-- Sebelum: harus NULL (kalau sudah terisi, berhenti dan periksa dulu).
SELECT "id", "provisioningUrl" FROM "AppModule" WHERE "id" = 'MAINTENANCE';

-- Harus mengubah tepat 1 baris.
UPDATE "AppModule"
SET "provisioningUrl" = 'https://maintenance.sparta-alfamart.web.id/api/sparta/provisioning'
WHERE "id" = 'MAINTENANCE' AND "provisioningUrl" IS NULL;

-- Sesudah: harus menampilkan URL di atas.
SELECT "id", "provisioningUrl" FROM "AppModule" WHERE "id" = 'MAINTENANCE';

ROLLBACK; -- ganti jadi COMMIT setelah hasil di atas sesuai

-- Untuk menghentikan pengiriman kemudian (event baru dicatat SKIPPED lagi):
-- UPDATE "AppModule" SET "provisioningUrl" = NULL WHERE "id" = 'MAINTENANCE';
