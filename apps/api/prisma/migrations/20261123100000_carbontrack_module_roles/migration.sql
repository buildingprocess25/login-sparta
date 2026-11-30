-- Katalog role CarbonTrack yang sebenarnya (keputusan user 2026-11-23).
-- CarbonTrack ikut pola Energy: access.granted membuat atau mengaktifkan akun
-- dengan role dari access.role, jadi portal perlu tahu role aslinya.
-- UI memakai role sortOrder terkecil sebagai bawaan: ADMIN dulu, SUPER_ADMIN
-- terakhir supaya tidak pernah terpilih tanpa sengaja.
INSERT INTO "ModuleRole" ("id", "moduleId", "code", "label", "sortOrder", "isModuleAdmin", "updatedAt")
SELECT v.id, v.module::"SpartaModuleId", v.code, v.label, v.sort, v.is_admin, CURRENT_TIMESTAMP
FROM (VALUES
  ('mr_carbontrack_admin', 'CARBONTRACK', 'ADMIN', 'Admin Biasa', 1, false),
  ('mr_carbontrack_manager', 'CARBONTRACK', 'MANAGER', 'Manager', 2, false),
  ('mr_carbontrack_manager_cabang', 'CARBONTRACK', 'MANAGER_CABANG', 'Manager Cabang', 3, false),
  ('mr_carbontrack_super_admin', 'CARBONTRACK', 'SUPER_ADMIN', 'Admin Super', 4, true)
) AS v(id, module, code, label, sort, is_admin)
WHERE EXISTS (SELECT 1 FROM "AppModule" m WHERE m."id" = v.module::"SpartaModuleId")
ON CONFLICT ("moduleId", "code") DO NOTHING;

-- USER bukan role CarbonTrack. Dinonaktifkan (tidak dihapus) supaya admin
-- portal tidak bisa memilihnya lagi.
UPDATE "ModuleRole" SET "isActive" = false, "updatedAt" = CURRENT_TIMESTAMP
WHERE "moduleId" = 'CARBONTRACK' AND "code" = 'USER';

-- Akses lama ber-role USER dibaca CarbonTrack sebagai ADMIN selama transisi.
-- Lewat SQL sengaja tanpa event provisioning; akun yang seharusnya
-- SUPER_ADMIN diperbarui CarbonTrack lewat /sync.
UPDATE "UserModuleAccess" SET "role" = 'ADMIN'
WHERE "moduleId" = 'CARBONTRACK' AND "role" = 'USER';
