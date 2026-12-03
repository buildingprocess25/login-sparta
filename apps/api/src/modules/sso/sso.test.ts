import type { SpartaLaunchableModuleId } from "@sparta/shared"
import request from "supertest"
import { beforeEach, describe, expect, it } from "vitest"

import { createApp } from "../../app"
import type { AppEnv } from "../../config/env"
import type { SsoUserRecord } from "./sso.repository"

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

const testLaunchToken = "test-launch-token-with-sufficient-length"

type LaunchRecord = {
  id: string
  userId: string
  moduleId: SpartaLaunchableModuleId
  launchTokenHash: string
  redirectUrl: string
  expiresAt: Date
  consumedAt: Date | null
  user: SsoUserRecord
}

class InMemorySsoRepository {
  launches = new Map<string, LaunchRecord>()

  async findLaunchByTokenHash(tokenHash: string) {
    return (
      [...this.launches.values()].find(
        (launch) => launch.launchTokenHash === tokenHash
      ) ?? null
    )
  }

  async consumeLaunch(id: string, consumedAt: Date) {
    const launch = this.launches.get(id)

    if (launch) {
      launch.consumedAt = consumedAt
    }
  }
}

function createUser(): SsoUserRecord {
  return {
    id: "user-1",
    email: "andi.halim@sparta.local",
    employeeId: "2010123456",
    fullName: "Andi Halim",
    branchCode: "JKP",
    branchName: "Jakarta Pusat",
    validBranchNames: ["Jakarta Pusat"],
    passwordHash: null,
    passwordState: "USER_SET",
    role: "USER",
    status: "ACTIVE",
    failedLoginCount: 0,
    lockedUntil: null,
    lastLoginAt: null,
    access: ["building", "maintenance", "siaga"],
    adminModules: [],
  }
}

