import { beforeEach, describe, expect, it } from "vitest"

import { parseStoreRows, type StoreSheetConfig } from "./store-sheet"
import type {
  StoreInsert,
  StoreSyncRepository,
  StoreSyncRunFinish,
  StoreSyncRunRecord,
  StoreUpdate,
  SyncBranchIndex,
  SyncStoreRow,
} from "./store-sync.repository"
import {
  isNightlySyncDue,
  nightlySlotStart,
  planStoreSync,
  StoreSheetSyncService,
} from "./store-sync.service"

const BRANCHES: SyncBranchIndex = {
  branches: [
    { id: "b-kz01", code: "KZ01", name: "CIKOKOL", isActive: true },
    { id: "b-jz01", code: "JZ01", name: "CILEUNGSI2", isActive: true },
    // Kode lama setelah konversi: nonaktif dan menjadi alias KZ01.
    { id: "b-cikokol", code: "CIKOKOL", name: "CIKOKOL", isActive: false },
  ],
  aliases: [
    { alias: "CIKOKOL", branchId: "b-kz01" },
    { alias: "CILEUNGSI_2", branchId: "b-jz01" },
  ],
}

function store(
  overrides: Partial<SyncStoreRow> & { code: string }
): SyncStoreRow {
  return {
    name: "TOKO",
    branchId: "b-kz01",
    branchCode: "KZ01",
    ownershipType: "REGULAR",
    latitude: -6.2,
    longitude: 106.6,
    isActive: true,
    source: "MAINTENANCE",
    ...overrides,
  }
}

const HEADER = ["Kode Toko", "Nama Toko", "Cabang", "F/R", "Titik Koordinat"]

describe("parseStoreRows", () => {
  it("finds the header row and reports unusable rows with their line", () => {
    const { stores, issues } = parseStoreRows([
      ["Daftar toko"],
      HEADER,
      ["t001", "Toko Satu", "cikokol", "r", "-6.2, 106.6"],
      ["", "Tanpa Kode", "CIKOKOL", "R", ""],
      ["T001", "Ganda", "CIKOKOL", "R", ""],
      ["T002", "Toko Dua", "CIKOKOL", "X", ""],
      ["T003", "", "CIKOKOL", "F", ""],
      ["T004", "Toko Empat", "CIKOKOL", "F", "200, 300"],
      ["", "", "", "", ""],
    ])

    expect(stores).toEqual([
      expect.objectContaining({
        line: 3,
        code: "T001",
        branch: "CIKOKOL",
        ownership: "R",
        latitude: -6.2,
        longitude: 106.6,
      }),
      // Koordinat di luar Indonesia dianggap salah ketik.
      expect.objectContaining({
        code: "T004",
        latitude: null,
        longitude: null,
      }),
    ])
    expect(issues.map((issue) => [issue.line, issue.reason])).toEqual([
      [4, "Kode Toko kosong"],
      [5, "Kode Toko ganda"],
      [6, 'F/R tidak dikenal: "X"'],
      [7, "Nama Toko kosong"],
    ])
  })

  it("rejects a sheet without the branch column", () => {
    expect(() =>
      parseStoreRows([
        ["Kode Toko", "Nama Toko"],
        ["T001", "A"],
      ])
    ).toThrow(/cabang/i)
  })
})

