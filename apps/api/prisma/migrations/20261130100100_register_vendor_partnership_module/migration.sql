-- Daftarkan AppModule SPARTA Vendor Partnership (aplikasi di repo sparta-vp).
-- ID publik: "vendor-partnership". Aman dijalankan ulang.
INSERT INTO "AppModule" ("id", "name", "shortName", "description", "callbackUrl", "colorHex", "isActive", "sortOrder", "createdAt", "updatedAt")
VALUES (
  'VENDOR_PARTNERSHIP',
  'SPARTA Vendor Partnership',
  'Vendor Partnership',
  'Jadwal cleaning signage toko, PJU, SPK, dan pelaksanaan pekerjaan vendor rekanan.',
  'https://vp.sparta-alfamart.web.id/auth/sso/callback',
  '#0e6fc6',
  true,
  6,
  NOW(),
  NOW()
)
ON CONFLICT ("id") DO UPDATE SET
  "name" = EXCLUDED."name",
  "shortName" = EXCLUDED."shortName",
  "description" = EXCLUDED."description",
  "callbackUrl" = EXCLUDED."callbackUrl",
  "colorHex" = EXCLUDED."colorHex",
  "isActive" = true,
  "sortOrder" = 6,
  "updatedAt" = NOW();

-- Toko Alfamart ikut dikirim ke Vendor Partnership lewat
-- GET /v1/master/stores?moduleId=vendor-partnership. Brand lain tidak diubah.
UPDATE "StoreBrand"
SET "moduleIds" = array_append("moduleIds", 'VENDOR_PARTNERSHIP'::"SpartaModuleId"),
    "updatedAt" = CURRENT_TIMESTAMP
WHERE "code" = 'ALFAMART'
  AND NOT ('VENDOR_PARTNERSHIP'::"SpartaModuleId" = ANY("moduleIds"));
