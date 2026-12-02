/**
 * Merapikan cabang aktif tanpa kode Alfamart (keputusan user 2026-12-02):
 *   - DEACTIVATE: cabang kosong (nama gabungan dan data sampah). Hanya
 *     dinonaktifkan bila benar-benar tanpa user dan toko saat skrip jalan.
 *   - MOVES: user dan toko dipindah ke cabang tujuan, lalu cabang asal
 *     dinonaktifkan. Nama cabang asal ditambahkan ke validBranchNames user
 *     agar password bawaan (nama cabang) tetap berlaku.
 * Nama gabungan dan "all" tidak dijadikan alias: artinya user multi-cabang,
 * bukan nama lain sebuah cabang (keputusan 2026-11-20).
 * Wilayah tanpa kode (BANDUNG RAYA, ACEH, dst.) adalah sub-wilayah cabang
 * Alfamart (dicocokkan dengan Maintenance dan nama gabungan modul, keputusan
 * user 2026-12-02): digabung ke induk, namanya jadi alias induk, dan toko yang
 * dipindah mendapat sub-area bernama wilayah itu bila sub-area masih kosong.
 * DEMO, 1GYX PALANGKARAYA dan PY06 BENGKULU tidak disentuh.
 *
 * Opsi:
 *   --apply          tulis perubahan (bawaan: dry-run, hanya laporan)
 *   --allow-remote   izinkan DATABASE_URL selain localhost (izin user)
 *
 * Jalankan: pnpm --filter @sparta/api exec tsx src/scripts/cleanup-branches.ts
 */
// env WAJIB di-import sebelum @prisma/client (lihat convert-branch-codes.ts).
import { loadEnv } from "../config/env"
import { PrismaClient, type Prisma } from "@prisma/client"
import { normalizeBranchAlias as norm } from "../modules/master/branch-alias"

const DEACTIVATE = [
  "ACEH, MEDAN",
  "ALL",
  "BANGKA, BELITUNG, BENGKULU, PALEMBANG",
  "BINTAN, CIKOKOL, BALARAJA, PARUNG, SERANG",
  "CIKOKOL, BALARAJA, PARUNG, SERANG",
  "CILEUNGSI, BEKASI, BOGOR, KARAWANG",
  "CILEUNGSI, BEKASI, KARAWANG",
  "CILEUNGSI, BEKASI, KARAWANG, BOGOR",
  "CILEUNGSI, BOGOR",
  "CILEUNGSI, BOGOR, BEKASI, KARAWANG",
  "CILEUNGSI, BOGOR, KARAWANG, BEKASI",
  "CILEUNGSI, BOGOR, KARAWANG, BEKASI, CILEUNGSI_2, CILEUNGSI2",
  "KOTABUMI, LAMPUNG",
  "MANOKWARI, NTT, SIDOARJO, SIDOARJO BPN_SMD, SORONG",
  "PUSAT",
  "SORONG",
  "SUMBAWA",
  // Kode aslinya berakhiran spasi.
  "WH ",
]

type Move = {
  from: string
  to: string
  /** Wilayah: jadikan nama asal alias induk dan sub-area tokonya. */
  region?: boolean
}

const MOVES: Move[] = [
  // Semua wilayahnya sub-area JZ01 (CILEUNGSI 2).
  { from: "BEKASI, CILEUNGSI_2, CILEUNGSI2, BOGOR, KARAWANG", to: "JZ01" },
  // User Energy berakses semua cabang.
  { from: "all", to: "HEAD" },
  // Sub-wilayah cabang Alfamart. Bukti: user Maintenance (BANDUNG RAYA ->
  // BANDUNG, BELITUNG -> PALEMBANG, NTT -> SIDOARJO) dan nama gabungan modul
  // ("ACEH, MEDAN", "BANGKA, BELITUNG, BENGKULU, PALEMBANG", "KOTABUMI,
  // LAMPUNG", "MANOKWARI, NTT, SIDOARJO, ...").
  { from: "BANDUNG RAYA", to: "BZ01", region: true },
  { from: "ACEH", to: "WZ01", region: true },
  { from: "BANGKA", to: "PZ01", region: true },
  { from: "BELITUNG", to: "PZ01", region: true },
  { from: "KOTABUMI", to: "LZ01", region: true },
  { from: "NTT", to: "UZ01", region: true },
  { from: "MANOKWARI", to: "UZ01", region: true },
]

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
const upper = (value: string) => value.trim().toUpperCase()