describe("planStoreSync", () => {
  const sheet = (code: string, overrides: Record<string, unknown> = {}) => ({
    line: 2,
    code,
    name: "TOKO",
    branch: "KZ01",
    ownership: "R",
    latitude: -6.2,
    longitude: 106.6,
    ...overrides,
  })

  it("lets the sheet win, keeps values for empty cells, and only reports stores missing from the sheet", () => {
    const plan = planStoreSync(
      [
        sheet("A001", {
          name: "NAMA BARU",
          branch: "CILEUNGSI_2",
          ownership: "F",
        }),
        sheet("A002", { latitude: null, longitude: null }),
        sheet("A003"),
        sheet("A004", { branch: "cikokol" }),
      ],
      [
        store({ code: "A001", name: "NAMA LAMA" }),
        store({ code: "A002" }),
        store({ code: "A003", isActive: false }),
        store({ code: "A004" }),
        store({ code: "E900", source: "ENERGY", name: "TOKO ENERGY" }),
        store({ code: "X000", isActive: false }),
      ],
      BRANCHES
    )

    expect(plan.updates).toEqual([
      expect.objectContaining({
        code: "A001",
        name: "NAMA BARU",
        branchId: "b-jz01",
        ownershipType: "FRANCHISE",
      }),
      expect.objectContaining({ code: "A003" }),
    ])
    expect(
      plan.changes.filter((c) => c.code === "A001").map((c) => c.field)
    ).toEqual(["name", "branch", "ownershipType"])
    // A002: Sheet tanpa koordinat tidak menghapus koordinat portal.
    // A004: nama cabang lama CIKOKOL lewat alias = KZ01, tidak berubah.
    expect(plan.unchangedCount).toBe(2)
    expect(plan.updatedCount).toBe(1)
    expect(plan.reactivatedCount).toBe(1)
    expect(plan.notInSheet).toEqual([
      {
        code: "E900",
        name: "TOKO ENERGY",
        branchCode: "KZ01",
        source: "ENERGY",
      },
    ])
  })

  it("adds new stores and reports unknown branches instead of guessing", () => {
    const plan = planStoreSync(
      [
        sheet("N001"),
        sheet("N002", { line: 9, branch: "ANTAH BERANTAH" }),
        sheet("A001", { line: 10, branch: "ANTAH BERANTAH", name: "BARU" }),
      ],
      [store({ code: "A001", branchId: "b-jz01", branchCode: "JZ01" })],
      BRANCHES
    )

    expect(plan.inserts).toEqual([
      expect.objectContaining({
        code: "N001",
        branchId: "b-kz01",
        ownershipType: "REGULAR",
      }),
    ])
    expect(plan.updates).toEqual([
      expect.objectContaining({
        code: "A001",
        name: "BARU",
        branchId: "b-jz01",
      }),
    ])
    expect(plan.issues).toEqual([
      expect.objectContaining({
        line: 9,
        code: "N002",
        reason: expect.stringMatching(/tidak ditambahkan/),
      }),
      expect.objectContaining({
        line: 10,
        code: "A001",
        reason: expect.stringMatching(/tetap JZ01/),
      }),
    ])
  })
})

describe("nightly schedule", () => {
  const run = (status: StoreSyncRunRecord["status"], startedAt: string) =>
    ({ status, startedAt: new Date(startedAt) }) as StoreSyncRunRecord

  it("uses 01:00 WIB as the start of the nightly window", () => {
    // 00:30 WIB tanggal 2 masih jendela malam tanggal 1.
    expect(
      nightlySlotStart(new Date("2026-12-01T17:30:00Z")).toISOString()
    ).toBe("2026-11-30T18:00:00.000Z")
    expect(
      nightlySlotStart(new Date("2026-12-01T18:05:00Z")).toISOString()
    ).toBe("2026-12-01T18:00:00.000Z")
  })

  it("runs once per night and retries a failure at most three times, an hour apart", () => {
    const now = new Date("2026-12-01T21:00:00Z")
    expect(isNightlySyncDue([], now)).toBe(true)
    expect(
      isNightlySyncDue([run("SUCCESS", "2026-12-01T18:00:00Z")], now)
    ).toBe(false)
    expect(isNightlySyncDue([run("FAILED", "2026-12-01T20:30:00Z")], now)).toBe(
      false
    )
    expect(isNightlySyncDue([run("FAILED", "2026-12-01T19:30:00Z")], now)).toBe(
      true
    )
    expect(
      isNightlySyncDue(
        [
          run("FAILED", "2026-12-01T20:00:00Z"),
          run("FAILED", "2026-12-01T19:00:00Z"),
          run("FAILED", "2026-12-01T18:00:00Z"),
        ],
        now
      )
    ).toBe(false)
  })
})

class InMemoryStoreSyncRepository implements StoreSyncRepository {
  stores: SyncStoreRow[] = [
    store({ code: "A001", name: "LAMA" }),
    store({ code: "A002" }),
    store({ code: "L001", source: "MAINTENANCE" }),
  ]
  runs: StoreSyncRunRecord[] = []
  audits: string[] = []
  writes = 0
  locked = false

