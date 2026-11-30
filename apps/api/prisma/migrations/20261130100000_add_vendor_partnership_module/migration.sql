-- AlterEnum
-- Sengaja dipisah dari migrasi yang memakai nilai baru: PostgreSQL tidak
-- mengizinkan nilai enum baru dipakai di transaksi yang sama dengan ADD VALUE.
ALTER TYPE "SpartaModuleId" ADD VALUE IF NOT EXISTS 'VENDOR_PARTNERSHIP';
