import { createSign } from "node:crypto"

import type { AppEnv } from "../../config/env"

// Dipindah dari CarbonTrack (src/lib/stores/storeSheet.ts). Scope
// spreadsheets.readonly: sync tidak mungkin mengubah Sheet.
const READONLY_SCOPE = "https://www.googleapis.com/auth/spreadsheets.readonly"
const TOKEN_URL = "https://oauth2.googleapis.com/token"
const DEFAULT_RANGE = "Sheet1"
const REQUEST_TIMEOUT_MS = 30_000

const HEADER_ALIASES = {
  code: ["kode toko", "kode", "store code", "kd toko"],
  name: ["nama toko", "nama", "store name"],
  branch: ["branch", "cabang"],
  ownership: ["f/r", "r/f", "reguler/franchise", "tipe toko"],
  coordinate: ["titik koordinat", "koordinat"],
} as const

type Column = keyof typeof HEADER_ALIASES

// Portal butuh cabang untuk setiap toko (CarbonTrack tidak).
const REQUIRED_LABEL = { name: "Nama Toko", branch: "Cabang" } as const

// Batas longgar di sekitar Indonesia; di luar itu dianggap salah ketik.
const LAT_RANGE = [-12, 7] as const
const LNG_RANGE = [94, 142] as const

export class StoreSheetAccessError extends Error {}

export type StoreSheetConfig = {
  spreadsheetId: string
  range: string
  clientId: string
  clientSecret: string
  refreshToken: string
  serviceAccountEmail: string
  privateKey: string
  apiKey: string
}

export function storeSheetConfig(env: AppEnv): StoreSheetConfig {
  const value = (raw: string | undefined) => (raw ?? "").trim()
  return {
    spreadsheetId: value(env.GOOGLE_STORE_SPREADSHEET_ID),
    range: value(env.GOOGLE_STORE_SHEET_RANGE) || DEFAULT_RANGE,
    clientId: value(env.GOOGLE_STORE_CLIENT_ID),
    clientSecret: value(env.GOOGLE_STORE_CLIENT_SECRET),
    refreshToken: value(env.GOOGLE_STORE_REFRESH_TOKEN),
    serviceAccountEmail: value(env.GOOGLE_STORE_SERVICE_ACCOUNT_EMAIL),
    // Panel hosting menyimpan PEM dalam satu baris dengan "\n" literal.
    privateKey: (env.GOOGLE_STORE_SERVICE_ACCOUNT_PRIVATE_KEY ?? "")
      .replace(/\\n/g, "\n")
      .trim(),
    apiKey: value(env.GOOGLE_STORE_API_KEY),
  }
}

export function isStoreSheetConfigured(config: StoreSheetConfig) {
  const hasOAuth = Boolean(
    config.clientId && config.clientSecret && config.refreshToken
  )
  const hasServiceAccount = Boolean(
    config.serviceAccountEmail && config.privateKey
  )
  return Boolean(
    config.spreadsheetId && (hasOAuth || hasServiceAccount || config.apiKey)
  )
}

