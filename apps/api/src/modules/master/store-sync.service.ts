import type {
  StoreSyncChangeDto,
  StoreSyncIssueDto,
  StoreSyncMissingDto,
  StoreSyncRunDetailDto,
  StoreSyncRunDto,
  StoreSyncStatusDto,
  StoreSyncTrigger,
} from "@sparta/shared"

import { AuthError } from "../auth/auth.service"
import { normalizeBranchAlias } from "./branch-alias"
import {
  fetchStoreSheetRows,
  isStoreSheetConfigured,
  parseStoreRows,
  type SheetIssue,
  type SheetStore,
  type StoreSheetConfig,
} from "./store-sheet"
import type {
  StoreInsert,
  StoreSyncRepository,
  StoreSyncRunRecord,
  StoreUpdate,
  SyncBranchIndex,
  SyncStoreRow,
} from "./store-sync.repository"

/**
 * Sheet yang tiba-tiba berisi kurang dari separuh toko aktif lebih mungkin
 * sedang terfilter atau rusak, jadi sync dibatalkan sebelum menimpa data.
 */
export const MIN_ROW_RATIO = 0.5

// Batas daftar yang disimpan untuk ditampilkan; hitungan tetap lengkap.
const MAX_CHANGES = 1000
const MAX_ISSUES = 1000
const MAX_NOT_IN_SHEET = 5000

const HOUR_MS = 60 * 60 * 1000
const WIB_OFFSET_MS = 7 * HOUR_MS
/** Sync malam dimulai pukul 01.00 WIB. */
const NIGHTLY_HOUR_WIB = 1
/** Percobaan per malam bila gagal, berjarak minimal satu jam. */
const NIGHTLY_MAX_ATTEMPTS = 3

const OWNERSHIP: Record<string, string> = { R: "REGULAR", F: "FRANCHISE" }

type ResolvedBranch = { id: string; code: string }

/**
 * Cari cabang untuk teks cabang di Sheet, urutan sama dengan /sync user:
 * kode aktif, alias, nama cabang aktif, lalu kode nonaktif. Setelah konversi
 * ke kode Alfamart, nama lama (mis. CIKOKOL) adalah alias cabang KZ01.
 */
export function createBranchResolver(index: SyncBranchIndex) {
  const byId = new Map(index.branches.map((branch) => [branch.id, branch]))
  const activeByCode = new Map<string, ResolvedBranch>()
  const inactiveByCode = new Map<string, ResolvedBranch>()
  const activeByName = new Map<string, ResolvedBranch | null>()
  for (const branch of index.branches) {
    const code = normalizeBranchAlias(branch.code)
    if (branch.isActive) {
      activeByCode.set(code, branch)
      const name = normalizeBranchAlias(branch.name)
      // Nama yang dipakai dua cabang aktif tidak dipakai untuk mencocokkan.
      activeByName.set(name, activeByName.has(name) ? null : branch)
    } else {
      inactiveByCode.set(code, branch)
    }
  }
  const byAlias = new Map(
    index.aliases.map((alias) => [alias.alias, alias.branchId])
  )

  return (text: string): ResolvedBranch | null => {
    const key = normalizeBranchAlias(text)
    if (!key) return null
    const aliasBranch = byAlias.has(key) ? byId.get(byAlias.get(key)!) : null
    return (
      activeByCode.get(key) ??
      aliasBranch ??
      activeByName.get(key) ??
      inactiveByCode.get(key) ??
      null
    )
  }
}

const coordinateText = (latitude: number | null, longitude: number | null) =>
  latitude === null || longitude === null ? null : `${latitude}, ${longitude}`

export type StoreSyncPlan = {
  inserts: StoreInsert[]
  updates: StoreUpdate[]
  addedCount: number
  updatedCount: number
  reactivatedCount: number
  unchangedCount: number
  changes: StoreSyncChangeDto[]
  issues: SheetIssue[]
  notInSheet: StoreSyncMissingDto[]
}

/**
 * Bandingkan Sheet dengan toko portal tanpa menulis apa pun. Sheet menang
 * untuk nama, cabang, F/R, dan koordinat; sel kosong atau tidak valid tidak
 * menghapus nilai portal. Toko aktif yang tidak ada di Sheet hanya dilaporkan.
 */
