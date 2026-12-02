-- Katalog role resmi SPARTA SIAGA (8 role aktif).
-- UI portal memakai role sortOrder terkecil sebagai bawaan: BMS dulu (role
-- cabang terbanyak). ADMIN satu-satunya admin modul, ditaruh terakhir supaya
-- tidak terpilih tanpa sengaja. ADMIN di SIAGA berarti Admin HO, bukan System
-- Administrator SIAGA.
-- SIAGA membuat akun dari access.granted dan menurunkan scope dari role:
-- ADMIN = HO, role lain = BRANCH. Role lain (HO_ADMIN, GM_HO, SM_HO,
-- TIM_TOKO, REKANAN, SYSTEM_ADMIN) ditolak SIAGA dengan 422.
INSERT INTO "ModuleRole" ("id", "moduleId", "code", "label", "sortOrder", "isModuleAdmin", "updatedAt")
SELECT v.id, v.module::"SpartaModuleId", v.code, v.label, v.sort, v.is_admin, CURRENT_TIMESTAMP
FROM (VALUES
  ('mr_siaga_bms', 'SIAGA', 'BMS', 'BMS', 1, false),
  ('mr_siaga_bmc', 'SIAGA', 'BMC', 'BMC', 2, false),
  ('mr_siaga_bes', 'SIAGA', 'BES', 'BES', 3, false),
  ('mr_siaga_bec', 'SIAGA', 'BEC', 'BEC', 4, false),
  ('mr_siaga_bbs', 'SIAGA', 'BBS', 'BBS', 5, false),
  ('mr_siaga_bbc', 'SIAGA', 'BBC', 'BBC', 6, false),
  ('mr_siaga_bm', 'SIAGA', 'BM', 'BnM Manager', 7, false),
  ('mr_siaga_admin', 'SIAGA', 'ADMIN', 'Admin HO', 8, true)
) AS v(id, module, code, label, sort, is_admin)
WHERE EXISTS (SELECT 1 FROM "AppModule" m WHERE m."id" = v.module::"SpartaModuleId")
ON CONFLICT ("moduleId", "code") DO NOTHING;

-- Akses SIAGA lama masih ber-role USER (dibuat sebelum katalog ini ada).
-- Sengaja TIDAK diubah massal seperti CarbonTrack, karena role SIAGA per user
-- berbeda-beda (BMS, BMC, BM, BEC, ADMIN). Selama transisi, SIAGA menerima
-- access.granted ber-role USER untuk akun yang sudah ada dan mempertahankan
-- role lokalnya; akun baru tetap wajib memakai role dari katalog ini. Admin
-- merapikan role lama satu per satu lewat Manajemen User.
