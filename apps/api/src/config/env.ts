import { existsSync } from "node:fs"
import path from "node:path"

import { config } from "dotenv"
import { z } from "zod"

function loadEnvironmentFile() {
  if (process.env.NODE_ENV === "test") {
    return
  }

  const envFile =
    process.env.SPARTA_API_ENV_FILE ??
    (process.env.NODE_ENV === "production"
      ? ".env.production"
      : ".env.development")
  const envPath = path.resolve(process.cwd(), envFile)

  if (existsSync(envPath)) {
    config({ path: envPath, override: false })
  }
}

loadEnvironmentFile()

const provisioningSecret = z
  .string()
  .min(32, "Secret provisioning minimal 32 karakter")
  .optional()

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(10000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  SESSION_SECRET: z
    .string()
    .min(32, "SESSION_SECRET must be at least 32 characters"),
  OTP_PEPPER: z.string().min(32, "OTP_PEPPER must be at least 32 characters"),
  CORS_ORIGINS: z
    .string()
    .min(1, "CORS_ORIGINS is required")
    .transform((value) =>
      value
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
    ),
  GOOGLE_CLIENT_ID: z.string().min(1, "GOOGLE_CLIENT_ID is required"),
  GOOGLE_CLIENT_SECRET: z.string().min(1, "GOOGLE_CLIENT_SECRET is required"),
  GOOGLE_REFRESH_TOKEN: z.string().min(1, "GOOGLE_REFRESH_TOKEN is required"),
  GMAIL_USER: z.string().email("GMAIL_USER must be a valid email"),
  SPARTA_BUILDING_CALLBACK_URL: z
    .string()
    .url("SPARTA_BUILDING_CALLBACK_URL must be a valid URL"),
  SPARTA_MAINTENANCE_CALLBACK_URL: z
    .string()
    .url("SPARTA_MAINTENANCE_CALLBACK_URL must be a valid URL"),
  SPARTA_ENERGY_CALLBACK_URL: z
    .string()
    .url("SPARTA_ENERGY_CALLBACK_URL must be a valid URL"),
  SPARTA_SIAGA_CALLBACK_URL: z
    .string()
    .url("SPARTA_SIAGA_CALLBACK_URL must be a valid URL"),
  SPARTA_CARBONTRACK_CALLBACK_URL: z
    .string()
    .url("SPARTA_CARBONTRACK_CALLBACK_URL must be a valid URL"),
  // Opsional: portal produksi belum mengisinya. Kosong = launch memakai
  // AppModule.callbackUrl dari database.
  SPARTA_VENDOR_PARTNERSHIP_CALLBACK_URL: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z
      .string()
      .url("SPARTA_VENDOR_PARTNERSHIP_CALLBACK_URL must be a valid URL")
      .optional()
  ),
  // Opsional: kosong = launch memakai AppModule.callbackUrl dari database.
  SPARTA_SUARA_CABANG_CALLBACK_URL: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z
      .string()
      .url("SPARTA_SUARA_CABANG_CALLBACK_URL must be a valid URL")
      .optional()
  ),
  SPARTA_INTERNAL_API_KEY: z
    .string()
    .min(1, "SPARTA_INTERNAL_API_KEY is required")
    .default("sparta-internal-sync-key-2026"),
  SPARTA_MASTER_PASSWORD: z.string().optional(),
  // Initial password for users created via POST /v1/admin/users/sync.
  // When unset, new sync users fall back to BRANCH_DEFAULT (branch name).
  SPARTA_SYNC_DEFAULT_PASSWORD: z
    .string()
    .min(8, "SPARTA_SYNC_DEFAULT_PASSWORD must be at least 8 characters")
    .optional(),
  // Fase 2B: worker pengirim event provisioning ke modul. Mati secara bawaan;
  // event tetap dicatat di outbox dan dikirim setelah worker dinyalakan.
  SPARTA_PROVISIONING_WORKER_ENABLED: z.enum(["true", "false"]).optional(),
  // Secret HMAC per modul, sama dengan yang disimpan modul penerima.
  SPARTA_PROVISIONING_SECRET_BUILDING: provisioningSecret,
  SPARTA_PROVISIONING_SECRET_MAINTENANCE: provisioningSecret,
  SPARTA_PROVISIONING_SECRET_ENERGY: provisioningSecret,
  SPARTA_PROVISIONING_SECRET_SIAGA: provisioningSecret,
  SPARTA_PROVISIONING_SECRET_CARBONTRACK: provisioningSecret,
  SPARTA_PROVISIONING_SECRET_VENDOR_PARTNERSHIP: provisioningSecret,
  SPARTA_PROVISIONING_SECRET_SUARA_CABANG: provisioningSecret,
  // Kunci privat RSA (PEM) untuk membuka password tersegel dari browser.
  // Wajib sama di semua instance bila API berjalan lebih dari satu instance;
  // kosong = dibuat otomatis saat start (cukup untuk satu instance).
  SPARTA_CREDENTIAL_PRIVATE_KEY: z.string().optional(),
  // Fase 3: sync master Toko dari Google Sheet (hanya baca). Nilainya sama
  // dengan yang dipakai CarbonTrack, tetapi berawalan GOOGLE_STORE_ karena
  // GOOGLE_CLIENT_ID/SECRET/REFRESH_TOKEN di portal dipakai Gmail OTP.
  // Sync malam mati secara bawaan; nyalakan di SATU instance saja.
  SPARTA_STORE_SHEET_SYNC_ENABLED: z.enum(["true", "false"]).optional(),
  GOOGLE_STORE_SPREADSHEET_ID: z.string().optional(),
  GOOGLE_STORE_SHEET_RANGE: z.string().optional(),
  GOOGLE_STORE_CLIENT_ID: z.string().optional(),
  GOOGLE_STORE_CLIENT_SECRET: z.string().optional(),
  GOOGLE_STORE_REFRESH_TOKEN: z.string().optional(),
  GOOGLE_STORE_SERVICE_ACCOUNT_EMAIL: z.string().optional(),
  GOOGLE_STORE_SERVICE_ACCOUNT_PRIVATE_KEY: z.string().optional(),
  GOOGLE_STORE_API_KEY: z.string().optional(),
})

export type AppEnv = z.infer<typeof envSchema>

export function loadEnv(source: NodeJS.ProcessEnv = process.env): AppEnv {
  const result = envSchema.safeParse(source)

  if (!result.success) {
    const message = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ")

    throw new Error(`Invalid SPARTA API environment: ${message}`)
  }

  return result.data
}
