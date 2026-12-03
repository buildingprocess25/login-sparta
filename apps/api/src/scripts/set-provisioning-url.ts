/**
 * Isi AppModule.provisioningUrl untuk satu modul (BUILDING, ENERGY, MAINTENANCE,
 * CARBONTRACK, VENDOR_PARTNERSHIP atau SIAGA).
 *
 * Aman dijalankan ulang: tidak menimpa nilai yang sudah terisi, dan kalau
 * nilainya sudah sama, tidak melakukan apa-apa.
 *
 * Opsi:
 *   --module=BUILDING|ENERGY|MAINTENANCE|CARBONTRACK|VENDOR_PARTNERSHIP|SIAGA  wajib
 *                                (nama enum Prisma, garis bawah, bukan ID publik
 *                                "vendor-partnership")
 *   --apply                      tulis perubahan (bawaan: dry-run, hanya laporan)
 *   --allow-remote               izinkan DATABASE_URL selain localhost (produksi
 *                                hanya dengan izin user)
 *   --secret-on-server           tegaskan SPARTA_PROVISIONING_SECRET_<MODUL> sudah
 *                                diisi di env server portal (Dokploy), bila
 *                                tidak ada di env lokal
 *
 * Jalankan (dari root repo):
 *   pnpm --filter @sparta/api exec tsx src/scripts/set-provisioning-url.ts --module=ENERGY
 *   pnpm --filter @sparta/api exec tsx src/scripts/set-provisioning-url.ts --module=ENERGY --apply --allow-remote
 */
// env WAJIB di-import sebelum @prisma/client (lihat convert-branch-codes.ts).
import { loadEnv } from "../config/env"
import { PrismaClient } from "@prisma/client"

const PROVISIONING_URLS = {
  BUILDING: "https://api-building.sparta-alfamart.web.id/api/sparta/provisioning",
  ENERGY: "https://energy.sparta-alfamart.web.id/api/sparta/provisioning",
  MAINTENANCE:
    "https://maintenance.sparta-alfamart.web.id/api/sparta/provisioning",
  CARBONTRACK: "https://grk.sparta-alfamart.web.id/api/sparta/provisioning",
  VENDOR_PARTNERSHIP:
    "https://vp.sparta-alfamart.web.id/api/sparta/provisioning",
  // SIAGA memakai path receiver sendiri (bukan /api/sparta/provisioning).
  SIAGA: "https://siaga.sparta-alfamart.web.id/internal/sparta/provision",
} as const

type ModuleKey = keyof typeof PROVISIONING_URLS

const args = process.argv.slice(2)
const apply = args.includes("--apply")
const moduleArg = args
  .find((arg) => arg.startsWith("--module="))
  ?.slice("--module=".length)

function fail(message: string): never {
  console.error(message)
  process.exit(1)
}

if (!moduleArg || !(moduleArg in PROVISIONING_URLS)) {
  fail(
    `--module wajib diisi dengan salah satu: ${Object.keys(PROVISIONING_URLS).join(", ")}`
  )
}
const moduleId = moduleArg as ModuleKey
const targetUrl = PROVISIONING_URLS[moduleId]

const env = loadEnv()
const isLocal = /@(127\.0\.0\.1|localhost)(:\d+)?\//.test(env.DATABASE_URL)
if (!isLocal && !args.includes("--allow-remote")) {
  fail(
    "DATABASE_URL bukan database lokal. Tambahkan --allow-remote hanya bila user sudah mengizinkan."
  )
}

// Secret yang dipakai worker ada di env SERVER portal, bukan di env lokal
// tempat script ini jalan. Kalau tidak terlihat di env lokal, operator harus
// menegaskan lewat --secret-on-server bahwa secret sudah diisi di server.
// moduleId di sini nama enum Prisma (VENDOR_PARTNERSHIP), jadi nama env-nya
// SPARTA_PROVISIONING_SECRET_VENDOR_PARTNERSHIP, sama dengan config/env.ts.
const secretKey = `SPARTA_PROVISIONING_SECRET_${moduleId}`
const secret = (env as Record<string, unknown>)[secretKey]
const secretOk = typeof secret === "string" && secret.length >= 32
if (!secretOk && !args.includes("--secret-on-server")) {
  const message = `${secretKey} tidak terlihat di env lokal. Pastikan sudah diisi (minimal 32 karakter) di env server portal, lalu tambahkan --secret-on-server.`
  if (apply) fail(message)
  console.warn(`PERINGATAN: ${message}`)
}

const dbHost = new URL(env.DATABASE_URL).host
const prisma = new PrismaClient({ datasourceUrl: env.DATABASE_URL })

async function main() {
  console.log(`Database host : ${dbHost}`)
  console.log(`Modul         : ${moduleId}`)

  const current = await prisma.appModule.findUnique({
    where: { id: moduleId },
  })
  if (!current) fail(`Baris AppModule '${moduleId}' tidak ditemukan.`)

  console.log(`Sekarang      : ${current.provisioningUrl ?? "(kosong)"}`)
  console.log(`Target        : ${targetUrl}`)

  if (current.provisioningUrl === targetUrl) {
    console.log("Sudah sesuai. Tidak ada perubahan.")
    return
  }
  if (current.provisioningUrl) {
    fail(
      "provisioningUrl sudah terisi nilai lain. Tidak diubah. Periksa dulu sebelum menimpa."
    )
  }
  if (!apply) {
    console.log("Dry-run: belum ada yang ditulis. Tambahkan --apply untuk menulis.")
    return
  }

  const result = await prisma.appModule.updateMany({
    where: { id: moduleId, provisioningUrl: null },
    data: { provisioningUrl: targetUrl },
  })
  if (result.count !== 1) {
    fail(`Diharapkan 1 baris diubah, hasilnya ${result.count}. Periksa database.`)
  }

  const after = await prisma.appModule.findUnique({
    where: { id: moduleId },
  })
  console.log(`Berhasil. Sekarang: ${after?.provisioningUrl}`)
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
