-- Katalog role Vendor Partnership. UI portal memakai role sortOrder terkecil
-- sebagai bawaan (BMC). ADMIN_HO satu-satunya admin modul, ditaruh terakhir
-- supaya tidak terpilih tanpa sengaja.
-- VP membuat akun dari access.granted hanya untuk BMC, BNM_MANAGER, ADMIN_HO
-- (bila cabangnya dikenal VP). VENDOR dan PIC butuh kode rekanan, jadi tidak
-- dibuat dari portal (VP membalas ignored).
INSERT INTO "ModuleRole" ("id", "moduleId", "code", "label", "sortOrder", "isModuleAdmin", "updatedAt")
SELECT v.id, v.module::"SpartaModuleId", v.code, v.label, v.sort, v.is_admin, CURRENT_TIMESTAMP
FROM (VALUES
  ('mr_vendor_partnership_bmc', 'VENDOR_PARTNERSHIP', 'BMC', 'BMC', 1, false),
  ('mr_vendor_partnership_bnm_manager', 'VENDOR_PARTNERSHIP', 'BNM_MANAGER', 'BnM Manager', 2, false),
  ('mr_vendor_partnership_vendor', 'VENDOR_PARTNERSHIP', 'VENDOR', 'Admin Vendor', 3, false),
  ('mr_vendor_partnership_pic', 'VENDOR_PARTNERSHIP', 'PIC', 'PIC Lapangan', 4, false),
  ('mr_vendor_partnership_admin_ho', 'VENDOR_PARTNERSHIP', 'ADMIN_HO', 'Admin HO', 5, true)
) AS v(id, module, code, label, sort, is_admin)
WHERE EXISTS (SELECT 1 FROM "AppModule" m WHERE m."id" = v.module::"SpartaModuleId")
ON CONFLICT ("moduleId", "code") DO NOTHING;
