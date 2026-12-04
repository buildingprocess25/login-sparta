-- Ganti nama tampilan SPARTA Suara Cabang menjadi SPARTA Suara Kita.
-- ID publik ("suara-cabang") dan enum SUARA_CABANG tidak berubah (kontrak SSO).
UPDATE "AppModule"
SET "name" = 'SPARTA Suara Kita',
    "shortName" = 'Suara Kita',
    "updatedAt" = NOW()
WHERE "id" = 'SUARA_CABANG';
