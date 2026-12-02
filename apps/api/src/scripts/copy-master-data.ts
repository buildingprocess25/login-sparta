/**
 * Salin Area, pasangan cabang-area, dan master Toko dari DB portal lain
 * (mis. sparta_local yang sudah dirapikan) ke DATABASE_URL, dipetakan lewat
 * kode. Dipakai sekali untuk mengisi produksi (checklist deploy 3.5); setelah
 * itu toko diperbarui oleh sync Google Sheet.
 *
 * Hanya menambah: area dengan kode yang sudah ada tidak diubah, cabang yang
 * sudah punya area tidak dipindah, dan kode toko yang sudah ada dilewati.
 * Cabang dicocokkan lewat kode, jadi kedua DB harus sudah dikonversi ke kode
 * Alfamart (convert-branch-codes.ts).
 *
 * Opsi:
 *   --apply          tulis perubahan (bawaan: dry-run, hanya laporan)
 *   --allow-remote   izinkan DATABASE_URL selain localhost (izin user)
 *
 * Sumber: env SPARTA_COPY_SOURCE_DATABASE_URL.
 * Jalankan: pnpm --filter @sparta/api exec tsx src/scripts/copy-master-data.ts
 */
// env WAJIB di-import sebelum @prisma/client (lihat convert-branch-codes.ts).
import { loadEnv } from "../config/env"
import { PrismaClient } from "@prisma/client"

const args = new Set(process.argv.slice(2))
const apply = args.has("--apply")
const CHUNK = 1000

const env = loadEnv()
const sourceUrl = process.env.SPARTA_COPY_SOURCE_DATABASE_URL
if (!sourceUrl) {
  console.error("Isi SPARTA_COPY_SOURCE_DATABASE_URL dengan DB sumber.")
  process.exit(1)
}
if (sourceUrl === env.DATABASE_URL) {
  console.error("DB sumber dan tujuan sama.")
  process.exit(1)
}
const isLocal = /@(127\.0\.0\.1|localhost)(:\d+)?\//.test(env.DATABASE_URL)
if (!isLocal && !args.has("--allow-remote")) {
  console.error(
    "DATABASE_URL bukan database lokal. Tambahkan --allow-remote hanya bila user sudah mengizinkan."
  )
  process.exit(1)
}

const source = new PrismaClient({ datasourceUrl: sourceUrl })
const target = new PrismaClient({ datasourceUrl: env.DATABASE_URL })

async function main() {
  console.log(
    `${apply ? "APPLY" : "DRY-RUN"} | tujuan ${isLocal ? "lokal" : "REMOTE"}`
  )

  const [sourceAreas, sourceBranches, sourceStores] = await Promise.all([
    source.area.findMany({
      select: { code: true, name: true, isActive: true },
    }),
    source.branch.findMany({
      where: { areaId: { not: null } },
      select: { code: true, area: { select: { code: true } } },
    }),
    source.store.findMany({
      include: { branch: { select: { code: true } } },
      orderBy: { code: "asc" },
    }),
  ])

  const result = await target
    .$transaction(
      async (tx) => {
        // Area: tambah yang belum ada.
        const existingAreas = new Set(
          (await tx.area.findMany({ select: { code: true } })).map(
            (a) => a.code
          )
        )
        const newAreas = sourceAreas.filter((a) => !existingAreas.has(a.code))
        if (newAreas.length) await tx.area.createMany({ data: newAreas })
        const areaIdByCode = new Map(
          (await tx.area.findMany({ select: { id: true, code: true } })).map(
            (a) => [a.code, a.id]
          )
        )

        // Cabang: pasangkan area hanya bila cabang tujuan belum punya area.
        const branches = await tx.branch.findMany({
          select: { id: true, code: true, areaId: true },
        })
        const branchByCode = new Map(branches.map((b) => [b.code, b]))
        let branchesLinked = 0
        const branchesMissing: string[] = []
        for (const item of sourceBranches) {
          const branch = branchByCode.get(item.code)
          if (!branch) {
            branchesMissing.push(item.code)
            continue
          }
          if (branch.areaId) continue
          await tx.branch.update({
            where: { id: branch.id },
            data: { areaId: areaIdByCode.get(item.area!.code) },
          })
          branchesLinked++
        }

        // Toko: tambah kode yang belum ada; cabang lewat kode.
        const existingStores = new Set(
          (await tx.store.findMany({ select: { code: true } })).map(
            (s) => s.code
          )
        )
        const unknownBranch = new Map<string, number>()
        const rows = []
        let skippedExisting = 0
        for (const store of sourceStores) {
          if (existingStores.has(store.code)) {
            skippedExisting++
            continue
          }
          const branch = branchByCode.get(store.branch.code)
          if (!branch) {
            unknownBranch.set(
              store.branch.code,
              (unknownBranch.get(store.branch.code) ?? 0) + 1
            )
            continue
          }
          rows.push({
            code: store.code,
            name: store.name,
            branchId: branch.id,
            subArea: store.subArea,
            brand: store.brand,
            ownershipType: store.ownershipType,
            latitude: store.latitude,
            longitude: store.longitude,
            isActive: store.isActive,
            source: store.source,
          })
        }
        for (let offset = 0; offset < rows.length; offset += CHUNK) {
          await tx.store.createMany({
            data: rows.slice(offset, offset + CHUNK),
            skipDuplicates: true,
          })
        }

        await tx.auditEvent.create({
          data: {
            action: "MASTER_DATA_COPIED",
            entityType: "Store",
            metadata: {
              areasAdded: newAreas.map((a) => a.code),
              branchesLinked,
              storesAdded: rows.length,
              storesSkippedExisting: skippedExisting,
              unknownBranch: Object.fromEntries(unknownBranch),
            },
          },
        })

        const outcome = {
          areasAdded: newAreas.map((a) => a.code),
          branchesLinked,
          branchesMissing,
          storesAdded: rows.length,
          storesActive: rows.filter((r) => r.isActive).length,
          storesSkippedExisting: skippedExisting,
          unknownBranch,
        }
        // Dry-run: semua dihitung di dalam transaksi lalu dibatalkan.
        if (!apply) throw { dryRun: outcome }
        return outcome
      },
      { timeout: 300_000 }
    )
    .catch((error: unknown) => {
      if (error && typeof error === "object" && "dryRun" in error) {
        return (error as { dryRun: never }).dryRun
      }
      throw error
    })

  console.log(
    `Area baru (${result.areasAdded.length}): ${result.areasAdded.join(", ") || "-"}`
  )
  console.log(`Cabang dipasangkan ke area: ${result.branchesLinked}`)
  if (result.branchesMissing.length) {
    console.log(
      `Cabang ber-area di sumber tapi tidak ada di tujuan: ${result.branchesMissing.join(", ")}`
    )
  }
  console.log(
    `Toko ditambahkan: ${result.storesAdded} (aktif ${result.storesActive})`
  )
  console.log(
    `Toko sudah ada di tujuan (dilewati): ${result.storesSkippedExisting}`
  )
  if (result.unknownBranch.size) {
    console.log(
      `Toko dilewati karena kode cabang tidak ada di tujuan: ${[...result.unknownBranch].map(([code, n]) => `${code} (${n})`).join(", ")}`
    )
  }
  console.log(
    apply ? "\nPerubahan DISIMPAN." : "\nDry-run: tidak ada yang disimpan."
  )
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => Promise.all([source.$disconnect(), target.$disconnect()]))
