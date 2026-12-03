import type { SpartaLaunchableModuleId } from "@sparta/shared"
import request from "supertest"
import { beforeEach, describe, expect, it } from "vitest"

import { createApp } from "../../app"
import { toPrismaModuleId, toPublicModuleId } from "./modules.repository"
import type { AppEnv } from "../../config/env"
import type {
  AuthRepository,
  AuthSessionRecord,
  AuthUserRecord,
  CreateSessionInput,
} from "../auth/auth.repository"

const testEnv = {
  NODE_ENV: "test",
  PORT: 10000,
  DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/sparta_login",
  SESSION_SECRET: "test-session-secret-minimum-32-characters",
  OTP_PEPPER: "test-otp-pepper-minimum-32-characters",
  CORS_ORIGINS: ["http://localhost:5173"],
  GOOGLE_CLIENT_ID: "google-client-id",
  GOOGLE_CLIENT_SECRET: "google-client-secret",
  GOOGLE_REFRESH_TOKEN: "google-refresh-token",
  GMAIL_USER: "no-reply@sparta.local",
  SPARTA_BUILDING_CALLBACK_URL:
    "https://building.sparta.local/auth/sso/callback",
  SPARTA_MAINTENANCE_CALLBACK_URL:
    "https://maintenance.sparta.local/auth/sso/callback",
  SPARTA_ENERGY_CALLBACK_URL: "https://energy.sparta.local/auth/sso/callback",
  SPARTA_SIAGA_CALLBACK_URL:
    "https://siaga.sparta-alfamart.web.id/auth/sso/callback",
  SPARTA_CARBONTRACK_CALLBACK_URL:
    "https://grk.sparta-alfamart.web.id/api/auth/sso/callback",
  SPARTA_INTERNAL_API_KEY: "test-internal-api-key",
} satisfies AppEnv

type ModuleRecord = {
  id: SpartaLaunchableModuleId
  name: string
  shortName: string
  description: string
  callbackUrl: string
  colorHex: string
  isActive: boolean
  sortOrder: number
}

type ModuleLaunchInput = {
  userId: string
  moduleId: SpartaLaunchableModuleId
  launchTokenHash: string
  redirectUrl: string
  ipAddress: string | null
  userAgent: string | null
  expiresAt: Date
}

class InMemoryAuthRepository implements AuthRepository {
  users = new Map<string, AuthUserRecord>()
  sessions = new Map<string, AuthSessionRecord>()

  async findUserByEmail(email: string) {
    return this.users.get(email.toLowerCase()) ?? null
  }

  async findUserById(userId: string) {
    return (
      [...this.users.values()].find((record) => record.id === userId) ?? null
    )
  }

  async updateSuccessfulLogin(userId: string, lastLoginAt: Date) {
    const user = [...this.users.values()].find((record) => record.id === userId)

    if (user) {
      user.failedLoginCount = 0
      user.lastLoginAt = lastLoginAt
    }
  }

  async incrementFailedLogin(userId: string) {
    const user = [...this.users.values()].find((record) => record.id === userId)

    if (user) {
      user.failedLoginCount += 1
    }
  }

  async createSession(input: CreateSessionInput) {
    const user = [...this.users.values()].find(
      (record) => record.id === input.userId
    )

    if (!user) {
      throw new Error(`Missing test user ${input.userId}`)
    }

    const session: AuthSessionRecord = {
      ...input,
      id: `session-${this.sessions.size + 1}`,
      revokedAt: null,
      user,
    }

    this.sessions.set(session.tokenHash, session)

    return session
  }

  async findSessionByTokenHash(tokenHash: string) {
    const session = this.sessions.get(tokenHash)

    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
      return null
    }

    return session
  }

  async revokeSession(sessionId: string, revokedAt: Date) {
    for (const session of this.sessions.values()) {
      if (session.id === sessionId) {
        session.revokedAt = revokedAt
      }
    }
  }
}

class InMemoryModuleRepository {
  modules = new Map<SpartaLaunchableModuleId, ModuleRecord>()
  launches: Array<ModuleLaunchInput & { id: string; consumedAt: Date | null }> =
    []
  auditEvents: Array<{
    action: string
    entityType: string
    actorUserId: string
  }> = []

  async listModules() {
    return [...this.modules.values()].sort(
      (left, right) => left.sortOrder - right.sortOrder
    )
  }

  async createLaunch(input: ModuleLaunchInput) {
    const launch = {
      ...input,
      id: `launch-${this.launches.length + 1}`,
      consumedAt: null,
    }

    this.launches.push(launch)

    return launch
  }