  async loadStores() {
    return this.stores.map((row) => ({ ...row }))
  }
  async loadBranchIndex() {
    return BRANCHES
  }
  async applyChanges(inserts: StoreInsert[], updates: StoreUpdate[]) {
    if (this.locked) return false
    this.writes++
    for (const insert of inserts) {
      this.stores.push(store({ ...insert, source: "SHEET" }))
    }
    for (const update of updates) {
      Object.assign(this.stores.find((row) => row.code === update.code)!, {
        ...update,
        isActive: true,
      })
    }
    return true
  }
  async createRun(
    input: Pick<StoreSyncRunRecord, "trigger" | "triggeredById" | "startedAt">
  ) {
    const run: StoreSyncRunRecord = {
      ...input,
      id: `run-${this.runs.length + 1}`,
      status: "RUNNING",
      finishedAt: null,
      sheetRowCount: null,
      addedCount: 0,
      updatedCount: 0,
      reactivatedCount: 0,
      unchangedCount: 0,
      notInSheetCount: 0,
      issueCount: 0,
      details: null,
      errorMessage: null,
    }
    this.runs.unshift(run)
    return run
  }
  async finishRun(id: string, data: StoreSyncRunFinish) {
    Object.assign(this.runs.find((run) => run.id === id)!, data)
  }
  async listRuns(limit: number) {
    return this.runs.slice(0, limit)
  }
  async getRun(id: string) {
    return this.runs.find((run) => run.id === id) ?? null
  }
  async listRunsSince(since: Date) {
    return this.runs.filter((run) => run.startedAt >= since)
  }
  async createAuditEvent(input: { action: string }) {
    this.audits.push(input.action)
  }
}

const CONFIG: StoreSheetConfig = {
  spreadsheetId: "sheet-id",
  range: "Sheet1",
  clientId: "id",
  clientSecret: "secret",
  refreshToken: "token",
  serviceAccountEmail: "",
  privateKey: "",
  apiKey: "",
}

const silent = { log: () => {}, warn: () => {} }

describe("StoreSheetSyncService", () => {
  let repository: InMemoryStoreSyncRepository
  let rows: string[][]

  const service = (config = CONFIG) =>
    new StoreSheetSyncService(repository, {
      config,
      readRows: async () => rows,
      now: () => new Date("2026-12-01T19:00:00Z"),
      logger: silent,
    })

  beforeEach(() => {
    repository = new InMemoryStoreSyncRepository()
    rows = [
      HEADER,
      ["A001", "BARU", "CIKOKOL", "R", ""],
      ["A002", "TOKO", "KZ01", "R", ""],
      ["N001", "TOKO BARU", "CILEUNGSI_2", "F", ""],
    ]
  })

  it("syncs the sheet, keeps stores missing from it active, and records the run", async () => {
    const result = await service().runNow("MANUAL", "admin-1")

    expect(result).toMatchObject({
      status: "SUCCESS",
      sheetRowCount: 3,
      addedCount: 1,
      updatedCount: 1,
      unchangedCount: 1,
      notInSheetCount: 1,
    })
    expect(repository.stores.find((row) => row.code === "L001")?.isActive).toBe(
      true
    )
    expect(repository.audits).toEqual(["STORE_SHEET_SYNCED"])

    const detail = await service().getRun(result.id)
    expect(detail.notInSheet.map((row) => row.code)).toEqual(["L001"])
    expect(detail.changes).toContainEqual(
      expect.objectContaining({
        code: "A001",
        field: "name",
        before: "LAMA",
        after: "BARU",
      })
    )
  })

  it("refuses a sheet with less than half of the active stores", async () => {
    rows = [HEADER, ["A001", "BARU", "KZ01", "R", ""]]

    const result = await service().runNow("MANUAL", "admin-1")

    expect(result.status).toBe("FAILED")
    expect(result.errorMessage).toMatch(/terfilter/)
    expect(repository.writes).toBe(0)
  })

  it("fails the run when another instance holds the write lock", async () => {
    repository.locked = true
    const result = await service().runNow("NIGHTLY", null)
    expect(result).toMatchObject({
      status: "FAILED",
      errorMessage: expect.stringMatching(/sedang menulis/),
    })
  })

  it("rejects a manual sync when the sheet is not configured", async () => {
    await expect(
      service({ ...CONFIG, spreadsheetId: "" }).start("MANUAL", "admin-1")
    ).rejects.toMatchObject({
      code: "STORE_SHEET_NOT_CONFIGURED",
      statusCode: 400,
    })
  })

  it("rejects a second sync while one is running", async () => {
    const instance = service()
    await instance.start("MANUAL", "admin-1")
    await expect(instance.start("MANUAL", "admin-1")).rejects.toMatchObject({
      code: "STORE_SYNC_RUNNING",
      statusCode: 409,
    })
  })

  it("skips the nightly sync after a successful run tonight", async () => {
    const instance = service()
    expect(await instance.runNightlyIfDue()).toMatchObject({
      trigger: "NIGHTLY",
      status: "SUCCESS",
    })
    expect(await instance.runNightlyIfDue()).toBeNull()
  })
})
