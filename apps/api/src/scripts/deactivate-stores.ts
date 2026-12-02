/**
 * Nonaktifkan toko uji dan toko berkode tidak sah (keputusan user 2026-12-02,
 * temuan perbandingan CarbonTrack). Toko tidak dihapus: modul menerimanya
 * sebagai isActive:false pada sync bertahap. Kode toko tidak bisa diubah,
 * jadi toko sungguhan berkode tidak sah masuk lagi lewat Sheet dengan kode
 * resminya. Tidak satu pun kode di bawah ada di Google Sheet toko, sehingga
 * sync Sheet tidak mengaktifkannya kembali.
 *
 * Opsi:
 *   --apply          tulis perubahan (bawaan: dry-run, hanya laporan)
 *   --allow-remote   izinkan DATABASE_URL selain localhost (izin user)
 *
 * Jalankan: pnpm --filter @sparta/api exec tsx src/scripts/deactivate-stores.ts
 */
// env WAJIB di-import sebelum @prisma/client (lihat convert-branch-codes.ts).
import { loadEnv } from "../config/env"
import { PrismaClient } from "@prisma/client"

const STORES: Record<string, string> = {
  // Toko uji di cabang HEAD (dibuat saat uji coba Building dan Energy).
  ...Object.fromEntries(
    [
      "54ST",
      "5PKT",
      "A111",
      "A12",
      "A12A",
      "AB12",
      "AT12",
      "H3L0",
      "J34L",
      "KZ01TEST",
      "KZ22",
      "N13L",
      "QWQW",
      "RAB2",
      "RAB3",
      "RAB6",
      "RAB8",
      "RAB9",
      "RABT",
      "RU5H",
      "T43A",
      "TOC829",
      "TOL829",
      "TRIAL12",
      "TSAT",
      "W3LL",
      "X123",
      "Z001",
      "Z010",
      "Z123",
      "Z870",
    ].map((code) => [code, "Toko uji"])
  ),
  // Toko sungguhan dengan kode tidak sah.
  "-": "Kode toko kosong (KARTA MULYA, Building)",
  "BELUM DIISI": "Kode toko belum diisi (DUKUH MAJA, Building)",
  P26: "Kode bukan kode toko Alfamart (TANAH ABANG, Building)",
  "46023": "Kode angka (PATROL 2 BARU, Maintenance)",
  "46235": "Kode angka (PRAMUKA, Maintenance)",
}

const args = new Set(process.argv.slice(2))
const apply = args.has("--apply")

const env = loadEnv()
const isLocal = /@(127\.0\.0\.1|localhost)(:\d+)?\//.test(env.DATABASE_URL)
if (!isLocal && !args.has("--allow-remote")) {
  console.error(
    "DATABASE_URL bukan database lokal. Tambahkan --allow-remote hanya bila user sudah mengizinkan."
  )
  process.exit(1)
}

const prisma = new PrismaClient({ datasourceUrl: env.DATABASE_URL })

async function main() {
  console.log(
    `${apply ? "APPLY" : "DRY-RUN"} | DB ${isLocal ? "lokal" : "REMOTE"}`
  )
  const found = await prisma.store.findMany({
    where: { code: { in: Object.keys(STORES) } },
    select: { code: true, name: true, isActive: true },
  })
  const missing = Object.keys(STORES).filter(
    (code) => !found.some((store) => store.code === code)
  )
  const targets = found.filter((store) => store.isActive)
  console.log(
    `Akan dinonaktifkan: ${targets.length}; sudah nonaktif: ${found.length - targets.length}; tidak ditemukan: ${missing.join(", ") || "-"}`
  )
  for (const store of targets) {
    console.log(`  "${store.code}" ${store.name}: ${STORES[store.code]}`)
  }
  if (!apply) {
    console.log("\nDry-run: tidak ada yang disimpan.")
    return
  }

  await prisma.$transaction([
    prisma.store.updateMany({
      where: { code: { in: targets.map((store) => store.code) } },
      data: { isActive: false },
    }),
    prisma.auditEvent.createMany({
      data: targets.map((store) => ({
        action: "STORE_UPDATED",
        entityType: "Store",
        entityId: store.code,
        metadata: { isActive: false, reason: STORES[store.code] },
      })),
    }),
  ])
  console.log("\nPerubahan DISIMPAN.")
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