  async createAuditEvent(input: {
    action: string
    entityType: string
    actorUserId: string
  }) {
    this.auditEvents.push(input)
  }
}

function createBranchDefaultUser(
  override: Partial<AuthUserRecord> = {}
): AuthUserRecord {
  return {
    id: "user-1",
    email: "andi.halim@sparta.local",
    fullName: "Andi Halim",
    branchName: "Jakarta Pusat",
    validBranchNames: ["Jakarta Pusat"],
    passwordHash: null,
    passwordState: "BRANCH_DEFAULT",
    role: "USER",
    status: "ACTIVE",
    failedLoginCount: 0,
    lockedUntil: null,
    lastLoginAt: null,
    access: ["building", "maintenance"],
    adminModules: [],
    ...override,
  }
}

function createModule(
  id: SpartaLaunchableModuleId,
  sortOrder: number,
  override: Partial<ModuleRecord> = {}
): ModuleRecord {
  const metadata = {
    building: {
      name: "SPARTA Building",
      shortName: "Building",
      description:
        "Pengelolaan proyek pembangunan dari rencana hingga serah terima.",
      callbackUrl: "https://building.sparta.local/auth/sso/callback",
      colorHex: "#e6000b",
    },
    maintenance: {
      name: "SPARTA Maintenance",
      shortName: "Maintenance",
      description:
        "Pemeliharaan, perbaikan toko, dan pertanggungjawaban operasional.",
      callbackUrl: "https://maintenance.sparta.local/auth/sso/callback",
      colorHex: "#0069a7",
    },
    energy: {
      name: "SPARTA Energy",
      shortName: "Energy",
      description:
        "Audit perangkat dan estimasi kebutuhan energi toko terintegrasi.",
      callbackUrl: "https://energy.sparta.local/auth/sso/callback",
      colorHex: "#007a55",
    },
    siaga: {
      name: "SPARTA SIAGA",
      shortName: "SIAGA",
      description: "Sistem Pemantauan Cabang & Mitigasi Bencana Alfamart",
      callbackUrl: "https://siaga.sparta-alfamart.web.id/auth/sso/callback",
      colorHex: "#123B6D",
    },
    carbontrack: {
      name: "SPARTA Carbontrack",
      shortName: "Carbontrack",
      description:
        "Pencatatan emisi GRK Scope 1, 2, 3 dan produksi PLTS di 37 DC.",
      callbackUrl: "https://grk.sparta-alfamart.web.id/api/auth/sso/callback",
      colorHex: "#902830",
    },
    "vendor-partnership": {
      name: "SPARTA Vendor Partnership",
      shortName: "Vendor Partnership",
      description:
        "Jadwal cleaning signage toko, PJU, SPK, dan pelaksanaan pekerjaan vendor rekanan.",
      callbackUrl: "https://vp.sparta-alfamart.web.id/auth/sso/callback",
      colorHex: "#0e6fc6",
    },
    "suara-cabang": {
      name: "SPARTA Suara Cabang",
      shortName: "Suara Cabang",
      description:
        "Kirim masukan, kritik, dan ide dari cabang ke SM/GM, lalu pantau tindak lanjutnya.",
      callbackUrl: "https://suara.sparta-alfamart.web.id/api/auth/sso/callback",
      colorHex: "#2b2d42",
    },
  } satisfies Record<
    SpartaLaunchableModuleId,
    Omit<ModuleRecord, "id" | "isActive" | "sortOrder">
  >

  return {
    id,
    sortOrder,
    isActive: true,
    ...metadata[id],
    ...override,
  }
}

describe("module id mapping", () => {
  it("maps hyphenated public ids to Prisma enum names and back", () => {
    expect(toPrismaModuleId("vendor-partnership")).toBe("VENDOR_PARTNERSHIP")
    expect(toPublicModuleId("VENDOR_PARTNERSHIP")).toBe("vendor-partnership")
    expect(toPrismaModuleId("suara-cabang")).toBe("SUARA_CABANG")
    expect(toPublicModuleId("SUARA_CABANG")).toBe("suara-cabang")
    expect(toPrismaModuleId("carbontrack")).toBe("CARBONTRACK")
    expect(toPrismaModuleId("engineering")).toBe("ENGINEERING")
    expect(toPublicModuleId("ENGINEERING")).toBe("engineering")
  })
})