export function planStoreSync(
  sheetStores: SheetStore[],
  existing: SyncStoreRow[],
  branchIndex: SyncBranchIndex
): StoreSyncPlan {
  const resolveBranch = createBranchResolver(branchIndex)
  const existingByCode = new Map(existing.map((store) => [store.code, store]))
  const plan: StoreSyncPlan = {
    inserts: [],
    updates: [],
    addedCount: 0,
    updatedCount: 0,
    reactivatedCount: 0,
    unchangedCount: 0,
    changes: [],
    issues: [],
    notInSheet: [],
  }
  const change = (entry: StoreSyncChangeDto) => plan.changes.push(entry)

  for (const sheet of sheetStores) {
    const branch = resolveBranch(sheet.branch)
    const ownershipType = OWNERSHIP[sheet.ownership]
    const previous = existingByCode.get(sheet.code)

    if (!previous) {
      if (!branch) {
        plan.issues.push({
          line: sheet.line,
          code: sheet.code,
          reason: `Cabang "${sheet.branch || "(kosong)"}" tidak dikenal, toko tidak ditambahkan. Tambahkan alias cabang di tab Cabang.`,
        })
        continue
      }
      plan.inserts.push({
        code: sheet.code,
        name: sheet.name,
        branchId: branch.id,
        ownershipType: ownershipType ?? null,
        latitude: sheet.latitude,
        longitude: sheet.longitude,
      })
      plan.addedCount++
      change({
        code: sheet.code,
        field: "created",
        before: null,
        after: `${sheet.name} (${branch.code})`,
      })
      continue
    }

    if (!branch) {
      plan.issues.push({
        line: sheet.line,
        code: sheet.code,
        reason: `Cabang "${sheet.branch || "(kosong)"}" tidak dikenal, cabang toko tetap ${previous.branchCode}.`,
      })
    }

    const next: StoreUpdate = {
      code: sheet.code,
      name: sheet.name,
      branchId: branch?.id ?? previous.branchId,
      ownershipType: ownershipType ?? previous.ownershipType,
      latitude: sheet.latitude ?? previous.latitude,
      longitude: sheet.longitude ?? previous.longitude,
    }
    const before = plan.changes.length
    if (next.name !== previous.name) {
      change({
        code: sheet.code,
        field: "name",
        before: previous.name,
        after: next.name,
      })
    }
    if (next.branchId !== previous.branchId) {
      change({
        code: sheet.code,
        field: "branch",
        before: previous.branchCode,
        after: branch!.code,
      })
    }
    if (next.ownershipType !== previous.ownershipType) {
      change({
        code: sheet.code,
        field: "ownershipType",
        before: previous.ownershipType,
        after: next.ownershipType,
      })
    }
    if (
      next.latitude !== previous.latitude ||
      next.longitude !== previous.longitude
    ) {
      change({
        code: sheet.code,
        field: "coordinates",
        before: coordinateText(previous.latitude, previous.longitude),
        after: coordinateText(next.latitude, next.longitude),
      })
    }
    if (!previous.isActive) {
      change({
        code: sheet.code,
        field: "isActive",
        before: "nonaktif",
        after: "aktif",
      })
    }

    if (plan.changes.length === before) {
      plan.unchangedCount++
      continue
    }
    plan.updates.push(next)
    if (previous.isActive) plan.updatedCount++
    else plan.reactivatedCount++
  }

  const sheetCodes = new Set(sheetStores.map((store) => store.code))
  plan.notInSheet = existing
    .filter((store) => store.isActive && !sheetCodes.has(store.code))
    .sort((a, b) => a.code.localeCompare(b.code))
    .map(({ code, name, branchCode, source }) => ({
      code,
      name,
      branchCode,
      source,
    }))

  return plan
}

/** Awal jendela sync malam (01.00 WIB) yang sedang berjalan, dalam UTC. */
export function nightlySlotStart(now: Date) {
  const wib = new Date(now.getTime() + WIB_OFFSET_MS)
  let slot =
    Date.UTC(
      wib.getUTCFullYear(),
      wib.getUTCMonth(),
      wib.getUTCDate(),
      NIGHTLY_HOUR_WIB
    ) - WIB_OFFSET_MS
  if (slot > now.getTime()) slot -= 24 * HOUR_MS
  return new Date(slot)
}

/**
 * Sync malam jatuh tempo bila malam ini belum ada yang berhasil, percobaan
 * belum habis, dan percobaan terakhir sudah lewat satu jam.
 */
