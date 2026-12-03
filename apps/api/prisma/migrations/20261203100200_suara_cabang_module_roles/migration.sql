-- Katalog role Suara Cabang. UI portal memakai role sortOrder terkecil sebagai
-- bawaan (CABANG). HO_ADMIN satu-satunya admin modul, ditaruh terakhir supaya
-- tidak terpilih tanpa sengaja. Modul memetakan access.role persis ke empat
-- kode ini dan membalas 422 untuk kode lain.
INSERT INTO "ModuleRole" ("id", "moduleId", "code", "label", "sortOrder", "isModuleAdmin", "updatedAt")
SELECT v.id, v.module::"SpartaModuleId", v.code, v.label, v.sort, v.is_admin, CURRENT_TIMESTAMP
FROM (VALUES
  ('mr_suara_cabang_cabang', 'SUARA_CABANG', 'CABANG', 'Cabang', 1, false),
  ('mr_suara_cabang_sm', 'SUARA_CABANG', 'SM', 'Store Manager', 2, false),
  ('mr_suara_cabang_gm', 'SUARA_CABANG', 'GM', 'General Manager', 3, false),
  ('mr_suara_cabang_ho_admin', 'SUARA_CABANG', 'HO_ADMIN', 'Admin Head Office', 4, true)
) AS v(id, module, code, label, sort, is_admin)
WHERE EXISTS (SELECT 1 FROM "AppModule" m WHERE m."id" = v.module::"SpartaModuleId")
ON CONFLICT ("moduleId", "code") DO NOTHING;