describe("SPARTA SSO exchange routes", () => {
  let repository: InMemorySsoRepository

  beforeEach(() => {
    repository = new InMemorySsoRepository()
  })

  function createAppWithFakes() {
    return createApp(testEnv, {
      ssoRepository: repository,
    })
  }

  function addLaunch(override: Partial<LaunchRecord> = {}) {
    const launch: LaunchRecord = {
      id: `launch-${repository.launches.size + 1}`,
      userId: "user-1",
      moduleId: "building",
      launchTokenHash:
        "ca65d2e8759d2ebbd4da655e0629714bfb16dfa21500df961e2796cb22d54dfd",
      redirectUrl: "https://building.sparta.local/auth/sso/callback?token=test",
      expiresAt: new Date(Date.now() + 60_000),
      consumedAt: null,
      user: createUser(),
      ...override,
    }

    repository.launches.set(launch.id, launch)

    return launch
  }

  it("consumes a valid launch token and returns the v2 user payload", async () => {
    const launch = addLaunch()

    const response = await request(createAppWithFakes())
      .post("/v1/sso/exchange")
      .send({ moduleId: "building", launchToken: testLaunchToken })
      .expect(200)

    expect(response.body.data.user).toEqual({
      contractVersion: 2,
      spartaUserId: "user-1",
      employeeId: "2010123456",
      email: "andi.halim@sparta.local",
      fullName: "Andi Halim",
      branch: "Jakarta Pusat",
      branchCode: "JKP",
      access: ["building", "maintenance", "siaga", "suara-cabang"],
      portalRole: "USER",
    })
    expect(repository.launches.get(launch.id)?.consumedAt).toBeInstanceOf(Date)
  })

  it("sends employeeId as null for a legacy user without NIK", async () => {
    addLaunch({ user: { ...createUser(), employeeId: null } })

    const response = await request(createAppWithFakes())
      .post("/v1/sso/exchange")
      .send({ moduleId: "building", launchToken: testLaunchToken })
      .expect(200)

    expect(response.body.data.user.employeeId).toBeNull()
    expect(response.body.data.user.spartaUserId).toBe("user-1")
  })

  it("consumes a valid SIAGA launch token with moduleId 'siaga'", async () => {
    const launch = addLaunch({
      moduleId: "siaga",
      redirectUrl:
        "https://siaga.sparta-alfamart.web.id/auth/sso/callback?token=test",
    })

    const response = await request(createAppWithFakes())
      .post("/v1/sso/exchange")
      .send({ moduleId: "siaga", launchToken: testLaunchToken })
      .expect(200)

    expect(response.body.data.user).toEqual({
      contractVersion: 2,
      spartaUserId: "user-1",
      employeeId: "2010123456",
      email: "andi.halim@sparta.local",
      fullName: "Andi Halim",
      branch: "Jakarta Pusat",
      branchCode: "JKP",
      access: ["building", "maintenance", "siaga", "suara-cabang"],
      portalRole: "USER",
    })
    expect(repository.launches.get(launch.id)?.consumedAt).toBeInstanceOf(Date)
  })

  it("rejects a reused launch token", async () => {
    addLaunch({ consumedAt: new Date() })

    await request(createAppWithFakes())
      .post("/v1/sso/exchange")
      .send({ moduleId: "building", launchToken: testLaunchToken })
      .expect(400)
  })

  it("rejects a launch token issued for another module", async () => {
    addLaunch({ moduleId: "maintenance" })

    await request(createAppWithFakes())
      .post("/v1/sso/exchange")
      .send({ moduleId: "building", launchToken: testLaunchToken })
      .expect(403)
  })

  it("rejects a launch token exchanged with mismatched siaga moduleId", async () => {
    addLaunch({ moduleId: "siaga" })

    await request(createAppWithFakes())
      .post("/v1/sso/exchange")
      .send({ moduleId: "building", launchToken: testLaunchToken })
      .expect(403)
  })

  it("consumes a valid Carbontrack launch token with moduleId 'carbontrack'", async () => {
    addLaunch({ moduleId: "carbontrack" })

    const response = await request(createAppWithFakes())
      .post("/v1/sso/exchange")
      .send({ moduleId: "carbontrack", launchToken: testLaunchToken })
      .expect(200)

    expect(response.body.data.user.email).toBe("andi.halim@sparta.local")
  })

  it("rejects a Carbontrack launch token exchanged as another module", async () => {
    addLaunch({ moduleId: "carbontrack" })

    await request(createAppWithFakes())
      .post("/v1/sso/exchange")
      .send({ moduleId: "energy", launchToken: testLaunchToken })
      .expect(403)
  })

  it("consumes a valid Vendor Partnership launch token with moduleId 'vendor-partnership'", async () => {
    const launch = addLaunch({
      moduleId: "vendor-partnership",
      redirectUrl:
        "https://vp.sparta-alfamart.web.id/auth/sso/callback?token=test",
    })

    const response = await request(createAppWithFakes())
      .post("/v1/sso/exchange")
      .send({ moduleId: "vendor-partnership", launchToken: testLaunchToken })
      .expect(200)

    expect(response.body.data.user.email).toBe("andi.halim@sparta.local")
    expect(response.body.data.user.spartaUserId).toBe("user-1")
    expect(repository.launches.get(launch.id)?.consumedAt).toBeInstanceOf(Date)
  })

  it("rejects a Vendor Partnership launch token exchanged as another module", async () => {
    addLaunch({ moduleId: "vendor-partnership" })

    await request(createAppWithFakes())
      .post("/v1/sso/exchange")
      .send({ moduleId: "carbontrack", launchToken: testLaunchToken })
      .expect(403)
  })

  it("rejects another module's launch token exchanged as Vendor Partnership", async () => {
    addLaunch({ moduleId: "carbontrack" })

    await request(createAppWithFakes())
      .post("/v1/sso/exchange")
      .send({ moduleId: "vendor-partnership", launchToken: testLaunchToken })
      .expect(403)
  })

  it("rejects an expired launch token", async () => {
    addLaunch({ expiresAt: new Date(Date.now() - 1000) })

    await request(createAppWithFakes())
      .post("/v1/sso/exchange")
      .send({ moduleId: "building", launchToken: testLaunchToken })
      .expect(400)
  })
})
