import cookieParser from "cookie-parser"
import cors from "cors"
import express from "express"
import helmet from "helmet"
import pinoHttp from "pino-http"

import { createCorsOptions } from "./config/cors"
import { openSealedCredentials } from "./middleware/open-sealed-credentials"
import {
  type CredentialSealer,
  getCredentialSealer,
} from "./services/security/credential-sealer"
import { loadEnv, type AppEnv } from "./config/env"
import { errorHandler, notFoundHandler } from "./middleware/error-handler"
import { requestContext } from "./middleware/request-context"
import {
  createAuthRouter,
  type AuthRouterOptions,
} from "./modules/auth/auth.routes"
import {
  createFirstPasswordRouter,
  createPasswordRouter,
  type PasswordRouterOptions,
} from "./modules/password/password.routes"
import {
  createMasterAdminRouter,
  type MasterAdminRouterOptions,
} from "./modules/master/master-admin.routes"
import {
  createMasterRouter,
  type MasterRouterOptions,
} from "./modules/master/master.routes"
import {
  createModulesRouter,
  type ModulesRouterOptions,
} from "./modules/modules/modules.routes"
import {
  createSsoRouter,
  type SsoRouterOptions,
} from "./modules/sso/sso.routes"
import {
  createUsersRouter,
  type UsersRouterOptions,
} from "./modules/users/users.routes"

export type AppOptions = {
  credentialSealer?: CredentialSealer
} & AuthRouterOptions &
  PasswordRouterOptions &
  ModulesRouterOptions &
  SsoRouterOptions &
  UsersRouterOptions &
  MasterRouterOptions &
  MasterAdminRouterOptions

export function createApp(env: AppEnv = loadEnv(), options: AppOptions = {}) {
  const app = express()

  app.set("trust proxy", 1) // Trust reverse proxy to get correct client IP for rate limiting

  app.use(requestContext)
  app.use(
    pinoHttp({
      // Never write credentials (internal API key, session cookies) to logs.
      redact: {
        paths: [
          'req.headers["x-sparta-internal-key"]',
          "req.headers.cookie",
          "req.headers.authorization",
          'res.headers["set-cookie"]',
        ],
        censor: "[REDACTED]",
      },
    })
  )
  app.use(helmet())
  app.use(cors(createCorsOptions(env)))
  app.use(cookieParser())
  app.use(express.json({ limit: "100kb" }))

  // Password dari browser dikirim tersegel (lihat credential-sealer.ts).
  const credentialSealer =
    options.credentialSealer ??
    getCredentialSealer(env.SPARTA_CREDENTIAL_PRIVATE_KEY)
  app.get("/v1/auth/credential-key", (_request, response) => {
    response.json({
      data: {
        keyId: credentialSealer.keyId,
        publicKey: credentialSealer.publicKey,
        // Browser memakai ini untuk menghitung selisih jamnya sendiri.
        serverTime: Date.now(),
      },
    })
  })
  app.use(openSealedCredentials(credentialSealer))

  app.get("/healthz", (_request, response) => {
    response.json({ status: "ok" })
  })

  app.use("/v1/auth", createAuthRouter(env, options))
  app.use("/v1/auth", createFirstPasswordRouter(env, options))
  app.use("/v1/password", createPasswordRouter(env, options))
  app.use("/v1/modules", createModulesRouter(env, options))
  app.use("/v1/sso", createSsoRouter(env, options))
  app.use("/v1/admin/users", createUsersRouter(env, options))
  app.use("/v1/master", createMasterRouter(env, options))
  app.use("/v1/admin/master", createMasterAdminRouter(env, options))

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
