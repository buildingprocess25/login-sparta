# Graph Report - login-sparta  (2026-12-02)

## Corpus Check
- 216 files · ~100,867 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 1882 nodes · 4985 edges · 99 communities (76 shown, 23 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 80 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1ee9f785`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- cn
- SPARTA Backend Monorepo Implementation Plan
- tentang-sparta-page.tsx
- Initial Auth Migration
- users.routes.ts
- provisioning.repository.ts
- AuthError
- sparta-master-admin.ts
- data-master-page.tsx
- API Dev Dependencies
- Docker CI Workflow
- Web Dependencies
- password.routes.ts
- eslint.config.js
- mock-api.ts
- shadcn Config
- Web TS App Config
- API Runtime Dependencies
- AppEnv
- API TS Config
- store-sync.test.ts
- Button
- password.service.ts
- Web TS Node Config
- Root Workspace Package
- Antislop UI Rules
- Shared TS Config
- devDependencies
- users.test.ts
- PrismaMasterAdminRepository
- module-launcher-page.tsx
- store.service.ts
- app-shell.tsx
- store.test.ts
- password.test.ts
- app.ts
- Shared Package Manifest
- Render Deploy Config
- modules.routes.ts
- master-admin.routes.ts
- API Scripts
- public-auth-shell.tsx
- master-admin.service.ts
- store-sheet.ts
- store-sync.service.ts
- SpartaModuleId
- sparta.ts
- InMemoryMasterAdminRepository
- sparta-auth.ts
- seed.ts
- Vite Config
- pnpm Workspace
- Legacy User Merge Script
- Web Scripts
- auth.repository.ts
- PrismaPasswordRepository
- Web TS Root Config
- StoreSheetSyncService
- user-management-page.tsx
- PrismaStoreRepository
- master.test.ts
- PrismaStoreSyncRepository
- credential-sealer.test.ts
- AGENTS.md (Codex guidance)
- sparta-assets.ts
- SPARTA Login Portal README
- portal-access.ts
- App.tsx
- table-pagination.tsx
- modules.repository.ts
- AuthRepository
- storefront-elevation.tsx
- PrismaUsersRepository
- PrismaProvisioningRepository
- 20261202090000_add_store_sync_run/migration.sql
- Prisma Schema Draft
- 20261120030225_add_store_brand_modules/migration.sql
- InMemoryProvisioningRepository
- mapUserRecord filter excluding MAINTENANCE for BRANCH_ADMIN
- ApiSuccess
- web/package.json
- import-users.ts
- credential-seal.ts
- Server-side session with HttpOnly cookie

## God Nodes (most connected - your core abstractions)
1. `cn()` - 158 edges
2. `Button()` - 58 edges
3. `react` - 53 edges
4. `DataMasterPage()` - 52 edges
5. `AuthError` - 44 edges
6. `UserManagementPage()` - 44 edges
7. `AppShell()` - 42 edges
8. `UserAccessDialog()` - 39 edges
9. `MasterStorePanel()` - 38 edges
10. `AppEnv` - 36 edges

## Surprising Connections (you probably didn't know these)
- `Portal (sesi ini)` --references--> `getNavItems()`  [INFERRED]
  docs/plan/sisa-plan-sparta.md → apps/web/src/components/app-shell.tsx
- `Fase 3: master Toko` --references--> `now()`  [INFERRED]
  docs/plan/sisa-plan-sparta.md → apps/web/src/lib/dev-mock/mock-api.ts
- `Apa yang terjadi` --references--> `ModuleRole`  [INFERRED]
  docs/plan/vendor-partnership-rollout.md → apps/web/src/lib/sparta-user-admin.ts
- `Catatan keamanan yang belum dibereskan` --references--> `cn()`  [INFERRED]
  docs/plan/sisa-plan-sparta.md → apps/web/src/lib/utils.ts
- `Catatan keamanan yang belum dibereskan` --references--> `openSealedCredentials()`  [INFERRED]
  docs/plan/sisa-plan-sparta.md → apps/api/src/middleware/open-sealed-credentials.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Per-module SSO readiness checklists implementing the module SSO contract** — docs_integration_sparta_building_sso_checklist_building_sso_checklist, docs_integration_sparta_maintenance_sso_checklist_maintenance_sso_checklist, docs_integration_sparta_energy_sso_checklist_energy_sso_checklist, docs_integration_module_sso_contract_module_sso_contract [EXTRACTED 1.00]
- **SPARTA SSO launch-token exchange flow** — docs_integration_module_sso_contract_post_v1_modules_launch, docs_integration_module_sso_contract_launch_token, docs_integration_module_sso_contract_post_v1_sso_exchange, docs_integration_module_sso_contract_user_matching_order, docs_superpowers_plans_2026_06_17_sparta_backend_monorepo_spec_module_launch_model [EXTRACTED 1.00]
- **BRANCH_ADMIN Maintenance login block mechanism** — docs_superpowers_specs_2026_09_09_block_branch_admin_login_design_branch_admin_email_only_rule, docs_superpowers_plans_2026_09_09_block_branch_admin_login_mapuserrecord_filter, docs_superpowers_plans_2026_09_09_block_branch_admin_login_no_ui_access_error, docs_superpowers_plans_2026_06_17_sparta_backend_monorepo_spec_user_module_access_model [INFERRED 0.85]

## Communities (99 total, 23 thin omitted)

### Community 0 - "cn"
Cohesion: 0.08
Nodes (42): PortalBackdropProps, ScribbleUnderline(), ScribbleUnderlineProps, StatCard(), StatCardProps, StatTone, TONE_CLASS, DOT_CLASS (+34 more)

### Community 1 - "SPARTA Backend Monorepo Implementation Plan"
Cohesion: 0.15
Nodes (18): POST /v1/admin/users/sync, POST /v1/admin/users/sync-delete, GET /v1/master/branches and /v1/master/areas (updatedSince sync), Module SSO Contract, POST /v1/modules/:moduleId/launch, POST /v1/sso/exchange, SpartaSsoUserPayload (contract v2), SSO error codes (INVALID_SSO_TOKEN, SSO_TOKEN_CONSUMED, SSO_TOKEN_EXPIRED, SSO_MODULE_MISMATCH) (+10 more)

### Community 2 - "tentang-sparta-page.tsx"
Cohesion: 0.07
Nodes (45): AcronymFeatureCard(), AcronymFeatureCardProps, AcronymPart, AppPhoneMockup(), AppPhoneMockupProps, PhoneModule, ModuleExplorer(), ModuleExplorerProps (+37 more)

### Community 3 - "Initial Auth Migration"
Cohesion: 0.07
Nodes (49): "AppModule", AppModule_isActive_sortOrder_idx, "AuditEvent", AuditEvent_action_createdAt_idx, AuditEvent_actorUserId_createdAt_idx, AuditEvent_entityType_entityId_idx, "Branch", Branch_code_key (+41 more)

### Community 4 - "users.routes.ts"
Cohesion: 0.11
Nodes (24): scopeAllowsModule(), requireInternalApiKey(), createServices(), createUsersRouter(), invalidPayload(), MODULE_ADMIN_EDITABLE, outOfScope(), parseBody() (+16 more)

### Community 5 - "provisioning.repository.ts"
Cohesion: 0.14
Nodes (15): ModuleRoleRecord, NewProvisioningEvent, PrismaEvent, ProvisioningEventRecord, ProvisioningRepository, signProvisioningBody(), verifyProvisioningSignature(), NOW (+7 more)

### Community 6 - "AuthError"
Cohesion: 0.16
Nodes (15): CurrentSpartaSession, Express, Request, AuthRouterOptions, cookieOptions(), createAuthRouter(), LoginInput, loginSchema (+7 more)

### Community 7 - "sparta-master-admin.ts"
Cohesion: 0.16
Nodes (24): ApiClientError, apiFetch(), getApiUrl(), addMasterBranchAlias(), BranchFormInput, createMasterArea(), createMasterBranch(), createMasterStore() (+16 more)

### Community 8 - "data-master-page.tsx"
Cohesion: 0.09
Nodes (66): errorMessage(), LoadState, MasterStorePanel(), MasterStorePanelProps, ModuleRoleSelect(), ModuleRoleSelectProps, StatusBadge(), dateFormat (+58 more)

### Community 9 - "API Dev Dependencies"
Cohesion: 0.10
Nodes (27): devDependencies, prisma@^6.19.0, tsx@^4.21.0, @types/cookie-parser@^1.4.10, @types/cors@^2.8.19, @types/express@^5.0.6, @types/node@^24.0.0, @types/nodemailer@^8.0.1 (+19 more)

### Community 10 - "Docker CI Workflow"
Cohesion: 0.08
Nodes (25): permissions, runs-on, steps, jobs, build, name, on, push (+17 more)

### Community 11 - "Web Dependencies"
Cohesion: 0.11
Nodes (18): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, embla-carousel-react@^8.6.0, @fontsource-variable/geist@^5.2.9, input-otp@^1.4.2, lucide-react@^1.17.0, radix-ui@^1.5.0 (+10 more)

### Community 12 - "password.routes.ts"
Cohesion: 0.19
Nodes (16): loginRateLimit, moduleLaunchRateLimit, otpRequestRateLimit, otpVerifyRateLimit, requireSession(), createFirstPasswordRouter(), createPasswordRouter(), createServices() (+8 more)

### Community 13 - "eslint.config.js"
Cohesion: 0.15
Nodes (12): eslint@^10, @eslint/js@^10, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.2, globals@^17, typescript-eslint@^8, eslint, @eslint/js (+4 more)

### Community 14 - "mock-api.ts"
Cohesion: 0.07
Nodes (43): ModuleRoleDto, react-dom@^19.2.6, applyLightTheme(), ThemeProvider(), ThemeProviderContext, ThemeProviderProps, ThemeProviderState, useTheme() (+35 more)

### Community 15 - "shadcn Config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 16 - "Web TS App Config"
Cohesion: 0.09
Nodes (21): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+13 more)

### Community 17 - "API Runtime Dependencies"
Cohesion: 0.09
Nodes (22): dependencies, cookie-parser@^1.4.7, dotenv@^17.2.3, express@^5.2.1, express-rate-limit@^8.2.1, helmet@^8.1.0, @node-rs/argon2@^2.0.2, nodemailer@^9.0.0 (+14 more)

### Community 18 - "AppEnv"
Cohesion: 0.17
Nodes (15): AppEnv, mapLaunch(), mapUser(), PrismaSsoLaunch, PrismaSsoRepository, SsoLaunchRecord, SsoRepository, SsoUserRecord (+7 more)

### Community 19 - "API TS Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 20 - "store-sync.test.ts"
Cohesion: 0.12
Nodes (14): PrismaRun, StoreInsert, StoreSyncRunFinish, StoreSyncRunRecord, StoreUpdate, SyncBranchIndex, SyncStoreRow, BRANCHES (+6 more)

### Community 21 - "Button"
Cohesion: 0.12
Nodes (66): ChangeEmailDialog(), ChangeEmailDialogProps, MODULE_NAMES, ChangePasswordDialog(), ChangePasswordDialogProps, ChangePasswordStatus, ChangePasswordStep, MasterAreaDialog() (+58 more)

### Community 22 - "password.service.ts"
Cohesion: 0.15
Nodes (15): requireAdmin(), AuthUserRecord, AuthError, OtpChallengeRecord, PasswordOtpPurpose, PasswordRepository, ChangePasswordConfirmInput, ForgotOtpRequestInput (+7 more)

### Community 23 - "Web TS Node Config"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+9 more)

### Community 24 - "Root Workspace Package"
Cohesion: 0.12
Nodes (17): devDependencies, prettier@^3.8.3, prettier-plugin-tailwindcss@^0.8.0, prettier, prettier-plugin-tailwindcss, name, private, scripts (+9 more)

### Community 26 - "Shared TS Config"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+8 more)

### Community 27 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, prettier@^3.8.3, prettier-plugin-tailwindcss@^0.8.0, @types/node@^24, @types/react@^19, @types/react-dom@^19, typescript@~6, vitest@^4.1.8 (+7 more)

### Community 28 - "users.test.ts"
Cohesion: 0.09
Nodes (12): CreateUserInput, UpdateUserInput, UsersRepository, IDENTITY_FIELDS, UsersProvisioning, UsersService, UsersServiceCreateInput, UsersServiceUpdateInput (+4 more)

### Community 30 - "module-launcher-page.tsx"
Cohesion: 0.17
Nodes (22): PortalBackdrop(), Item(), ItemActions(), ItemContent(), ItemDescription(), ItemFooter(), ItemGroup(), ItemHeader() (+14 more)

### Community 31 - "store.service.ts"
Cohesion: 0.15
Nodes (13): createMasterRouter(), listQuerySchema, StoreRepository, ListStoresQuery, SetBrandModulesInput, storeSyncQuerySchema, StoreService, toPrismaModule() (+5 more)

### Community 32 - "app-shell.tsx"
Cohesion: 0.11
Nodes (37): AppShell(), AppShellProps, getInitials(), getNavItems(), describeAccess(), errorMessage(), isEnabled(), LoadState (+29 more)

### Community 33 - "store.test.ts"
Cohesion: 0.08
Nodes (15): StoreCounts, branchCodeSchema, CreateStoreInput, createStoreSchema, listStoresQuerySchema, nameSchema, optionalText, setBrandModulesSchema (+7 more)

### Community 34 - "password.test.ts"
Cohesion: 0.16
Nodes (6): CreateOtpChallengeInput, UpdateOtpChallengeInput, createAppWithFakes(), createAuthenticatedAgent(), InMemoryPasswordRepository, testEnv

### Community 35 - "app.ts"
Cohesion: 0.06
Nodes (35): cors@^2.8.5, supertest@^7.1.4, AppOptions, createApp(), testEnv, createCorsOptions(), envSchema, provisioningSecret (+27 more)

### Community 36 - "Shared Package Manifest"
Cohesion: 0.15
Nodes (13): devDependencies, typescript@~6, exports, ./api, ./sparta, ./validation, typescript, name (+5 more)

### Community 37 - "Render Deploy Config"
Cohesion: 0.15
Nodes (12): key, sync, value, services, buildCommand, envVars, name, preDeployCommand (+4 more)

### Community 38 - "modules.routes.ts"
Cohesion: 0.21
Nodes (12): ModuleRecord, ModuleRepository, createModulesRouter(), invalidModule(), isModuleId(), ModulesRouterOptions, appendLaunchToken(), LaunchContext (+4 more)

### Community 39 - "master-admin.routes.ts"
Cohesion: 0.20
Nodes (13): actorId(), createStoreSheetSyncService(), parseBody(), addressSchema, createAliasSchema, createAreaSchema, createBranchSchema, masterCodeSchema (+5 more)

### Community 40 - "API Scripts"
Cohesion: 0.17
Nodes (12): scripts, build, db:seed, dev, dev:uat, lint, prisma, prisma:generate (+4 more)

### Community 41 - "public-auth-shell.tsx"
Cohesion: 0.13
Nodes (15): FasciaStripe(), FasciaStripeProps, Logo(), LogoProps, acronym, appOrder, AuthBackdrop(), PublicAuthShell() (+7 more)

### Community 42 - "master-admin.service.ts"
Cohesion: 0.15
Nodes (14): AdminAreaRecord, AdminBranchRecord, MasterAdminRepository, createMasterAdminRouter(), CreateAreaInput, CreateBranchInput, UpdateAreaInput, UpdateBranchInput (+6 more)

### Community 43 - "store-sheet.ts"
Cohesion: 0.21
Nodes (13): Column, fetchServiceAccountToken(), fetchStoreSheetRows(), HEADER_ALIASES, LAT_RANGE, LNG_RANGE, parseCoordinate(), parseStoreRows() (+5 more)

### Community 44 - "store-sync.service.ts"
Cohesion: 0.15
Nodes (12): coordinateText(), createBranchResolver(), isNightlySyncDue(), MIN_ROW_RATIO, nightlySlotStart(), OWNERSHIP, planStoreSync(), ResolvedBranch (+4 more)

### Community 45 - "SpartaModuleId"
Cohesion: 0.23
Nodes (7): ProvisioningPublisher, ProvisioningService, ProvisioningServiceOptions, UserListRecord, SpartaModuleId, SpartaProvisioningEvent, SpartaProvisioningEventType

### Community 46 - "sparta.ts"
Cohesion: 0.12
Nodes (15): AdminUserDto, MasterBranchAliasDto, MasterStoreStatusFilter, ProvisioningEventDto, ProvisioningEventStatus, SPARTA_MASTER_DATA_ROLES, SPARTA_PROVISIONING_EVENT_TYPES, SPARTA_SSO_CONTRACT_VERSION (+7 more)

### Community 47 - "InMemoryMasterAdminRepository"
Cohesion: 0.12
Nodes (3): AreaPatch, BranchPatch, InMemoryMasterAdminRepository

### Community 48 - "sparta-auth.ts"
Cohesion: 0.11
Nodes (23): ChangeEmailResult, ChangePasswordWithOtpInput, confirmChangePasswordWithOtp(), devModuleLoginUrls, envModuleLoginUrls, getErrorMessage(), LoginInput, LoginResult (+15 more)

### Community 49 - "seed.ts"
Cohesion: 0.06
Nodes (37): branchSeeds, env, legacySeedEmails, main(), moduleRoleSeeds, moduleSeeds, prisma, seedBranches() (+29 more)

### Community 50 - "Vite Config"
Cohesion: 0.25
Nodes (6): @tailwindcss/vite@^4, vite@^8, @vitejs/plugin-react@^6, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 51 - "pnpm Workspace"
Cohesion: 0.25
Nodes (7): allowBuilds, esbuild, msw, prisma, @prisma/client, @prisma/engines, packages

### Community 52 - "Legacy User Merge Script"
Cohesion: 0.29
Nodes (9): pg@^8.23.0, main(), MergedUser, queryBuildingUsers(), queryEnergyUsers(), queryMaintenanceUsers(), requireEnv(), ssoPrisma (+1 more)

### Community 53 - "Web Scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, preview, test, typecheck

### Community 54 - "auth.repository.ts"
Cohesion: 0.13
Nodes (11): adminModulesOf(), adminRoleInclude, AuthAccessModuleId, isLaunchableModule(), LaunchablePrismaModuleId, mapSessionRecord(), mapUserRecord(), moduleIdMap (+3 more)

### Community 55 - "PrismaPasswordRepository"
Cohesion: 0.24
Nodes (3): mapOtpChallenge(), mapUserRecord(), PrismaPasswordRepository

### Community 56 - "Web TS Root Config"
Cohesion: 0.40
Nodes (4): compilerOptions, paths, files, references

### Community 63 - "StoreSheetSyncService"
Cohesion: 0.21
Nodes (8): isStoreSheetConfigured(), StoreSheetConfig, StoreSyncRepository, StoreSheetSyncService, toRunDto(), StoreSyncRunDetailDto, StoreSyncStatusDto, StoreSyncTrigger

### Community 64 - "user-management-page.tsx"
Cohesion: 0.09
Nodes (38): SPARTA_LAUNCHABLE_MODULE_IDS, SpartaPortalRole, SpartaUserStatus, dateFormat, errorMessage(), EVENT_LABEL, EVENT_STATUS, EventsState (+30 more)

### Community 65 - "PrismaStoreRepository"
Cohesion: 0.12
Nodes (8): buildWhere(), mapStore(), PrismaStore, PrismaStoreRepository, StoreBrandRecord, storeInclude, StoreRecord, UpdateStoreInput

### Community 66 - "master.test.ts"
Cohesion: 0.07
Nodes (30): envPath, normalizeBranchAlias(), MasterAreaRecord, MasterBranchRecord, MasterListFilter, MasterRepository, PrismaMasterRepository, createTestApp() (+22 more)

### Community 68 - "credential-sealer.test.ts"
Cohesion: 0.05
Nodes (38): openSealedCredentials(), SEALABLE_FIELDS, sealedSchema, CredentialSealer, CredentialSealError, getCredentialSealer(), SealedCredentials, echoApp() (+30 more)

### Community 69 - "AGENTS.md (Codex guidance)"
Cohesion: 0.62
Nodes (4): AGENTS.md (Codex guidance), Frontend stack: React 19 + Vite 8 + TS 6 + Tailwind v4 + shadcn/ui, AI Coding Rules (AI_RULES.md), CLAUDE.md (Claude Code guidance)

### Community 71 - "SPARTA Login Portal README"
Cohesion: 0.16
Nodes (14): apps/web index.html (SPARTA SPA entry), Frontend stack: React 19 + Vite 8 + TS 6 + Tailwind v4 + shadcn/ui, One-time Launch Token (TTL 2 min), AppModule model (DB-configured callbackUrl), Deployment Architecture (Vercel Free + Render Standard), ModuleLaunch model (launchTokenHash, consumedAt), Deployment: Vercel (web) + Render (api), @sparta/api (apps/api Express backend) (+6 more)

### Community 72 - "portal-access.ts"
Cohesion: 0.39
Nodes (8): Express, forbidden(), Request, requireMasterRead(), requireMasterWrite(), requireUserAdmin(), sessionUser(), UserAdminScope

### Community 73 - "App.tsx"
Cohesion: 0.32
Nodes (10): App(), loadSession(), getCurrentSpartaSession(), isSpartaSsoEnabled(), logoutFromSparta(), AppRoute, getCurrentRoute(), getDefaultRoute() (+2 more)

### Community 74 - "table-pagination.tsx"
Cohesion: 0.37
Nodes (11): pageNumbers(), TablePagination(), TablePaginationProps, Pagination(), PaginationContent(), PaginationEllipsis(), PaginationItem(), PaginationLink() (+3 more)

### Community 75 - "modules.repository.ts"
Cohesion: 0.11
Nodes (16): prisma, { PrismaClient }, globalForPrisma, prisma, CreateAuditEventInput, CreateModuleLaunchInput, mapModule(), ModuleLaunchRecord (+8 more)

### Community 76 - "AuthRepository"
Cohesion: 0.06
Nodes (7): AuthRepository, CreateSessionInput, InMemoryAuthRepository, InMemoryAuthRepository, InMemoryAuthRepository, InMemoryAuthRepository, sync()

### Community 79 - "storefront-elevation.tsx"
Cohesion: 0.26
Nodes (11): axes, Callout, callouts, circle(), delay(), line(), rect(), SketchAnimated (+3 more)

### Community 80 - "PrismaUsersRepository"
Cohesion: 0.26
Nodes (3): toPrismaModuleId(), mapUserRecord(), PrismaUsersRepository

### Community 81 - "PrismaProvisioningRepository"
Cohesion: 0.19
Nodes (3): toPublicModuleId(), mapEvent(), PrismaProvisioningRepository

### Community 84 - "Prisma Schema Draft"
Cohesion: 0.29
Nodes (8): Energy role mapping (AUDITOR, ENGINEER, MANAGER, USER), Maintenance role mapping (ADMIN, BMS, BMC, BNM, MANAGER, USER), AuditEvent model, OtpChallenge model, OTP password recovery and change (HMAC-hashed OTP), Prisma Schema Draft, User model, UserModuleAccess model (per-module role)

### Community 91 - "mapUserRecord filter excluding MAINTENANCE for BRANCH_ADMIN"
Cohesion: 0.48
Nodes (5): P0 Authentication Core, Block BRANCH_ADMIN Login Implementation Plan, mapUserRecord filter excluding MAINTENANCE for BRANCH_ADMIN, NO_UI_ACCESS 403 AuthError on empty access, Block BRANCH_ADMIN Login Design

### Community 93 - "ApiSuccess"
Cohesion: 0.13
Nodes (11): API_SHARED_MODULE_IDS, ApiSessionResponse, ApiError, ApiResult, ApiSuccess, SPARTA_MODULE_IDS, SpartaSessionDto, ValidationIssue (+3 more)

### Community 101 - "web/package.json"
Cohesion: 0.18
Nodes (10): next-themes@^0.4.6, tailwind-merge@^3.6.0, tailwindcss@^4, name, private, type, version, next-themes (+2 more)

### Community 102 - "import-users.ts"
Cohesion: 0.22
Nodes (6): csv-parser@^3.2.1, CSV_FILE_PATH, CsvRow, env, prisma, csv-parser

### Community 103 - "credential-seal.ts"
Cohesion: 0.39
Nodes (8): isDevMockEnabled(), CredentialKey, fetchKey(), fromBase64(), getKey(), postWithSealedSecrets(), seal(), toBase64()

## Knowledge Gaps
- **11 isolated node(s):** `POST /v1/admin/users/sync-delete`, `GET /v1/master/branches and /v1/master/areas (updatedSince sync)`, `SSO error codes (INVALID_SSO_TOKEN, SSO_TOKEN_CONSUMED, SSO_TOKEN_EXPIRED, SSO_MODULE_MISMATCH)`, `Maintenance report/dashboard/PJUM authorization`, `Admin user and access management API` (+6 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 654 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Catatan keamanan yang belum dibereskan` connect `credential-sealer.test.ts` to `cn`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **What connects `POST /v1/admin/users/sync-delete`, `GET /v1/master/branches and /v1/master/areas (updatedSince sync)`, `SSO error codes (INVALID_SSO_TOKEN, SSO_TOKEN_CONSUMED, SSO_TOKEN_EXPIRED, SSO_MODULE_MISMATCH)` to the rest of the system?**
  _11 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.08020050125313283 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `app-shell.tsx`, `tentang-sparta-page.tsx`, `credential-sealer.test.ts`, `data-master-page.tsx`, `public-auth-shell.tsx`, `table-pagination.tsx`, `storefront-elevation.tsx`, `Button`, `module-launcher-page.tsx`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `tentang-sparta-page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06862745098039216 - nodes in this community are weakly interconnected._
- **Should `Initial Auth Migration` be split into smaller, more focused modules?**
  _Cohesion score 0.06848357791754019 - nodes in this community are weakly interconnected._
- **Should `users.routes.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._