import { PasswordState, Prisma, UserRole, UserStatus } from "@prisma/client"
import type { PrismaClient } from "@prisma/client"
import type { SpartaLaunchableModuleId } from "@sparta/shared"

import { prisma } from "../../db/prisma"
import { AuthError } from "../auth/auth.service"
import { normalizeBranchAlias } from "../master/branch-alias"
import {
  publicModuleIdByPrismaId,
  toPrismaModuleId,
} from "../modules/modules.repository"

/**
 * Email atau NIK yang sudah dipakai user lain: tanpa ini Prisma melempar
 * P2002 dan API membalas 500 "Request SPARTA API gagal." (dilaporkan user
 * 2026-12-02 saat menambah user dengan email yang sudah terdaftar).
 */
function rethrowUniqueViolation(error: unknown): never {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    const target = String(error.meta?.target ?? "")
    if (target.includes("employeeId")) {
      throw new AuthError(
        "NIK ini sudah dipakai user lain.",
        409,
        "USER_EMPLOYEE_ID_TAKEN"
      )
    }
    if (target.includes("email")) {
      throw new AuthError(
        "Email ini sudah dipakai user lain.",
        409,
        "USER_EMAIL_TAKEN"
      )
    }
  }
  throw error
}

export type UserListRecord = {
  id: string
  email: string
  employeeId: string | null
  fullName: string
  branchCode: string
  branchName: string
  validBranchNames: string[]
  role: keyof typeof UserRole
  status: keyof typeof UserStatus
  passwordState: keyof typeof PasswordState
  lastLoginAt: Date | null
  createdAt: Date
  modules: Array<{
    moduleId: SpartaLaunchableModuleId
    role: string
    isActive: boolean
  }>
}

export type CreateUserInput = {
  email: string
  employeeId: string | null
  fullName: string
  branchCode: string
  branchName: string
  validBranchNames?: string[]
  role: keyof typeof UserRole
  // When set, the user is created with this hash and must change it on
  // first login (RESET_REQUIRED) instead of using the branch name.
  initialPasswordHash?: string
  modules: Array<{
    moduleId: SpartaLaunchableModuleId
    role: string
  }>
}

export type UpdateUserInput = {
  email?: string
  employeeId?: string | null
  fullName?: string
  branchCode?: string
  branchName?: string
  validBranchNames?: string[]
  role?: keyof typeof UserRole
  status?: keyof typeof UserStatus
}

export type UsersRepository = {
  listUsers(): Promise<UserListRecord[]>
  findUserById(userId: string): Promise<UserListRecord | null>
  findUserByEmail(email: string): Promise<UserListRecord | null>
  createUser(
    input: CreateUserInput,
    actorUserId: string | null
  ): Promise<UserListRecord>
  updateUser(
    userId: string,
    input: UpdateUserInput,
    actorUserId: string | null
  ): Promise<void>
  grantModuleAccess(
    userId: string,
    moduleId: SpartaLaunchableModuleId,
    role: string,
    actorUserId: string | null
  ): Promise<void>
  revokeModuleAccess(
    userId: string,
    moduleId: SpartaLaunchableModuleId,
    actorUserId: string | null
  ): Promise<void>
  createAuditEvent(input: {
    action: string
    entityType: string
    entityId: string
    actorUserId?: string | null
    metadata?: Prisma.InputJsonValue
  }): Promise<void>
}

type PrismaUserRecord = NonNullable<
  Awaited<ReturnType<PrismaUsersRepository["findPrismaUserById"]>>
>

function mapUserRecord(user: PrismaUserRecord): UserListRecord {
  return {
    id: user.id,
    email: user.email,
    employeeId: user.employeeId,
    fullName: user.fullName,
    branchCode: user.branch.code,
    branchName: user.branch.name,
    validBranchNames: user.validBranchNames,
    role: user.role,
    status: user.status,
    passwordState: user.passwordState,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    modules: user.accesses.map((access) => ({
      moduleId: publicModuleIdByPrismaId[
        access.moduleId
      ] as SpartaLaunchableModuleId,
      role: access.role,
      isActive: access.isActive,
    })),
  }
}

export class PrismaUsersRepository implements UsersRepository {
  private readonly client: PrismaClient

  constructor(client: PrismaClient = prisma) {
    this.client = client
  }

  async findPrismaUserById(userId: string) {
    return this.client.user.findUnique({
      where: { id: userId },
      include: {
        branch: true,
        accesses: { include: { module: true } },
      },
    })
  }

  async listUsers() {
    const users = await this.client.user.findMany({
      include: {
        branch: true,
        accesses: { include: { module: true } },
      },
      orderBy: { createdAt: "desc" },
    })

    return users.map(mapUserRecord)
  }

  async findUserById(userId: string) {
    const user = await this.findPrismaUserById(userId)
    return user ? mapUserRecord(user) : null
  }