export function isNightlySyncDue(
  runsThisSlot: StoreSyncRunRecord[],
  now: Date
) {
  if (runsThisSlot.some((run) => run.status === "SUCCESS")) return false
  if (runsThisSlot.length >= NIGHTLY_MAX_ATTEMPTS) return false
  const latest = runsThisSlot[0]
  return !latest || now.getTime() - latest.startedAt.getTime() >= HOUR_MS
}

function toRunDto(run: StoreSyncRunRecord): StoreSyncRunDto {
  return {
    id: run.id,
    trigger: run.trigger,
    status: run.status,
    startedAt: run.startedAt.toISOString(),
    finishedAt: run.finishedAt?.toISOString() ?? null,
    sheetRowCount: run.sheetRowCount,
    addedCount: run.addedCount,
    updatedCount: run.updatedCount,
    reactivatedCount: run.reactivatedCount,
    unchangedCount: run.unchangedCount,
    notInSheetCount: run.notInSheetCount,
    issueCount: run.issueCount,
    errorMessage: run.errorMessage,
  }
}

type RunDetails = {
  issues?: StoreSyncIssueDto[]
  notInSheet?: StoreSyncMissingDto[]
  changes?: StoreSyncChangeDto[]
}

export type StoreSheetSyncOptions = {
  config: StoreSheetConfig
  scheduleEnabled?: boolean
  /** Pengganti pembaca Sheet (tes). */
  readRows?: () => Promise<string[][]>
  now?: () => Date
  logger?: Pick<Console, "log" | "warn">
}

/**
 * Sync master Toko dari Google Sheet. Sheet hanya dibaca. Satu sync per
 * proses; antar-instance dijaga kunci advisory di repository.
 */
export class StoreSheetSyncService {
  private readonly repository: StoreSyncRepository
  private readonly config: StoreSheetConfig
  private readonly scheduleEnabled: boolean
  private readonly readRows: () => Promise<string[][]>
  private readonly now: () => Date
  private readonly logger: Pick<Console, "log" | "warn">
  private inFlight: Promise<StoreSyncRunRecord> | null = null

  constructor(repository: StoreSyncRepository, options: StoreSheetSyncOptions) {
    this.repository = repository
    this.config = options.config
    this.scheduleEnabled = options.scheduleEnabled ?? false
    this.readRows = options.readRows ?? (() => fetchStoreSheetRows(this.config))
    this.now = options.now ?? (() => new Date())
    this.logger = options.logger ?? console
  }

  get configured() {
    return isStoreSheetConfigured(this.config)
  }

  async status(): Promise<StoreSyncStatusDto> {
    return {
      configured: this.configured,
      scheduleEnabled: this.scheduleEnabled,
      runs: (await this.repository.listRuns(10)).map(toRunDto),
    }
  }

  async getRun(id: string): Promise<StoreSyncRunDetailDto> {
    const run = await this.repository.getRun(id)
    if (!run) {
      throw new AuthError(
        "Riwayat sync tidak ditemukan.",
        404,
        "MASTER_NOT_FOUND"
      )
    }
    const details = (run.details ?? {}) as RunDetails
    return {
      ...toRunDto(run),
      issues: details.issues ?? [],
      notInSheet: details.notInSheet ?? [],
      changes: details.changes ?? [],
    }
  }

  /** Mulai sync di latar dan langsung kembalikan run yang sedang berjalan. */
  async start(trigger: StoreSyncTrigger, actorUserId: string | null) {
    if (!this.configured) {
      throw new AuthError(
        "Sheet toko belum diatur di server (GOOGLE_STORE_SPREADSHEET_ID dan kredensial Google).",
        400,
        "STORE_SHEET_NOT_CONFIGURED"
      )
    }
    if (this.inFlight) {
      throw new AuthError(
        "Sync toko sedang berjalan. Tunggu sampai selesai.",
        409,
        "STORE_SYNC_RUNNING"
      )
    }
    const run = await this.repository.createRun({
      trigger,
      triggeredById: actorUserId,
      startedAt: this.now(),
    })
    this.inFlight = this.execute(run, actorUserId).finally(() => {
      this.inFlight = null
    })
    return toRunDto(run)
  }

  /** Jalankan sync sampai selesai (dipakai sync malam dan tes). */
  async runNow(trigger: StoreSyncTrigger, actorUserId: string | null) {
    await this.start(trigger, actorUserId)
    return toRunDto(await this.inFlight!)
  }

