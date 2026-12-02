import * as React from "react"
import type {
  StoreSyncChangeField,
  StoreSyncRunDetailDto,
  StoreSyncRunDto,
  StoreSyncStatusDto,
} from "@sparta/shared"
import { Download, Loader2 } from "lucide-react"
import { toast } from "sonner"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ApiClientError } from "@/lib/api-client"
import { downloadCsv } from "@/lib/csv"
import {
  getStoreSyncRun,
  getStoreSyncStatus,
  startStoreSync,
} from "@/lib/sparta-master-admin"

/** Jarak cek status saat sync sedang berjalan. */
const POLL_MS = 3000
/** Baris yang dirender per daftar; daftar lengkap lewat Unduh CSV. */
const VISIBLE_ROWS = 200

const FIELD_LABEL: Record<StoreSyncChangeField, string> = {
  created: "Toko baru",
  name: "Nama",
  branch: "Cabang",
  ownershipType: "F/R",
  coordinates: "Koordinat",
  isActive: "Status",
}

const TRIGGER_LABEL = { MANUAL: "manual", NIGHTLY: "malam" } as const

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
})

const formatDate = (value: string) => dateFormat.format(new Date(value))
const formatCount = (value: number) => value.toLocaleString("id-ID")

function errorMessage(error: unknown, fallback: string) {
  return error instanceof ApiClientError ? error.message : fallback
}

/** "3 baru, 12 berubah, 1.567 tidak ada di Sheet", hanya angka yang bukan nol. */
function describeCounts(run: StoreSyncRunDto) {
  const parts = [
    [run.addedCount, "baru"],
    [run.updatedCount, "berubah"],
    [run.reactivatedCount, "aktif lagi"],
    [run.notInSheetCount, "tidak ada di Sheet"],
    [run.issueCount, "baris bermasalah"],
  ] as const
  const text = parts
    .filter(([count]) => count > 0)
    .map(([count, label]) => `${formatCount(count)} ${label}`)
    .join(", ")
  return text || "tidak ada perubahan"
}

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: StoreSyncStatusDto }

type StoreSheetSyncProps = {
  /** Mode baca saja: sembunyikan tombol sinkronkan. */
  readOnly?: boolean
  /** Dipanggil setelah sync selesai, mis. untuk memuat ulang daftar toko. */
  onSynced?: () => void
}

/**
 * Baris ringkas sync master Toko dari Google Sheet: hasil terakhir, tombol
 * sinkronkan, dan dialog rincian (perubahan, toko yang tidak ada di Sheet,
 * baris yang dilewati).
 */
