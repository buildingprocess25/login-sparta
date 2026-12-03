import {
  withOpenModules,
  type SpartaLaunchableModuleId,
  type SpartaModuleDto,
} from "@sparta/shared"

import type { AppEnv } from "../../config/env"
import {
  createSessionToken,
  hashSessionToken,
} from "../../services/security/session-token"
import type { AuthUserRecord } from "../auth/auth.repository"
import { AuthError } from "../auth/auth.service"
import type { ModuleRepository, ModuleRecord } from "./modules.repository"

const LAUNCH_TOKEN_TTL_MS = 2 * 60 * 1000

export type LaunchContext = {
  ipAddress: string | null
  userAgent: string | null
}

function toModuleDto(
  module: ModuleRecord,
  user: AuthUserRecord
): SpartaModuleDto {
  return {
    id: module.id,
    name: module.name,
    shortName: module.shortName,
    description: module.description,
    colorHex: module.colorHex,
    hasAccess:
      module.isActive &&
      withOpenModules(user.access).includes(
        module.id as SpartaLaunchableModuleId
      ),
  }
}

function appendLaunchToken(callbackUrl: string, launchToken: string) {
  const url = new URL(callbackUrl)
  url.searchParams.set("token", launchToken)

  return url.toString()
}

export class ModulesService {
  private readonly repository: ModuleRepository
  private readonly env: AppEnv

  constructor(repository: ModuleRepository, env: AppEnv) {
    this.repository = repository
    this.env = env
  }

  async listForUser(user: AuthUserRecord) {
    const modules = await this.repository.listModules()

    return {
      modules: modules.map((module) => toModuleDto(module, user)),
    }
  }

  async launchModule(
    user: AuthUserRecord,
    moduleId: SpartaLaunchableModuleId,
    context: LaunchContext
  ) {
    const modules = await this.repository.listModules()
    const module = modules.find((record) => record.id === moduleId)

    if (
      !module ||
      !module.isActive ||
      !withOpenModules(user.access).includes(moduleId)
    ) {
      throw new AuthError(
        "Anda tidak memiliki akses ke modul SPARTA ini.",
        403,
        "MODULE_ACCESS_DENIED"
      )
    }

    const launchToken = createSessionToken()

    // Override callback URL for local testing without modifying production DB
    let targetCallbackUrl = module.callbackUrl
    if (moduleId === "building")
      targetCallbackUrl = this.env.SPARTA_BUILDING_CALLBACK_URL
    else if (moduleId === "maintenance")
      targetCallbackUrl = this.env.SPARTA_MAINTENANCE_CALLBACK_URL
    else if (moduleId === "energy")
      targetCallbackUrl = this.env.SPARTA_ENERGY_CALLBACK_URL
    else if (moduleId === "siaga")
      targetCallbackUrl = this.env.SPARTA_SIAGA_CALLBACK_URL
    else if (moduleId === "carbontrack")
      targetCallbackUrl = this.env.SPARTA_CARBONTRACK_CALLBACK_URL
    // Env Vendor Partnership opsional: kosong = pakai callbackUrl dari DB.
    else if (moduleId === "vendor-partnership")
      targetCallbackUrl =
        this.env.SPARTA_VENDOR_PARTNERSHIP_CALLBACK_URL ?? module.callbackUrl
    // Env Suara Cabang opsional: kosong = pakai callbackUrl dari DB.
    else if (moduleId === "suara-cabang")
      targetCallbackUrl =
        this.env.SPARTA_SUARA_CABANG_CALLBACK_URL ?? module.callbackUrl

    const redirectUrl = appendLaunchToken(targetCallbackUrl, launchToken)
    const expiresAt = new Date(Date.now() + LAUNCH_TOKEN_TTL_MS)
    const launch = await this.repository.createLaunch({
      userId: user.id,
      moduleId,
      launchTokenHash: hashSessionToken(launchToken, this.env.SESSION_SECRET),
      redirectUrl,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
      expiresAt,
    })

    await this.repository.createAuditEvent({
      action: "MODULE_LAUNCHED",
      entityType: "ModuleLaunch",
      entityId: launch.id,
      actorUserId: user.id,
      metadata: { moduleId },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    })

    return {
      moduleId,
      redirectUrl,
      expiresAt,
    }
  }
}