  async findPrismaUserByEmail(email: string) {
    return this.client.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        branch: true,
        accesses: { include: { module: true } },
      },
    })
  }

  async findUserByEmail(email: string) {
    const user = await this.findPrismaUserByEmail(email)
    return user ? mapUserRecord(user) : null
  }

  /**
   * Cari cabang resmi untuk kode/nama dari input: kode persis, lalu alias
   * (kode atau nama lama yang pernah dipetakan admin). Kalau tetap tidak ada,
   * cabang baru dibuat seperti perilaku lama agar sync modul tidak gagal;
   * cabang ini dirapikan lewat alias di Fase 2.
   */
  private async resolveBranch(code: string, name: string) {
    // Urutan: kode persis yang aktif, lalu alias, lalu kode persis yang sudah
    // nonaktif. Setelah konversi ke kode Alfamart, kode lama (mis. CIKOKOL)
    // tetap ada sebagai cabang nonaktif sekaligus alias cabang baru (KZ01);
    // alias harus menang agar user masuk ke cabang yang aktif.
    const exact = await this.client.branch.findUnique({ where: { code } })
    if (exact?.isActive) return exact

    const aliases = [
      ...new Set([normalizeBranchAlias(code), normalizeBranchAlias(name)]),
    ]
    const alias = await this.client.branchAlias.findFirst({
      where: { alias: { in: aliases } },
      include: { branch: true },
    })
    if (alias) return alias.branch
    if (exact) return exact

    return this.client.branch.create({ data: { code, name } })
  }

  async createUser(input: CreateUserInput, actorUserId: string | null) {
    const branch = await this.resolveBranch(input.branchCode, input.branchName)

    const user = await this.client.user
      .create({
        data: {
          email: input.email,
          employeeId: input.employeeId,
          fullName: input.fullName,
          branchId: branch.id,
          validBranchNames: input.validBranchNames || [],
          role: UserRole[input.role],
          passwordHash: input.initialPasswordHash ?? null,
          passwordState: input.initialPasswordHash
            ? PasswordState.RESET_REQUIRED
            : PasswordState.BRANCH_DEFAULT,
          status: UserStatus.ACTIVE,
          accesses: {
            create: input.modules.map((mod) => ({
              moduleId: toPrismaModuleId(mod.moduleId),
              role: mod.role,
              isActive: true,
              grantedByUserId: actorUserId,
            })),
          },
        },
        include: {
          branch: true,
          accesses: { include: { module: true } },
        },
      })
      .catch(rethrowUniqueViolation)

    await this.createAuditEvent({
      action: "USER_CREATED",
      entityType: "User",
      entityId: user.id,
      actorUserId,
      metadata: { email: user.email, fullName: user.fullName },
    })

    return mapUserRecord(user)
  }

  async updateUser(
    userId: string,
    input: UpdateUserInput,
    actorUserId: string | null
  ) {
    const data: Prisma.UserUpdateInput = {}

    if (input.email !== undefined) data.email = input.email
    if (input.employeeId !== undefined) data.employeeId = input.employeeId
    if (input.fullName !== undefined) data.fullName = input.fullName
    if (input.validBranchNames !== undefined)
      data.validBranchNames = input.validBranchNames
    if (input.role !== undefined) data.role = UserRole[input.role]
    if (input.status !== undefined) data.status = UserStatus[input.status]

    if (input.branchCode !== undefined && input.branchName !== undefined) {
      const branch = await this.resolveBranch(
        input.branchCode,
        input.branchName
      )

      data.branch = { connect: { id: branch.id } }
    }

    await this.client.user
      .update({
        where: { id: userId },
        data,
      })
      .catch(rethrowUniqueViolation)

    await this.createAuditEvent({
      action: "USER_UPDATED",
      entityType: "User",
      entityId: userId,
      actorUserId,
      metadata: input as Prisma.InputJsonObject,
    })
  }

  async grantModuleAccess(
    userId: string,
    moduleId: SpartaLaunchableModuleId,
    role: string,
    actorUserId: string | null
  ) {
    await this.client.userModuleAccess.upsert({
      where: {
        userId_moduleId: {
          userId,
          moduleId: toPrismaModuleId(moduleId),
        },
      },
      update: {
        role,
        isActive: true,
        revokedAt: null,
        grantedByUserId: actorUserId,
        grantedAt: new Date(),
      },
      create: {
        userId,
        moduleId: toPrismaModuleId(moduleId),
        role,
        isActive: true,
        grantedByUserId: actorUserId,
      },
    })

    await this.createAuditEvent({
      action: "MODULE_ACCESS_GRANTED",
      entityType: "UserModuleAccess",
      entityId: `${userId}:${moduleId}`,
      actorUserId,
      metadata: { userId, moduleId, role },
    })
  }

  async revokeModuleAccess(
    userId: string,
    moduleId: SpartaLaunchableModuleId,
    actorUserId: string | null
  ) {
    await this.client.userModuleAccess.updateMany({
      where: {
        userId,
        moduleId: toPrismaModuleId(moduleId),
      },
      data: {
        isActive: false,
        revokedAt: new Date(),
      },
    })

    await this.createAuditEvent({
      action: "MODULE_ACCESS_REVOKED",
      entityType: "UserModuleAccess",
      entityId: `${userId}:${moduleId}`,
      actorUserId,
      metadata: { userId, moduleId },
    })
  }

  async createAuditEvent(input: {
    action: string
    entityType: string
    entityId: string
    actorUserId?: string | null
    metadata?: Prisma.InputJsonValue
  }) {
    await this.client.auditEvent.create({
      data: {
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        actorUserId: input.actorUserId || null,
        metadata: input.metadata,
      },
    })
  }
}