async function cleanup(tx: Prisma.TransactionClient) {
  const lines: string[] = []

  for (const move of MOVES) {
    const from = await tx.branch.findUnique({ where: { code: move.from } })
    const to = await tx.branch.findUnique({ where: { code: move.to } })
    if (!from || !to || !to.isActive) {
      lines.push(
        `LEWATI pindah "${move.from}" -> ${move.to}: cabang tidak ada atau tujuan nonaktif`
      )
      continue
    }
    if (!from.isActive) {
      lines.push(`LEWATI pindah "${move.from}": sudah digabung sebelumnya`)
      continue
    }
    const users = await tx.user.findMany({
      where: { branchId: from.id },
      select: { id: true, validBranchNames: true },
    })
    for (const user of users) {
      const keep = user.validBranchNames.some(
        (name) => upper(name) === upper(from.name)
      )
      await tx.user.update({
        where: { id: user.id },
        data: {
          branchId: to.id,
          ...(keep
            ? {}
            : { validBranchNames: [...user.validBranchNames, from.name] }),
        },
      })
    }
    if (move.region) {
      // Sub-area diisi sebelum toko pindah, hanya bila masih kosong.
      await tx.store.updateMany({
        where: { branchId: from.id, subArea: null },
        data: { subArea: upper(from.name) },
      })
    }
    const stores = await tx.store.updateMany({
      where: { branchId: from.id },
      data: { branchId: to.id },
    })
    // Alias cabang asal (mis. dari sync modul) ikut pindah ke induk.
    await tx.branchAlias.updateMany({
      where: { branchId: from.id },
      data: { branchId: to.id },
    })
    const aliasesAdded: string[] = []
    if (move.region) {
      for (const alias of new Set([norm(from.code), norm(from.name)])) {
        const taken = await tx.branchAlias.findUnique({ where: { alias } })
        if (taken) continue
        await tx.branchAlias.create({
          data: { alias, source: "ALFAMART_MERGE", branchId: to.id },
        })
        aliasesAdded.push(alias)
      }
    }
    await tx.branch.update({
      where: { id: from.id },
      data: { isActive: false },
    })
    await tx.auditEvent.create({
      data: {
        action: "BRANCH_MERGED",
        entityType: "Branch",
        entityId: from.code,
        metadata: {
          into: to.code,
          users: users.length,
          stores: stores.count,
          aliasesAdded,
        },
      },
    })
    lines.push(
      `PINDAH "${from.code}" -> ${to.code} (${to.name}): user ${users.length}, toko ${stores.count}, alias +[${aliasesAdded.join(", ")}], cabang asal dinonaktifkan`
    )
  }

  for (const code of DEACTIVATE) {
    const branch = await tx.branch.findUnique({
      where: { code },
      include: { _count: { select: { users: true, stores: true } } },
    })
    if (!branch) {
      lines.push(`LEWATI "${code}": tidak ditemukan`)
      continue
    }
    if (!branch.isActive) {
      lines.push(`LEWATI "${code}": sudah nonaktif`)
      continue
    }
    if (branch._count.users || branch._count.stores) {
      lines.push(
        `LEWATI "${code}": masih punya user ${branch._count.users}, toko ${branch._count.stores}`
      )
      continue
    }
    await tx.branch.update({
      where: { id: branch.id },
      data: { isActive: false },
    })
    await tx.auditEvent.create({
      data: {
        action: "BRANCH_DEACTIVATED",
        entityType: "Branch",
        entityId: branch.code,
        metadata: {
          reason: "Cabang kosong tanpa kode Alfamart (cleanup 2026-12-02)",
        },
      },
    })
    lines.push(`NONAKTIF "${code}"`)
  }

  return lines
}

async function main() {
  console.log(
    `${apply ? "APPLY" : "DRY-RUN"} | DB ${isLocal ? "lokal" : "REMOTE"}`
  )
  const lines = await prisma
    .$transaction(
      async (tx) => {
        const outcome = await cleanup(tx)
        // Dry-run: hitung semuanya di dalam transaksi lalu batalkan.
        if (!apply) throw { dryRun: outcome }
        return outcome
      },
      { timeout: 60_000 }
    )
    .catch((error: unknown) => {
      if (error && typeof error === "object" && "dryRun" in error) {
        return (error as { dryRun: string[] }).dryRun
      }
      throw error
    })
  console.log(lines.join("\n"))
  console.log(
    apply ? "\nPerubahan DISIMPAN." : "\nDry-run: tidak ada yang disimpan."
  )
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
