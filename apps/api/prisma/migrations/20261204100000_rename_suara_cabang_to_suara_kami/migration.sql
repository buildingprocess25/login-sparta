-- Ganti nama tampilan SPARTA Suara Cabang menjadi SPARTA Suara Kami.
-- ID publik ("suara-cabang") dan enum SUARA_CABANG tidak berubah (kontrak SSO).
UPDATE "AppModule"
SET "name" = 'SPARTA Suara Kami',
    "shortName" = 'Suara Kami',
    "updatedAt" = NOW()
WHERE "id" = 'SUARA_CABANG';