describe("SPARTA module routes", () => {
  let authRepository: InMemoryAuthRepository
  let moduleRepository: InMemoryModuleRepository

  beforeEach(() => {
    authRepository = new InMemoryAuthRepository()
    const user = createBranchDefaultUser()
    authRepository.users.set(user.email, user)

    moduleRepository = new InMemoryModuleRepository()
    moduleRepository.modules.set("energy", createModule("energy", 3))
    moduleRepository.modules.set("building", createModule("building", 1))
    moduleRepository.modules.set("maintenance", createModule("maintenance", 2))
    moduleRepository.modules.set("siaga", createModule("siaga", 4))
  })

  function createAppWithFakes(env: AppEnv = testEnv) {
    return createApp(env, {
      authRepository,
      moduleRepository,
    })
  }

  async function login(agent: ReturnType<typeof request.agent>) {
    await agent
      .post("/v1/auth/login")
      .send({
        email: "andi.halim@sparta.local",
        password: "JAKARTA PUSAT",
      })
      .expect(200)
  }

  it("returns modules in Building, Maintenance, Energy, SIAGA order", async () => {
    const agent = request.agent(createAppWithFakes())
    await login(agent)

    const response = await agent.get("/v1/modules").expect(200)

    expect(
      response.body.data.modules.map((module: ModuleRecord) => module.id)
    ).toEqual(["building", "maintenance", "energy", "siaga"])
  })

  it("marks access per current user", async () => {
    const agent = request.agent(createAppWithFakes())
    await login(agent)

    const response = await agent.get("/v1/modules").expect(200)

    expect(response.body.data.modules).toMatchObject([
      { id: "building", hasAccess: true },
      { id: "maintenance", hasAccess: true },
      { id: "energy", hasAccess: false },
      { id: "siaga", hasAccess: false },
    ])
  })

  it("rejects launching a module without access", async () => {
    const agent = request.agent(createAppWithFakes())
    await login(agent)

    await agent.post("/v1/modules/energy/launch").expect(403)
  })

  it("rejects launching SIAGA when user lacks SIAGA access", async () => {
    const agent = request.agent(createAppWithFakes())
    await login(agent)

    await agent.post("/v1/modules/siaga/launch").expect(403)
  })

  it("launches SIAGA when user has access with one-time token redirect", async () => {
    const userWithSiaga = createBranchDefaultUser({ access: ["siaga"] })
    authRepository.users.set(userWithSiaga.email, userWithSiaga)

    const agent = request.agent(createAppWithFakes())
    await login(agent)

    const response = await agent.post("/v1/modules/siaga/launch").expect(200)
    const redirectUrl = new URL(response.body.data.redirectUrl)

    expect(redirectUrl.origin).toBe("https://siaga.sparta-alfamart.web.id")
    expect(redirectUrl.pathname).toBe("/auth/sso/callback")
    expect(redirectUrl.searchParams.get("token")).toHaveLength(43)
    expect(response.body.data.moduleId).toBe("siaga")
    expect(moduleRepository.launches).toContainEqual(
      expect.objectContaining({
        userId: "user-1",
        moduleId: "siaga",
        redirectUrl: response.body.data.redirectUrl,
      })
    )
  })

  it("launches Carbontrack to its /api/auth/sso/callback route", async () => {
    moduleRepository.modules.set("carbontrack", createModule("carbontrack", 5))
    const userWithCarbontrack = createBranchDefaultUser({ access: ["carbontrack"] })
    authRepository.users.set(userWithCarbontrack.email, userWithCarbontrack)

    const agent = request.agent(createAppWithFakes())
    await login(agent)

    const response = await agent
      .post("/v1/modules/carbontrack/launch")
      .expect(200)
    const redirectUrl = new URL(response.body.data.redirectUrl)

    expect(redirectUrl.origin).toBe("https://grk.sparta-alfamart.web.id")
    expect(redirectUrl.pathname).toBe("/api/auth/sso/callback")
    expect(redirectUrl.searchParams.get("token")).toHaveLength(43)
    expect(response.body.data.moduleId).toBe("carbontrack")
  })

  it("rejects launching Carbontrack when user lacks Carbontrack access", async () => {
    moduleRepository.modules.set("carbontrack", createModule("carbontrack", 5))
    const agent = request.agent(createAppWithFakes())
    await login(agent)

    await agent.post("/v1/modules/carbontrack/launch").expect(403)
  })

  it("launches Vendor Partnership to the callback from its env", async () => {
    moduleRepository.modules.set(
      "vendor-partnership",
      createModule("vendor-partnership", 6)
    )
    const userWithVendorPartnership = createBranchDefaultUser({
      access: ["vendor-partnership"],
    })
    authRepository.users.set(
      userWithVendorPartnership.email,
      userWithVendorPartnership
    )

    const agent = request.agent(
      createAppWithFakes({
        ...testEnv,
        SPARTA_VENDOR_PARTNERSHIP_CALLBACK_URL:
          "http://localhost:3000/auth/sso/callback",
      })
    )
    await login(agent)

    const response = await agent
      .post("/v1/modules/vendor-partnership/launch")
      .expect(200)
    const redirectUrl = new URL(response.body.data.redirectUrl)

    expect(redirectUrl.origin).toBe("http://localhost:3000")
    expect(redirectUrl.pathname).toBe("/auth/sso/callback")
    expect(redirectUrl.searchParams.get("token")).toHaveLength(43)
    expect(response.body.data.moduleId).toBe("vendor-partnership")
    expect(moduleRepository.launches).toContainEqual(
      expect.objectContaining({
        userId: "user-1",
        moduleId: "vendor-partnership",
        redirectUrl: response.body.data.redirectUrl,
      })
    )
  })

  it("falls back to module.callbackUrl when the Vendor Partnership env is empty", async () => {
    moduleRepository.modules.set(
      "vendor-partnership",
      createModule("vendor-partnership", 6)
    )
    const userWithVendorPartnership = createBranchDefaultUser({
      access: ["vendor-partnership"],
    })
    authRepository.users.set(
      userWithVendorPartnership.email,
      userWithVendorPartnership
    )

    const agent = request.agent(createAppWithFakes())
    await login(agent)

    const response = await agent
      .post("/v1/modules/vendor-partnership/launch")
      .expect(200)
    const redirectUrl = new URL(response.body.data.redirectUrl)

    expect(redirectUrl.origin).toBe("https://vp.sparta-alfamart.web.id")
    expect(redirectUrl.pathname).toBe("/auth/sso/callback")
    expect(redirectUrl.searchParams.get("token")).toHaveLength(43)
  })

  it("launches Suara Cabang for any user without explicit access, using env else the database callback", async () => {
    moduleRepository.modules.set("suara-cabang", createModule("suara-cabang", 7))
    const user = createBranchDefaultUser({ access: ["building"] })
    authRepository.users.set(user.email, user)

    const devAgent = request.agent(
      createAppWithFakes({
        ...testEnv,
        SPARTA_SUARA_CABANG_CALLBACK_URL:
          "http://localhost:3010/api/auth/sso/callback",
      })
    )
    await login(devAgent)
    const devResponse = await devAgent
      .post("/v1/modules/suara-cabang/launch")
      .expect(200)
    const devUrl = new URL(devResponse.body.data.redirectUrl)
    expect(devUrl.origin).toBe("http://localhost:3010")
    expect(devUrl.pathname).toBe("/api/auth/sso/callback")
    expect(devResponse.body.data.moduleId).toBe("suara-cabang")

    const prodAgent = request.agent(createAppWithFakes())
    await login(prodAgent)
    const prodResponse = await prodAgent
      .post("/v1/modules/suara-cabang/launch")
      .expect(200)
    const prodUrl = new URL(prodResponse.body.data.redirectUrl)
    expect(prodUrl.origin).toBe("https://suara.sparta-alfamart.web.id")
    expect(prodUrl.pathname).toBe("/api/auth/sso/callback")
  })

  it("rejects launching Vendor Partnership when user lacks its access", async () => {
    moduleRepository.modules.set(
      "vendor-partnership",
      createModule("vendor-partnership", 6)
    )
    const agent = request.agent(createAppWithFakes())
    await login(agent)

    await agent.post("/v1/modules/vendor-partnership/launch").expect(403)
  })

  it("creates an audit event and launch record with one-time token redirect", async () => {
    const agent = request.agent(createAppWithFakes())
    await login(agent)

    const response = await agent.post("/v1/modules/building/launch").expect(200)
    const redirectUrl = new URL(response.body.data.redirectUrl)

    expect(redirectUrl.origin).toBe("https://building.sparta.local")
    expect(redirectUrl.searchParams.get("token")).toHaveLength(43)
    expect(moduleRepository.launches).toHaveLength(1)
    expect(moduleRepository.launches[0]).toMatchObject({
      userId: "user-1",
      moduleId: "building",
      redirectUrl: response.body.data.redirectUrl,
    })
    expect(moduleRepository.launches[0].launchTokenHash).not.toBe(
      redirectUrl.searchParams.get("token")
    )
    expect(moduleRepository.auditEvents).toContainEqual(
      expect.objectContaining({
        action: "MODULE_LAUNCHED",
        entityType: "ModuleLaunch",
        actorUserId: "user-1",
      })
    )
  })

  it("rejects launching an inactive module", async () => {
    moduleRepository.modules.set(
      "building",
      createModule("building", 1, { isActive: false })
    )
    const agent = request.agent(createAppWithFakes())
    await login(agent)

    await agent.post("/v1/modules/building/launch").expect(403)
  })
})
