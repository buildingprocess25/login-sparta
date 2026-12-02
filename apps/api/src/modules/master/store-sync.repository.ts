import type { Prisma, PrismaClient } from "@prisma/client"
import type { StoreSyncRunStatus, StoreSyncTrigger } from "@sparta/shared"

import { prisma } from "../../db/prisma"

/** Toko portal sebagaimana dibandingkan dengan Sheet. */
export type SyncStoreRow = {
  code: string
  name: string
  branchId: string
  branchCode: string
  ownershipType: string | null
  latitude: number | null
  longitude: number | null
  isActive: boolean
  source: string
}

export type SyncBranchIndex = {
  branches: Array<{ id: string; code: string; name: string; isActive: boolean }>
  /** Alias dalam bentuk normal (lihat normalizeBranchAlias). */
  aliases: Array<{ alias: string; branchId: string }>
}

export type StoreInsert = {
  code: string
  name: string
  branchId: string
  ownershipType: string | null
  latitude: number | null
  longitude: number | null
}

/** Nilai akhir toko yang berubah; toko selalu aktif karena ada di Sheet. */
export type StoreUpdate = StoreInsert

export type StoreSyncRunRecord = {
  id: string
  trigger: StoreSyncTrigger
  triggeredById: string | null
  status: StoreSyncRunStatus
  startedAt: Date
  finishedAt: Date | null
  sheetRowCount: number | null
  addedCount: number
  updatedCount: number
  reactivatedCount: number
  unchangedCount: number
  notInSheetCount: number
  issueCount: number
  details: unknown
  errorMessage: string | null
}

export type StoreSyncRunFinish = Partial<
  Omit<StoreSyncRunRecord, "id" | "trigger" | "triggeredById" | "startedAt">
> & { status: StoreSyncRunStatus; finishedAt: Date }

export type StoreSyncRepository = {
  loadStores(): Promise<SyncStoreRow[]>
  loadBranchIndex(): Promise<SyncBranchIndex>
  /**
   * Tulis toko baru dan perubahan dalam satu transaksi. `false` bila sync lain
   * sedang menulis (instance lain), sehingga run ini tidak menumpuk.
   */
  applyChanges(
    inserts: StoreInsert[],
    updates: StoreUpdate[],
    now: Date
  ): Promise<boolean>
  createRun(input: {
    trigger: StoreSyncTrigger
    triggeredById: string | null
    startedAt: Date
  }): Promise<StoreSyncRunRecord>
  finishRun(id: string, data: StoreSyncRunFinish): Promise<void>
  listRuns(limit: number): Promise<StoreSyncRunRecord[]>
  getRun(id: string): Promise<StoreSyncRunRecord | null>
  /** Run yang dimulai pada atau setelah waktu ini, terbaru dulu. */
  listRunsSince(since: Date): Promise<StoreSyncRunRecord[]>
  createAuditEvent(input: {
    action: string
    entityType: string
    entityId: string
    actorUserId: string | null
    metadata?: Prisma.InputJsonValue
  }): Promise<void>
}

const CHUNK = 500
// Kunci advisory Postgres agar hanya satu sync yang menulis pada satu waktu,
// walau API berjalan di beberapa instance.
const LOCK_KEY = "sparta_store_sheet_sync"

type PrismaRun = Prisma.StoreSyncRunGetPayload<object>

function mapRun(run: PrismaRun): StoreSyncRunRecord {
  return { ...run, trigger: run.trigger as StoreSyncTrigger }
}

export class PrismaStoreSyncRepository implements StoreSyncRepository {
  private readonly client: PrismaClient

  constructor(client: PrismaClient = prisma) {
    this.client = client
  }

  async loadStores() {
    const stores = await this.client.store.findMany({
      select: {
        code: true,
        name: true,
        branchId: true,
        branch: { select: { code: true } },
        ownershipType: true,
        latitude: true,
        longitude: true,
        isActive: true,
        source: true,
      },
    })
    return stores.map(({ branch, ...store }) => ({
      ...store,
      branchCode: branch.code,
    }))
  }

  async loadBranchIndex() {
    const [branches, aliases] = await Promise.all([
      this.client.branch.findMany({
        select: { id: true, code: true, name: true, isActive: true },
      }),
      this.client.branchAlias.findMany({
        select: { alias: true, branchId: true },
      }),
    ])
    return { branches, aliases }
  }

  async applyChanges(
    inserts: StoreInsert[],
    updates: StoreUpdate[],
    now: Date
  ) {
    // Kolom updatedAt bertipe timestamp tanpa zona; ISO UTC di-cast ke
    // timestamp menyimpan jam UTC, sama dengan cara Prisma menulis. Jangan
    // pakai now() di SQL: ikut zona waktu server DB.
    const stamp = now.toISOString()
    return this.client.$transaction(
      async (tx) => {
        const [lock] = await tx.$queryRaw<Array<{ locked: boolean }>>`
          SELECT pg_try_advisory_xact_lock(hashtext(${LOCK_KEY})) AS locked
        `
        if (!lock?.locked) return false

        for (let offset = 0; offset < inserts.length; offset += CHUNK) {
          await tx.store.createMany({
            data: inserts.slice(offset, offset + CHUNK).map((store) => ({
              ...store,
              isActive: true,
              source: "SHEET",
              updatedAt: now,
            })),
            skipDuplicates: true,
          })
        }

        for (let offset = 0; offset < updates.length; offset += CHUNK) {
          await tx.$executeRawUnsafe(
            `UPDATE "Store" AS s
             SET "name" = x."name", "branchId" = x."branchId",
                 "ownershipType" = x."ownershipType",
                 "latitude" = x."latitude", "longitude" = x."longitude",
                 "isActive" = true, "updatedAt" = $2::timestamp(3)
             FROM jsonb_to_recordset($1::jsonb) AS x(
               "code" text, "name" text, "branchId" text, "ownershipType" text,
               "latitude" double precision, "longitude" double precision
             )
             WHERE s."code" = x."code"`,
            JSON.stringify(updates.slice(offset, offset + CHUNK)),
            stamp
          )
        }
        return true
      },
      { timeout: 120_000 }
    )
  }

  async createRun(input: {
    trigger: StoreSyncTrigger
    triggeredById: string | null
    startedAt: Date
  }) {
    return mapRun(await this.client.storeSyncRun.create({ data: input }))
  }

  async finishRun(id: string, data: StoreSyncRunFinish) {
    const { details, ...rest } = data
    await this.client.storeSyncRun.update({
      where: { id },
      data: {
        ...rest,
        ...(details === undefined
          ? {}
          : { details: details as Prisma.InputJsonValue }),
      },
    })
  }

  async listRuns(limit: number) {
    // details bisa berisi ribuan kode toko; hanya dimuat di getRun.
    const runs = await this.client.storeSyncRun.findMany({
      omit: { details: true },
      orderBy: { startedAt: "desc" },
      take: limit,
    })
    return runs.map((run) => mapRun({ ...run, details: null }))
  }

  async getRun(id: string) {
    const run = await this.client.storeSyncRun.findUnique({ where: { id } })
    return run ? mapRun(run) : null
  }

  async listRunsSince(since: Date) {
    const runs = await this.client.storeSyncRun.findMany({
      where: { startedAt: { gte: since } },
      omit: { details: true },
      orderBy: { startedAt: "desc" },
    })
    return runs.map((run) => mapRun({ ...run, details: null }))
  }

  async createAuditEvent(input: {
    action: string
    entityType: string
    entityId: string
    actorUserId: string | null
    metadata?: Prisma.InputJsonValue
  }) {
    await this.client.auditEvent.create({ data: input })
  }
}