  /** Dipanggil penjadwal secara berkala. */
  async runNightlyIfDue() {
    if (!this.configured || this.inFlight) return null
    const now = this.now()
    const runs = await this.repository.listRunsSince(nightlySlotStart(now))
    // Sync manual juga dihitung: kalau admin sudah sync malam ini, cukup.
    if (!isNightlySyncDue(runs, now)) return null
    return this.runNow("NIGHTLY", null)
  }

  private async execute(
    run: StoreSyncRunRecord,
    actorUserId: string | null
  ): Promise<StoreSyncRunRecord> {
    try {
      const { stores, issues: sheetIssues } = parseStoreRows(
        await this.readRows(),
        this.config.range
      )
      if (stores.length === 0) {
        throw new Error("Sheet tidak berisi toko yang valid.")
      }

      const [existing, branchIndex] = await Promise.all([
        this.repository.loadStores(),
        this.repository.loadBranchIndex(),
      ])
      const activeBefore = existing.filter((store) => store.isActive).length
      if (activeBefore > 0 && stores.length < activeBefore * MIN_ROW_RATIO) {
        throw new Error(
          `Sheet hanya berisi ${stores.length} toko, padahal ${activeBefore} toko sedang aktif. Sync dibatalkan; periksa apakah Sheet sedang terfilter.`
        )
      }

      const plan = planStoreSync(stores, existing, branchIndex)
      const issues = [...sheetIssues, ...plan.issues]
      const finishedAt = this.now()
      const written = await this.repository.applyChanges(
        plan.inserts,
        plan.updates,
        finishedAt
      )
      if (!written) {
        throw new Error("Sync toko lain sedang menulis data. Coba lagi nanti.")
      }

      const counts = {
        sheetRowCount: stores.length,
        addedCount: plan.addedCount,
        updatedCount: plan.updatedCount,
        reactivatedCount: plan.reactivatedCount,
        unchangedCount: plan.unchangedCount,
        notInSheetCount: plan.notInSheet.length,
        issueCount: issues.length,
      }
      const finished = {
        ...counts,
        status: "SUCCESS" as const,
        finishedAt: this.now(),
        details: {
          issues: issues.slice(0, MAX_ISSUES),
          notInSheet: plan.notInSheet.slice(0, MAX_NOT_IN_SHEET),
          changes: plan.changes.slice(0, MAX_CHANGES),
        },
      }
      await this.repository.finishRun(run.id, finished)
      await this.repository.createAuditEvent({
        action: "STORE_SHEET_SYNCED",
        entityType: "StoreSyncRun",
        entityId: run.id,
        actorUserId,
        metadata: { trigger: run.trigger, ...counts },
      })
      this.logger.log(
        `[store-sync] ${run.trigger} selesai: ${stores.length} toko di Sheet, ${plan.addedCount} baru, ${plan.updatedCount} berubah, ${plan.reactivatedCount} aktif lagi, ${plan.notInSheet.length} tidak ada di Sheet`
      )
      return { ...run, ...finished, errorMessage: null }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      const failed = {
        status: "FAILED" as const,
        finishedAt: this.now(),
        errorMessage: message,
      }
      try {
        await this.repository.finishRun(run.id, failed)
      } catch (cause) {
        this.logger.warn("[store-sync] gagal mencatat hasil sync", cause)
      }
      this.logger.warn(`[store-sync] ${run.trigger} gagal: ${message}`)
      return { ...run, ...failed }
    }
  }
}

/** Memeriksa jadwal sync malam secara berkala. Nyalakan di satu instance. */
export class StoreSheetSyncScheduler {
  private readonly service: StoreSheetSyncService
  private readonly logger: Pick<Console, "warn">
  private timer: NodeJS.Timeout | null = null

  constructor(
    service: StoreSheetSyncService,
    logger: Pick<Console, "warn"> = console
  ) {
    this.service = service
    this.logger = logger
  }

  start(checkIntervalMs = 15 * 60 * 1000) {
    if (this.timer) return
    const check = () => {
      this.service.runNightlyIfDue().catch((error) => {
        this.logger.warn("[store-sync] cek jadwal gagal", error)
      })
    }
    check()
    this.timer = setInterval(check, checkIntervalMs)
    this.timer.unref()
  }

  stop() {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
  }
}