export function StoreSheetSync({
  readOnly = false,
  onSynced,
}: StoreSheetSyncProps) {
  const [state, setState] = React.useState<LoadState>({ status: "loading" })
  const [isConfirmOpen, setIsConfirmOpen] = React.useState(false)
  const [isStarting, setIsStarting] = React.useState(false)
  const [isDetailOpen, setIsDetailOpen] = React.useState(false)
  const wasRunning = React.useRef(false)
  const onSyncedRef = React.useRef(onSynced)
  React.useEffect(() => {
    onSyncedRef.current = onSynced
  }, [onSynced])

  const load = React.useCallback(async () => {
    try {
      const data = await getStoreSyncStatus()
      const running = data.runs[0]?.status === "RUNNING"
      if (wasRunning.current && !running) {
        const latest = data.runs[0]
        if (latest?.status === "SUCCESS") {
          toast.success(`Sync toko selesai: ${describeCounts(latest)}.`)
          onSyncedRef.current?.()
        } else if (latest?.status === "FAILED") {
          toast.error(`Sync toko gagal: ${latest.errorMessage ?? ""}`)
        }
      }
      wasRunning.current = running
      setState({ status: "ready", data })
    } catch (error) {
      setState({
        status: "error",
        message: errorMessage(error, "Status sync toko belum bisa dimuat."),
      })
    }
  }, [])

  React.useEffect(() => {
    // Muat di frame berikutnya: setState tidak dipanggil langsung di effect.
    const frame = requestAnimationFrame(() => void load())
    return () => cancelAnimationFrame(frame)
  }, [load])

  const latest = state.status === "ready" ? state.data.runs[0] : undefined
  const isRunning = latest?.status === "RUNNING"

  React.useEffect(() => {
    if (!isRunning) return
    const timer = setInterval(() => void load(), POLL_MS)
    return () => clearInterval(timer)
  }, [isRunning, load])

  const start = async () => {
    setIsStarting(true)
    try {
      await startStoreSync()
      wasRunning.current = true
      setIsConfirmOpen(false)
      await load()
    } catch (error) {
      toast.error(errorMessage(error, "Sync toko belum bisa dimulai."))
    } finally {
      setIsStarting(false)
    }
  }

  const data = state.status === "ready" ? state.data : null

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
        <span>Sync Google Sheet:</span>
        {state.status === "loading" ? <span>memuat...</span> : null}
        {state.status === "error" ? (
          <span className="text-destructive">{state.message}</span>
        ) : null}
        {data && !data.configured ? (
          <span>Sheet belum diatur di server</span>
        ) : null}
        {data?.configured && !latest ? <span>belum pernah jalan</span> : null}
        {isRunning && latest ? (
          <span className="flex items-center gap-1.5">
            <Loader2 className="size-3.5 animate-spin" />
            sedang berjalan sejak {formatDate(latest.startedAt)}
          </span>
        ) : null}
        {latest?.status === "FAILED" ? (
          <span className="text-destructive">
            gagal {formatDate(latest.startedAt)}: {latest.errorMessage}
          </span>
        ) : null}
        {latest?.status === "SUCCESS" ? (
          <span>
            <span className="font-medium text-foreground">
              {formatDate(latest.finishedAt ?? latest.startedAt)}
            </span>{" "}
            {describeCounts(latest)}
          </span>
        ) : null}
        {data?.configured && !data.scheduleEnabled ? (
          <span>(sync malam belum dinyalakan)</span>
        ) : null}

        {state.status === "error" ? (
          <Button
            variant="link"
            size="sm"
            onClick={() => {
              setState({ status: "loading" })
              void load()
            }}
          >
            Coba lagi
          </Button>
        ) : null}
        {latest ? (
          <Button
            variant="link"
            size="sm"
            onClick={() => setIsDetailOpen(true)}
          >
            Rincian
          </Button>
        ) : null}
        {!readOnly && data?.configured ? (
          <Button
            variant="link"
            size="sm"
            disabled={isRunning || isStarting}
            onClick={() => setIsConfirmOpen(true)}
          >
            Sinkronkan sekarang
          </Button>
        ) : null}
      </div>

      <AlertDialog
        open={isConfirmOpen}
        onOpenChange={(open) => {
          if (!isStarting) setIsConfirmOpen(open)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Sinkronkan toko dari Google Sheet?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Nama, cabang, F/R, dan koordinat toko di portal ditimpa isi Sheet,
              lalu dikirim ke modul pada sync malam modul berikutnya. Toko yang
              tidak ada di Sheet tidak diubah, hanya dilaporkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isStarting}>Batal</AlertDialogCancel>
            <AlertDialogAction
              disabled={isStarting}
              onClick={(event) => {
                // Tetap terbuka sampai sync dimulai; ditutup oleh start.
                event.preventDefault()
                void start()
              }}
            >
              {isStarting ? <Loader2 className="animate-spin" /> : null}
              Sinkronkan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {data && latest ? (
        <StoreSyncDetailDialog
          // key: setiap buka dimulai dari run terbaru.
          key={`${latest.id}-${isDetailOpen}`}
          open={isDetailOpen}
          onOpenChange={setIsDetailOpen}
          runs={data.runs}
        />
      ) : null}
    </>
  )
}

