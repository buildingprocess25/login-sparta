-- Daftarkan AppModule SPARTA Suara Cabang (aplikasi di repo sparta-suara).
-- ID publik: "suara-cabang". Aman dijalankan ulang.
INSERT INTO "AppModule" ("id", "name", "shortName", "description", "callbackUrl", "colorHex", "isActive", "sortOrder", "createdAt", "updatedAt")
VALUES (
  'SUARA_CABANG',
  'SPARTA Suara Cabang',
  'Suara Cabang',
  'Kirim masukan, kritik, dan ide dari cabang ke SM/GM, lalu pantau tindak lanjutnya.',
  'https://suara.sparta-alfamart.web.id/api/auth/sso/callback',
  '#2b2d42',
  true,
  7,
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
  "sortOrder" = 7,
  "updatedAt" = NOW();

-- Toko Alfamart ikut dikirim ke Suara Cabang lewat
-- GET /v1/master/stores?moduleId=suara-cabang. Brand lain tidak diubah.
UPDATE "StoreBrand"
SET "moduleIds" = array_append("moduleIds", 'SUARA_CABANG'::"SpartaModuleId"),
    "updatedAt" = CURRENT_TIMESTAMP
WHERE "code" = 'ALFAMART'
  AND NOT ('SUARA_CABANG'::"SpartaModuleId" = ANY("moduleIds"));
