import {
  SPARTA_MASTER_DATA_ROLES,
  type ApiSuccess,
  type MasterAreaAdminDto,
  type MasterBranchAdminDto,
  type MasterStoreAdminDto,
  type MasterStoreListMeta,
  type MasterStoreStatusFilter,
  type SpartaModuleId,
  type StoreBrandAdminDto,
  type StoreSyncRunDetailDto,
  type StoreSyncRunDto,
  type StoreSyncStatusDto,
} from "@sparta/shared"

import { apiFetch } from "@/lib/api-client"
import type { SpartaSession } from "@/lib/sparta-auth"

export type MasterBranch = MasterBranchAdminDto
export type MasterArea = MasterAreaAdminDto
export type MasterStore = MasterStoreAdminDto
export type MasterStoreMeta = MasterStoreListMeta
export type StoreBrand = StoreBrandAdminDto

export const STORE_OWNERSHIP_LABEL: Record<string, string> = {
  REGULAR: "Reguler",
  FRANCHISE: "Waralaba",
  UNKNOWN: "Belum diketahui",
}

export type StoreListParams = {
  q: string
  branchCode: string | null
  brand: string | null
  status: MasterStoreStatusFilter
  page: number
  pageSize: number
}

export type StoreFormInput = {
  name: string
  branchCode: string
  subArea: string | null
  brand: string | null
  ownershipType: string | null
}

export type BranchFormInput = {
  name: string
  address: string | null
  areaCode: string | null
}

/** Edit Data Master hanya untuk SYSTEM_ADMIN dan MASTER_ADMIN. */
export function canEditMasterData(session: SpartaSession | null | undefined) {
  return Boolean(session && SPARTA_MASTER_DATA_ROLES.includes(session.role))
}

/** Lihat Data Master: role master data atau admin modul (hanya baca). */
export function canViewMasterData(session: SpartaSession | null | undefined) {
  return Boolean(
    session &&
    (canEditMasterData(session) || (session.adminModules?.length ?? 0) > 0)
  )
}

/**
 * Kode yang tidak memenuhi pola baku (berisi spasi, huruf kecil, atau sama
 * dengan namanya) biasanya dibuat otomatis oleh sync modul lama dan perlu
 * dirapikan lewat alias.
 */
export function isNonStandardCode(branch: Pick<MasterBranch, "code" | "name">) {
  return (
    !/^[A-Z0-9_-]{2,20}$/.test(branch.code) ||
    branch.code === branch.name.toUpperCase()
  )
}

const base = "/v1/admin/master"

function path(...segments: string[]) {
  return [base, ...segments.map(encodeURIComponent)].join("/")
}

export async function listMasterBranches() {
  const result = await apiFetch<ApiSuccess<MasterBranch[]>>(path("branches"))
  return result.data
}

export async function listMasterAreas() {
  const result = await apiFetch<ApiSuccess<MasterArea[]>>(path("areas"))
  return result.data
}

export async function createMasterBranch(
  input: BranchFormInput & { code: string }
) {
  await apiFetch(path("branches"), {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export async function updateMasterBranch(
  code: string,
  patch: Partial<BranchFormInput> & { isActive?: boolean }
) {
  await apiFetch(path("branches", code), {
    method: "PATCH",
    body: JSON.stringify(patch),
  })
}

export async function addMasterBranchAlias(code: string, alias: string) {
  await apiFetch(path("branches", code, "aliases"), {
    method: "POST",
    body: JSON.stringify({ alias }),
  })
}

export async function removeMasterBranchAlias(code: string, aliasId: string) {
  await apiFetch(path("branches", code, "aliases", aliasId), {
    method: "DELETE",
  })
}

export async function createMasterArea(input: { code: string; name: string }) {
  await apiFetch(path("areas"), {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export async function updateMasterArea(
  code: string,
  patch: { name?: string; isActive?: boolean }
) {
  await apiFetch(path("areas", code), {
    method: "PATCH",
    body: JSON.stringify(patch),
  })
}

export async function listMasterStores(params: StoreListParams) {
  const search = new URLSearchParams({
    status: params.status,
    page: String(params.page),
    pageSize: String(params.pageSize),
  })
  if (params.q.trim()) search.set("q", params.q.trim())
  if (params.branchCode) search.set("branchCode", params.branchCode)
  if (params.brand) search.set("brand", params.brand)
  return apiFetch<{ data: MasterStore[]; meta: MasterStoreMeta }>(
    `${path("stores")}?${search.toString()}`
  )
}

export async function createMasterStore(
  input: StoreFormInput & { code: string }
) {
  await apiFetch(path("stores"), {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export async function updateMasterStore(
  code: string,
  patch: Partial<StoreFormInput> & { isActive?: boolean }
) {
  await apiFetch(path("stores", code), {
    method: "PATCH",
    body: JSON.stringify(patch),
  })
}

export async function listStoreBrands() {
  const result = await apiFetch<ApiSuccess<StoreBrand[]>>(path("store-brands"))
  return result.data
}

export async function getStoreSyncStatus() {
  const result = await apiFetch<ApiSuccess<StoreSyncStatusDto>>(
    path("store-sync")
  )
  return result.data
}

export async function getStoreSyncRun(id: string) {
  const result = await apiFetch<ApiSuccess<StoreSyncRunDetailDto>>(
    path("store-sync", id)
  )
  return result.data
}

/** Mulai sync dari Google Sheet; hasilnya dipantau lewat getStoreSyncStatus. */
export async function startStoreSync() {
  const result = await apiFetch<ApiSuccess<StoreSyncRunDto>>(
    path("store-sync"),
    { method: "POST" }
  )
  return result.data
}

export async function setStoreBrandModules(
  code: string,
  moduleIds: SpartaModuleId[]
) {
  await apiFetch(path("store-brands", code), {
    method: "PUT",
    body: JSON.stringify({ moduleIds }),
  })
}