type DetailState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; run: StoreSyncRunDetailDto }

type StoreSyncDetailDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Riwayat terbaru dulu; run pertama dibuka saat dialog muncul. */
  runs: StoreSyncRunDto[]
}

function StoreSyncDetailDialog({
  open,
  onOpenChange,
  runs,
}: StoreSyncDetailDialogProps) {
  const [runId, setRunId] = React.useState(runs[0]?.id ?? "")
  const [detail, setDetail] = React.useState<DetailState>({
    status: "loading",
  })
  const [reloadKey, setReloadKey] = React.useState(0)

  React.useEffect(() => {
    if (!open || !runId) return
    let cancelled = false
    const frame = requestAnimationFrame(() => {
      setDetail({ status: "loading" })
      getStoreSyncRun(runId)
        .then((run) => {
          if (!cancelled) setDetail({ status: "ready", run })
        })
        .catch((error: unknown) => {
          if (!cancelled) {
            setDetail({
              status: "error",
              message: errorMessage(error, "Rincian sync belum bisa dimuat."),
            })
          }
        })
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [open, runId, reloadKey])

  const run = detail.status === "ready" ? detail.run : null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Rincian sync Google Sheet</DialogTitle>
          <DialogDescription>
            Sheet hanya dibaca. Toko yang tidak ada di Sheet tetap aktif dan
            hanya dilaporkan di sini.
          </DialogDescription>
        </DialogHeader>

        <div className="flex min-w-0 flex-col gap-4">
          <Select value={runId} onValueChange={setRunId}>
            <SelectTrigger className="w-full sm:w-96" aria-label="Pilih sync">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {runs.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {formatDate(item.startedAt)}, {TRIGGER_LABEL[item.trigger]},{" "}
                  {item.status === "SUCCESS"
                    ? "berhasil"
                    : item.status === "FAILED"
                      ? "gagal"
                      : "berjalan"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {detail.status === "loading" ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Memuat rincian...
            </p>
          ) : null}

          {detail.status === "error" ? (
            <Alert variant="destructive">
              <AlertTitle>Rincian gagal dimuat</AlertTitle>
              <AlertDescription>
                <div className="flex flex-col items-start gap-3">
                  <span>{detail.message}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setReloadKey((value) => value + 1)}
                  >
                    Coba lagi
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          ) : null}

          {run?.status === "FAILED" ? (
            <Alert variant="destructive">
              <AlertTitle>Sync gagal, tidak ada data yang diubah</AlertTitle>
              <AlertDescription>{run.errorMessage}</AlertDescription>
            </Alert>
          ) : null}

          {run?.status === "RUNNING" ? (
            <p className="text-sm text-muted-foreground">
              Sync ini masih berjalan. Rincian muncul setelah selesai.
            </p>
          ) : null}

          {run?.status === "SUCCESS" ? <RunDetail run={run} /> : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function RunDetail({ run }: { run: StoreSyncRunDetailDto }) {
  const fileDate = run.startedAt.slice(0, 10)

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        {formatCount(run.sheetRowCount ?? 0)} toko di Sheet:{" "}
        {describeCounts(run)}, {formatCount(run.unchangedCount)} sama.
      </p>

      <Tabs defaultValue="changes">
        <TabsList>
          <TabsTrigger value="changes">
            Perubahan ({formatCount(run.changes.length)})
          </TabsTrigger>
          <TabsTrigger value="missing">
            Tidak ada di Sheet ({formatCount(run.notInSheetCount)})
          </TabsTrigger>
          <TabsTrigger value="issues">
            Bermasalah ({formatCount(run.issueCount)})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="changes">
          <SyncList
            emptyText="Tidak ada toko yang berubah."
            savedCount={run.changes.length}
            totalCount={run.changes.length}
            onDownload={() =>
              downloadCsv(
                `sync-toko-perubahan-${fileDate}.csv`,
                ["Kode toko", "Kolom", "Sebelum", "Sesudah"],
                run.changes.map((item) => [
                  item.code,
                  FIELD_LABEL[item.field],
                  item.before,
                  item.after,
                ])
              )
            }
            head={["Kode", "Kolom", "Sebelum", "Sesudah"]}
            rows={run.changes.map((item) => ({
              key: `${item.code}-${item.field}`,
              cells: [
                item.code,
                FIELD_LABEL[item.field],
                item.before ?? "-",
                item.after ?? "-",
              ],
            }))}
          />
        </TabsContent>

        <TabsContent value="missing">
          <SyncList
            emptyText="Semua toko aktif portal ada di Sheet."
            note="Toko ini tetap aktif. Nonaktifkan lewat daftar toko bila memang sudah tutup."
            savedCount={run.notInSheet.length}
            totalCount={run.notInSheetCount}
            onDownload={() =>
              downloadCsv(
                `sync-toko-tidak-di-sheet-${fileDate}.csv`,
                ["Kode toko", "Nama toko", "Cabang", "Asal data"],
                run.notInSheet.map((item) => [
                  item.code,
                  item.name,
                  item.branchCode,
                  item.source,
                ])
              )
            }
            head={["Kode", "Nama toko", "Cabang", "Asal data"]}
            rows={run.notInSheet.map((item) => ({
              key: item.code,
              cells: [item.code, item.name, item.branchCode, item.source],
            }))}
          />
        </TabsContent>

        <TabsContent value="issues">
          <SyncList
            emptyText="Semua baris Sheet terbaca."
            note="Betulkan di Google Sheet atau tambahkan alias cabang, lalu sinkronkan lagi."
            savedCount={run.issues.length}
            totalCount={run.issueCount}
            onDownload={() =>
              downloadCsv(
                `sync-toko-bermasalah-${fileDate}.csv`,
                ["Baris Sheet", "Kode toko", "Alasan"],
                run.issues.map((item) => [item.line, item.code, item.reason])
              )
            }
            head={["Baris", "Kode", "Alasan"]}
            rows={run.issues.map((item, index) => ({
              key: `${item.line ?? "x"}-${index}`,
              cells: [
                item.line === null ? "-" : String(item.line),
                item.code ?? "-",
                item.reason,
              ],
            }))}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

type SyncListProps = {
  head: string[]
  rows: Array<{ key: string; cells: string[] }>
  emptyText: string
  note?: string
  /** Baris yang disimpan server (bisa dipotong) dan jumlah sebenarnya. */
  savedCount: number
  totalCount: number
  onDownload: () => void
}

function SyncList({
  head,
  rows,
  emptyText,
  note,
  savedCount,
  totalCount,
  onDownload,
}: SyncListProps) {
  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyText}</p>
  }

  const shown = rows.slice(0, VISIBLE_ROWS)
  const facts = [
    note,
    rows.length > VISIBLE_ROWS
      ? `Menampilkan ${formatCount(VISIBLE_ROWS)} dari ${formatCount(rows.length)} baris; unduh CSV untuk semuanya.`
      : null,
    totalCount > savedCount
      ? `Server menyimpan ${formatCount(savedCount)} dari ${formatCount(totalCount)} baris.`
      : null,
  ].filter(Boolean)

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{facts.join(" ")}</p>
        <Button variant="outline" size="sm" onClick={onDownload}>
          <Download data-icon="inline-start" />
          Unduh CSV
        </Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            {head.map((label) => (
              <TableHead key={label}>{label}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.map((row) => (
            <TableRow key={row.key}>
              {row.cells.map((cell, index) => (
                <TableCell
                  key={index}
                  className={
                    index === 0
                      ? "font-medium tabular-nums"
                      : "whitespace-normal"
                  }
                >
                  {cell}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