async function requestToken(
  body: Record<string, string>,
  fetchImpl: typeof fetch,
  label: string
) {
  const response = await fetchImpl(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
  const data = (await response.json().catch(() => ({}))) as {
    access_token?: string
    error?: string
    error_description?: string
  }
  if (!response.ok || !data.access_token) {
    throw new StoreSheetAccessError(
      `Login ${label} Google ditolak (${data.error_description || data.error || `HTTP ${response.status}`}).`
    )
  }
  return data.access_token
}

function fetchServiceAccountToken(
  config: StoreSheetConfig,
  fetchImpl: typeof fetch
) {
  const now = Math.floor(Date.now() / 1000)
  const encode = (value: object) =>
    Buffer.from(JSON.stringify(value)).toString("base64url")
  const header = encode({ alg: "RS256", typ: "JWT" })
  const claims = encode({
    iss: config.serviceAccountEmail,
    scope: READONLY_SCOPE,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  })
  let signature: string
  try {
    signature = createSign("RSA-SHA256")
      .update(`${header}.${claims}`)
      .sign(config.privateKey, "base64url")
  } catch {
    throw new StoreSheetAccessError(
      'GOOGLE_STORE_SERVICE_ACCOUNT_PRIVATE_KEY tidak valid. Salin nilai "private_key" dari file JSON service account apa adanya.'
    )
  }
  return requestToken(
    {
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${header}.${claims}.${signature}`,
    },
    fetchImpl,
    "service account"
  )
}

/** Isi Sheet sebagai baris berisi teks sel. */
export async function fetchStoreSheetRows(
  config: StoreSheetConfig,
  fetchImpl: typeof fetch = fetch
): Promise<string[][]> {
  if (!config.spreadsheetId) {
    throw new StoreSheetAccessError(
      "GOOGLE_STORE_SPREADSHEET_ID belum diisi di env server."
    )
  }

  const url = new URL(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(config.spreadsheetId)}/values/${encodeURIComponent(config.range)}`
  )
  url.searchParams.set("majorDimension", "ROWS")
  url.searchParams.set("valueRenderOption", "FORMATTED_VALUE")

  const headers: Record<string, string> = {}
  if (config.clientId && config.clientSecret && config.refreshToken) {
    // Refresh token bisa membawa scope lebih luas; meminta scope readonly
    // mempersempit access token ini menjadi baca saja.
    const token = await requestToken(
      {
        client_id: config.clientId,
        client_secret: config.clientSecret,
        refresh_token: config.refreshToken,
        grant_type: "refresh_token",
        scope: READONLY_SCOPE,
      },
      fetchImpl,
      "OAuth"
    )
    headers.Authorization = `Bearer ${token}`
  } else if (config.serviceAccountEmail && config.privateKey) {
    headers.Authorization = `Bearer ${await fetchServiceAccountToken(config, fetchImpl)}`
  } else if (config.apiKey) {
    url.searchParams.set("key", config.apiKey)
  } else {
    throw new StoreSheetAccessError(
      "Kredensial Google untuk Sheet toko belum diisi (GOOGLE_STORE_CLIENT_ID, GOOGLE_STORE_CLIENT_SECRET, GOOGLE_STORE_REFRESH_TOKEN)."
    )
  }

  const response = await fetchImpl(url, {
    headers,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
  const data = (await response.json().catch(() => ({}))) as {
    values?: unknown[][]
    error?: { message?: string }
  }
  if (response.status === 401 || response.status === 403) {
    const who = config.refreshToken
      ? "akun Google pemilik GOOGLE_STORE_REFRESH_TOKEN"
      : config.serviceAccountEmail || "API key ini"
    throw new StoreSheetAccessError(
      `Google menolak akses ke Sheet. Bagikan Sheet ke ${who} sebagai Viewer. (${data.error?.message || `HTTP ${response.status}`})`
    )
  }
  if (response.status === 404) {
    throw new StoreSheetAccessError(
      "Spreadsheet tidak ditemukan. Periksa GOOGLE_STORE_SPREADSHEET_ID."
    )
  }
  if (response.status === 400) {
    throw new StoreSheetAccessError(
      `Range "${config.range}" tidak valid. Periksa GOOGLE_STORE_SHEET_RANGE, contoh: 'Sheet 1'!A:E. (${data.error?.message || "HTTP 400"})`
    )
  }
  if (!response.ok) {
    throw new StoreSheetAccessError(
      `Google Sheets API merespons HTTP ${response.status}.`
    )
  }
  return (data.values ?? []).map((row) => row.map((cell) => String(cell ?? "")))
}

export type SheetStore = {
  /** Nomor baris di Sheet (mulai 1), untuk laporan. */
  line: number
  code: string
  name: string
  /** Teks cabang apa adanya (huruf besar); dipetakan lewat kode/alias. */
  branch: string
  /** "R", "F", atau "" bila kolom F/R tidak ada. */
  ownership: string
  latitude: number | null
  longitude: number | null
}

export type SheetIssue = {
  line: number | null
  code: string | null
  reason: string
}

function parseCoordinate(value: string) {
  const parts = value
    .trim()
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map(Number)
  if (parts.length !== 2 || parts.some(Number.isNaN)) return null
  const [latitude, longitude] = parts
  const inRange =
    latitude >= LAT_RANGE[0] &&
    latitude <= LAT_RANGE[1] &&
    longitude >= LNG_RANGE[0] &&
    longitude <= LNG_RANGE[1]
  return inRange ? { latitude, longitude } : null
}

/**
 * Ubah baris Sheet menjadi toko. Baris yang tidak bisa dipakai dikembalikan di
 * `issues` beserta alasannya, supaya admin tahu apa yang harus dibetulkan di Sheet.
 */
export function parseStoreRows(table: string[][], range = "") {
  const normalized = (cell: string) =>
    String(cell ?? "")
      .replace(/^﻿/, "")
      .trim()
      .toLowerCase()
  const headerIndex = table.findIndex((cells) =>
    cells.some((cell) =>
      (HEADER_ALIASES.code as readonly string[]).includes(normalized(cell))
    )
  )
  if (headerIndex === -1) {
    throw new StoreSheetAccessError(
      `Kolom "Kode Toko" tidak ditemukan di range ${range || "Sheet"}.`
    )
  }

  const header = table[headerIndex].map(normalized)
  const column = Object.fromEntries(
    (Object.keys(HEADER_ALIASES) as Column[]).map((key) => [
      key,
      header.findIndex((cell) =>
        (HEADER_ALIASES[key] as readonly string[]).includes(cell)
      ),
    ])
  ) as Record<Column, number>
  const missing = (["name", "branch"] as const).filter(
    (key) => column[key] === -1
  )
  if (missing.length) {
    throw new StoreSheetAccessError(
      `Kolom wajib tidak ditemukan: ${missing.map((key) => REQUIRED_LABEL[key]).join(", ")}. Kolom yang terbaca: ${table[headerIndex].join(", ")}. Perluas GOOGLE_STORE_SHEET_RANGE supaya kolom itu ikut terbaca.`
    )
  }

  const stores: SheetStore[] = []
  const issues: SheetIssue[] = []
  const seen = new Set<string>()
  const hasOwnership = column.ownership !== -1

  table.slice(headerIndex + 1).forEach((cells, offset) => {
    const line = headerIndex + offset + 2
    const get = (key: Column) =>
      column[key] === -1 ? "" : String(cells[column[key]] ?? "").trim()
    if (cells.every((cell) => !String(cell).trim())) return

    const code = get("code").toUpperCase()
    const ownership = get("ownership").toUpperCase()
    if (!code) {
      issues.push({ line, code: null, reason: "Kode Toko kosong" })
      return
    }
    if (seen.has(code)) {
      issues.push({ line, code, reason: "Kode Toko ganda" })
      return
    }
    if (hasOwnership && !["R", "F"].includes(ownership)) {
      issues.push({
        line,
        code,
        reason: `F/R tidak dikenal: "${get("ownership")}"`,
      })
      return
    }
    if (!get("name")) {
      issues.push({ line, code, reason: "Nama Toko kosong" })
      return
    }

    seen.add(code)
    const coordinate = parseCoordinate(get("coordinate"))
    stores.push({
      line,
      code,
      name: get("name"),
      branch: get("branch").toUpperCase(),
      ownership,
      latitude: coordinate?.latitude ?? null,
      longitude: coordinate?.longitude ?? null,
    })
  })

  return { stores, issues }
}
