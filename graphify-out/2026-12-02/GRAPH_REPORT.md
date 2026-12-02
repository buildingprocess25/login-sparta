# Graph Report - login-sparta  (2026-12-02)

## Corpus Check
- 216 files · ~100,501 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 1881 nodes · 4981 edges · 106 communities (83 shown, 23 thin omitted)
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
- forgot-password-page.tsx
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
- SpartaLaunchableModuleId
- PrismaMasterAdminRepository
- module-launcher-page.tsx
- createMasterAdminRouter
- store-sheet-sync.tsx
- store.test.ts
- password.test.ts
- env.ts
- Shared Package Manifest
- Render Deploy Config
- modules.routes.ts
- master-admin.routes.ts
- API Scripts
- public-auth-shell.tsx
- master-admin.service.ts
- store-sheet.ts
- store-sync.service.ts
- users.test.ts
- sparta.ts
- InMemoryMasterAdminRepository
- sparta-auth.ts
- seed.ts
- Vite Config
- pnpm Workspace
- Legacy User Merge Script
- Web Scripts
- auth.repository.ts
- credential-sealer.test.ts
- Web TS Root Config
- StoreSheetSyncService
- user-management-page.tsx
- PrismaStoreRepository
- master.test.ts
- PrismaStoreSyncRepository
- app.ts
- set-provisioning-url.ts
- sparta-assets.ts
- SPARTA Login Portal README
- portal-access.ts
- App.tsx
- table-pagination.tsx
- modules.repository.ts
- modules.test.ts
- convert-branch-codes.ts
- Checklist deploy portal SPARTA (disusun 2026-11-20)
- storefront-elevation.tsx
- PrismaUsersRepository
- PrismaProvisioningRepository
- 20261202090000_add_store_sync_run/migration.sql
- email.service.ts
- Prisma Schema Draft
- InMemoryStoreRepository
- 20261120030225_add_store_brand_modules/migration.sql
- InMemoryProvisioningRepository
- mapUserRecord filter excluding MAINTENANCE for BRANCH_ADMIN
- Rilis ulang modul Vendor Partnership ke portal produksi
- ApiSuccess
- cleanup-branches.ts
- web/package.json
- import-users.ts
- credential-seal.ts
- copy-master-data.ts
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
- `Apa yang terjadi` --references--> `ModuleRole`  [INFERRED]
  docs/plan/vendor-partnership-rollout.md → apps/web/src/lib/sparta-user-admin.ts
- `Catatan keamanan yang belum dibereskan` --references--> `openSealedCredentials()`  [INFERRED]
  docs/plan/sisa-plan-sparta.md → apps/api/src/middleware/open-sealed-credentials.ts
- `Fase 3: master Toko` --references--> `now()`  [INFERRED]
  docs/plan/sisa-plan-sparta.md → apps/web/src/lib/dev-mock/mock-api.ts
- `Catatan keamanan yang belum dibereskan` --references--> `cn()`  [INFERRED]
  docs/plan/sisa-plan-sparta.md → apps/web/src/lib/utils.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Per-module SSO readiness checklists implementing the module SSO contract** — docs_integration_sparta_building_sso_checklist_building_sso_checklist, docs_integration_sparta_maintenance_sso_checklist_maintenance_sso_checklist, docs_integration_sparta_energy_sso_checklist_energy_sso_checklist, docs_integration_module_sso_contract_module_sso_contract [EXTRACTED 1.00]
- **SPARTA SSO launch-token exchange flow** — docs_integration_module_sso_contract_post_v1_modules_launch, docs_integration_module_sso_contract_launch_token, docs_integration_module_sso_contract_post_v1_sso_exchange, docs_integration_module_sso_contract_user_matching_order, docs_superpowers_plans_2026_06_17_sparta_backend_monorepo_spec_module_launch_model [EXTRACTED 1.00]
- **BRANCH_ADMIN Maintenance login block mechanism** — docs_superpowers_specs_2026_09_09_block_branch_admin_login_design_branch_admin_email_only_rule, docs_superpowers_plans_2026_09_09_block_branch_admin_login_mapuserrecord_filter, docs_superpowers_plans_2026_09_09_block_branch_admin_login_no_ui_access_error, docs_superpowers_plans_2026_06_17_sparta_backend_monorepo_spec_user_module_access_model [INFERRED 0.85]

## Communities (106 total, 23 thin omitted)

### Community 0 - "cn"
Cohesion: 0.13
Nodes (25): ScribbleUnderline(), ScribbleUnderlineProps, AlertDialogMedia(), AvatarBadge(), AvatarGroup(), AvatarGroupCount(), AvatarImage(), FieldContent() (+17 more)

### Community 1 - "SPARTA Backend Monorepo Implementation Plan"
Cohesion: 0.16
Nodes (17): POST /v1/admin/users/sync, POST /v1/admin/users/sync-delete, One-time Launch Token (TTL 2 min), GET /v1/master/branches and /v1/master/areas (updatedSince sync), Module SSO Contract, POST /v1/modules/:moduleId/launch, POST /v1/sso/exchange, SpartaSsoUserPayload (contract v2) (+9 more)

### Community 2 - "tentang-sparta-page.tsx"
Cohesion: 0.07
Nodes (44): AcronymFeatureCard(), AcronymFeatureCardProps, AcronymPart, AppPhoneMockup(), AppPhoneMockupProps, PhoneModule, ModuleExplorer(), ModuleExplorerProps (+36 more)

### Community 3 - "Initial Auth Migration"
Cohesion: 0.07
Nodes (49): "AppModule", AppModule_isActive_sortOrder_idx, "AuditEvent", AuditEvent_action_createdAt_idx, AuditEvent_actorUserId_createdAt_idx, AuditEvent_entityType_entityId_idx, "Branch", Branch_code_key (+41 more)

### Community 4 - "users.routes.ts"
Cohesion: 0.11
Nodes (23): scopeAllowsModule(), requireInternalApiKey(), createServices(), createUsersRouter(), invalidPayload(), MODULE_ADMIN_EDITABLE, outOfScope(), parseBody() (+15 more)

### Community 5 - "provisioning.repository.ts"
Cohesion: 0.11
Nodes (19): ModuleRoleRecord, NewProvisioningEvent, PrismaEvent, ProvisioningEventRecord, ProvisioningRepository, ProvisioningPublisher, ProvisioningService, ProvisioningServiceOptions (+11 more)

### Community 6 - "AuthError"
Cohesion: 0.14
Nodes (17): requireAdmin(), CurrentSpartaSession, Express, Request, AuthRepository, cookieOptions(), createAuthRouter(), LoginInput (+9 more)

### Community 7 - "forgot-password-page.tsx"
Cohesion: 0.15
Nodes (35): Card(), CardAction(), CardContent(), CardDescription(), CardFooter(), CardHeader(), CardTitle(), InputGroup() (+27 more)

### Community 8 - "data-master-page.tsx"
Cohesion: 0.07
Nodes (63): errorMessage(), LoadState, MasterStorePanel(), MasterStorePanelProps, StatCard(), StatCardProps, StatTone, TONE_CLASS (+55 more)

### Community 9 - "API Dev Dependencies"
Cohesion: 0.10
Nodes (27): devDependencies, csv-parser@^3.2.1, tsx@^4.21.0, @types/cookie-parser@^1.4.10, @types/cors@^2.8.19, @types/express@^5.0.6, @types/node@^24.0.0, @types/nodemailer@^8.0.1 (+19 more)

### Community 10 - "Docker CI Workflow"
Cohesion: 0.08
Nodes (25): permissions, runs-on, steps, jobs, build, name, on, push (+17 more)

### Community 11 - "Web Dependencies"
Cohesion: 0.11
Nodes (19): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, input-otp@^1.4.2, lucide-react@^1.17.0, next-themes@^0.4.6, radix-ui@^1.5.0, react@^19.2.6 (+11 more)

### Community 12 - "password.routes.ts"
Cohesion: 0.21
Nodes (15): loginRateLimit, moduleLaunchRateLimit, otpRequestRateLimit, otpVerifyRateLimit, requireSession(), createFirstPasswordRouter(), createPasswordRouter(), createServices() (+7 more)

### Community 13 - "eslint.config.js"
Cohesion: 0.15
Nodes (12): eslint@^10, @eslint/js@^10, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.2, globals@^17, typescript-eslint@^8, eslint, @eslint/js (+4 more)

### Community 14 - "mock-api.ts"
Cohesion: 0.08
Nodes (42): react-dom@^19.2.6, applyLightTheme(), ThemeProvider(), ThemeProviderContext, ThemeProviderProps, ThemeProviderState, useTheme(), Toaster() (+34 more)

### Community 15 - "shadcn Config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 16 - "Web TS App Config"
Cohesion: 0.09
Nodes (21): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+13 more)

### Community 17 - "API Runtime Dependencies"
Cohesion: 0.10
Nodes (20): dependencies, cookie-parser@^1.4.7, express@^5.2.1, express-rate-limit@^8.2.1, helmet@^8.1.0, @node-rs/argon2@^2.0.2, nodemailer@^9.0.0, pino@^10.1.0 (+12 more)

### Community 18 - "AppEnv"
Cohesion: 0.16
Nodes (15): mapLaunch(), mapUser(), PrismaSsoLaunch, PrismaSsoRepository, SsoLaunchRecord, SsoRepository, SsoUserRecord, createSsoRouter() (+7 more)

### Community 19 - "API TS Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 20 - "store-sync.test.ts"
Cohesion: 0.12
Nodes (15): StoreSheetConfig, PrismaRun, StoreInsert, StoreSyncRunFinish, StoreSyncRunRecord, StoreUpdate, SyncBranchIndex, SyncStoreRow (+7 more)

### Community 21 - "Button"
Cohesion: 0.18
Nodes (38): ChangeEmailDialog(), ChangeEmailDialogProps, MODULE_NAMES, ChangePasswordDialog(), ChangePasswordDialogProps, ChangePasswordStatus, ChangePasswordStep, MasterAreaDialog() (+30 more)

### Community 22 - "password.service.ts"
Cohesion: 0.16
Nodes (14): AuthUserRecord, AuthError, OtpChallengeRecord, PasswordOtpPurpose, PasswordRepository, ChangePasswordConfirmInput, ForgotOtpRequestInput, ForgotOtpVerifyInput (+6 more)

### Community 23 - "Web TS Node Config"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+9 more)

### Community 24 - "Root Workspace Package"
Cohesion: 0.12
Nodes (17): devDependencies, prettier@^3.8.3, prettier-plugin-tailwindcss@^0.8.0, prettier, prettier-plugin-tailwindcss, name, private, scripts (+9 more)

### Community 25 - "Antislop UI Rules"
Cohesion: 0.20
Nodes (6): antislop Skill (Anti-slop UI filter), Two Usage Modes (During / After audit), AGENTS.md (Codex guidance), Frontend stack: React 19 + Vite 8 + TS 6 + Tailwind v4 + shadcn/ui, AI Coding Rules (AI_RULES.md), CLAUDE.md (Claude Code guidance)

### Community 26 - "Shared TS Config"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+8 more)

### Community 27 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, prettier@^3.8.3, prettier-plugin-tailwindcss@^0.8.0, @types/node@^24, @types/react@^19, @types/react-dom@^19, typescript@~6, vitest@^4.1.8 (+7 more)

### Community 28 - "SpartaLaunchableModuleId"
Cohesion: 0.12
Nodes (9): UsersRepository, IDENTITY_FIELDS, UsersProvisioning, UsersService, UsersServiceCreateInput, UsersServiceUpdateInput, SpartaLaunchableModuleId, ValidationIssue (+1 more)

### Community 30 - "module-launcher-page.tsx"
Cohesion: 0.15
Nodes (23): PortalBackdrop(), PortalBackdropProps, Item(), ItemActions(), ItemContent(), ItemDescription(), ItemFooter(), ItemGroup() (+15 more)

### Community 31 - "createMasterAdminRouter"
Cohesion: 0.23
Nodes (8): actorId(), createMasterAdminRouter(), parseBody(), createMasterRouter(), StoreService, toPrismaModule(), toPublicModule(), StoreBrandAdminDto

### Community 32 - "store-sheet-sync.tsx"
Cohesion: 0.09
Nodes (60): SPARTA_LAUNCHABLE_MODULE_IDS, AppShell(), AppShellProps, getInitials(), getNavItems(), describeAccess(), errorMessage(), isEnabled() (+52 more)

### Community 33 - "store.test.ts"
Cohesion: 0.09
Nodes (26): listQuerySchema, PrismaStore, StoreBrandRecord, storeInclude, StoreRecord, StoreRepository, branchCodeSchema, CreateStoreInput (+18 more)

### Community 34 - "password.test.ts"
Cohesion: 0.10
Nodes (7): CreateOtpChallengeInput, UpdateOtpChallengeInput, createAppWithFakes(), createAuthenticatedAgent(), InMemoryAuthRepository, InMemoryPasswordRepository, testEnv

### Community 35 - "env.ts"
Cohesion: 0.11
Nodes (14): supertest@^7.1.4, testEnv, envSchema, provisioningSecret, requireRoles(), run(), testEnv, addLaunch() (+6 more)

### Community 36 - "Shared Package Manifest"
Cohesion: 0.15
Nodes (13): devDependencies, typescript@~6, exports, ./api, ./sparta, ./validation, typescript, name (+5 more)

### Community 37 - "Render Deploy Config"
Cohesion: 0.15
Nodes (12): key, sync, value, services, buildCommand, envVars, name, preDeployCommand (+4 more)

### Community 38 - "modules.routes.ts"
Cohesion: 0.14
Nodes (15): AppEnv, mapModule(), ModuleRecord, ModuleRepository, PrismaModuleRepository, createModulesRouter(), invalidModule(), isModuleId() (+7 more)

### Community 39 - "master-admin.routes.ts"
Cohesion: 0.18
Nodes (14): createStoreSheetSyncService(), addressSchema, createAliasSchema, createAreaSchema, createBranchSchema, masterCodeSchema, nameSchema, updateAreaSchema (+6 more)

### Community 40 - "API Scripts"
Cohesion: 0.17
Nodes (12): scripts, build, db:seed, dev, dev:uat, lint, prisma, prisma:generate (+4 more)

### Community 41 - "public-auth-shell.tsx"
Cohesion: 0.13
Nodes (15): FasciaStripe(), FasciaStripeProps, Logo(), LogoProps, acronym, appOrder, AuthBackdrop(), PublicAuthShell() (+7 more)

### Community 42 - "master-admin.service.ts"
Cohesion: 0.14
Nodes (13): AdminAreaRecord, AdminBranchRecord, MasterAdminRepository, CreateAreaInput, CreateBranchInput, UpdateAreaInput, UpdateBranchInput, MasterAdminService (+5 more)

### Community 43 - "store-sheet.ts"
Cohesion: 0.23
Nodes (13): Column, fetchServiceAccountToken(), fetchStoreSheetRows(), HEADER_ALIASES, LAT_RANGE, LNG_RANGE, parseCoordinate(), parseStoreRows() (+5 more)

### Community 44 - "store-sync.service.ts"
Cohesion: 0.13
Nodes (13): isStoreSheetConfigured(), coordinateText(), createBranchResolver(), isNightlySyncDue(), MIN_ROW_RATIO, nightlySlotStart(), OWNERSHIP, planStoreSync() (+5 more)

### Community 45 - "users.test.ts"
Cohesion: 0.11
Nodes (6): CreateUserInput, UpdateUserInput, InMemoryAuthRepository, InMemoryUsersRepository, sync(), testEnv

### Community 46 - "sparta.ts"
Cohesion: 0.12
Nodes (16): MasterBranchAliasDto, MasterStoreStatusFilter, ProvisioningEventStatus, SPARTA_MASTER_DATA_ROLES, SPARTA_PROVISIONING_EVENT_TYPES, SPARTA_SSO_CONTRACT_VERSION, SpartaModuleLaunchDto, SpartaPortalRole (+8 more)

### Community 47 - "InMemoryMasterAdminRepository"
Cohesion: 0.12
Nodes (3): AreaPatch, BranchPatch, InMemoryMasterAdminRepository

### Community 48 - "sparta-auth.ts"
Cohesion: 0.12
Nodes (15): ChangeEmailResult, ChangePasswordWithOtpInput, devModuleLoginUrls, envModuleLoginUrls, LoginInput, LoginResult, mergeModule(), ModulesResponse (+7 more)

### Community 49 - "seed.ts"
Cohesion: 0.21
Nodes (12): branchSeeds, env, legacySeedEmails, main(), moduleRoleSeeds, moduleSeeds, prisma, seedBranches() (+4 more)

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
Cohesion: 0.20
Nodes (4): isLaunchableModule(), mapSessionRecord(), mapUserRecord(), PrismaAuthRepository

### Community 55 - "credential-sealer.test.ts"
Cohesion: 0.14
Nodes (14): StoreBrand, Aturan kerja (berlaku untuk semua sesi), Fase 2 di modul (belum mulai), Fase 3: master Toko, Fase 4: master Fasilitas, Keputusan yang menunggu user, Langkah berikutnya: Fase 2B, Lingkungan dev (+6 more)

### Community 56 - "Web TS Root Config"
Cohesion: 0.40
Nodes (4): compilerOptions, paths, files, references

### Community 63 - "StoreSheetSyncService"
Cohesion: 0.36
Nodes (4): StoreSyncRepository, StoreSheetSyncService, toRunDto(), StoreSyncTrigger

### Community 64 - "user-management-page.tsx"
Cohesion: 0.07
Nodes (63): AdminUserDto, ModuleRoleDto, ProvisioningEventDto, SpartaUserStatus, ModuleRoleSelect(), ModuleRoleSelectProps, DOT_CLASS, StatusBadge() (+55 more)

### Community 65 - "PrismaStoreRepository"
Cohesion: 0.18
Nodes (3): buildWhere(), mapStore(), PrismaStoreRepository

### Community 66 - "master.test.ts"
Cohesion: 0.21
Nodes (9): normalizeBranchAlias(), MasterAreaRecord, MasterBranchRecord, MasterListFilter, MasterRepository, PrismaMasterRepository, createTestApp(), InMemoryMasterRepository (+1 more)

### Community 68 - "app.ts"
Cohesion: 0.10
Nodes (26): cors@^2.8.5, AppOptions, createApp(), createCorsOptions(), errorHandler(), notFoundHandler(), openSealedCredentials(), SEALABLE_FIELDS (+18 more)

### Community 69 - "set-provisioning-url.ts"
Cohesion: 0.18
Nodes (11): apply, args, env, fail(), isLocal, main(), moduleArg, moduleId (+3 more)

### Community 71 - "SPARTA Login Portal README"
Cohesion: 0.17
Nodes (13): apps/web index.html (SPARTA SPA entry), Frontend stack: React 19 + Vite 8 + TS 6 + Tailwind v4 + shadcn/ui, Deployment Architecture (Vercel Free + Render Standard), Shared API contracts (SpartaModuleId, SpartaSessionDto, ApiSuccess/ApiError), Deployment: Vercel (web) + Render (api), @sparta/api (apps/api Express backend), SPARTA Login Portal README, @sparta/shared (apps/shared types & validation) (+5 more)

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
Cohesion: 0.08
Nodes (24): prisma, { PrismaClient }, globalForPrisma, prisma, adminModulesOf(), adminRoleInclude, AuthAccessModuleId, LaunchablePrismaModuleId (+16 more)

### Community 76 - "modules.test.ts"
Cohesion: 0.06
Nodes (11): AuthSessionRecord, CreateSessionInput, InMemoryAuthRepository, testEnv, createAppWithFakes(), InMemoryAuthRepository, InMemoryModuleRepository, ModuleLaunchInput (+3 more)

### Community 77 - "convert-branch-codes.ts"
Cohesion: 0.12
Nodes (14): dotenv@^17.2.3, prisma@^6.19.0, envPath, apply, args, convert(), env, isLocal (+6 more)

### Community 78 - "Checklist deploy portal SPARTA (disusun 2026-11-20)"
Cohesion: 0.25
Nodes (6): Checklist deploy portal SPARTA (disusun 2026-11-20), Setelah semua tahap, Tahap 0: Persiapan (sebelum hari H), Tahap 1: Deploy portal (aman untuk semua modul), Tahap 2: Provisioning Energy dan CarbonTrack, Tahap 3: PALING AKHIR, konversi kode cabang dan master toko

### Community 79 - "storefront-elevation.tsx"
Cohesion: 0.26
Nodes (11): axes, Callout, callouts, circle(), delay(), line(), rect(), SketchAnimated (+3 more)

### Community 80 - "PrismaUsersRepository"
Cohesion: 0.26
Nodes (3): toPrismaModuleId(), mapUserRecord(), PrismaUsersRepository

### Community 81 - "PrismaProvisioningRepository"
Cohesion: 0.19
Nodes (3): toPublicModuleId(), mapEvent(), PrismaProvisioningRepository

### Community 83 - "email.service.ts"
Cohesion: 0.33
Nodes (6): TestEmailProvider, ConsoleEmailProvider, createEmailProvider(), EmailMessage, EmailProvider, GmailEmailProvider

### Community 84 - "Prisma Schema Draft"
Cohesion: 0.32
Nodes (8): AppModule model (DB-configured callbackUrl), AuditEvent model, ModuleLaunch model (launchTokenHash, consumedAt), OtpChallenge model, OTP password recovery and change (HMAC-hashed OTP), Prisma Schema Draft, User model, UserModuleAccess model (per-module role)

### Community 91 - "mapUserRecord filter excluding MAINTENANCE for BRANCH_ADMIN"
Cohesion: 0.33
Nodes (7): Energy role mapping (AUDITOR, ENGINEER, MANAGER, USER), Maintenance role mapping (ADMIN, BMS, BMC, BNM, MANAGER, USER), P0 Authentication Core, Block BRANCH_ADMIN Login Implementation Plan, mapUserRecord filter excluding MAINTENANCE for BRANCH_ADMIN, NO_UI_ACCESS 403 AuthError on empty access, Block BRANCH_ADMIN Login Design

### Community 92 - "Rilis ulang modul Vendor Partnership ke portal produksi"
Cohesion: 0.33
Nodes (5): Apa yang terjadi, Langkah rilis, Rilis ulang modul Vendor Partnership ke portal produksi, Rollback, Yang berubah supaya tidak terulang

### Community 93 - "ApiSuccess"
Cohesion: 0.20
Nodes (9): API_SHARED_MODULE_IDS, ApiSessionResponse, ApiError, ApiResult, ApiSuccess, SPARTA_MODULE_IDS, SpartaSessionDto, WEB_SHARED_MODULE_IDS (+1 more)

### Community 95 - "cleanup-branches.ts"
Cohesion: 0.22
Nodes (10): apply, args, cleanup(), DEACTIVATE, env, isLocal, main(), MOVES (+2 more)

### Community 101 - "web/package.json"
Cohesion: 0.18
Nodes (10): embla-carousel-react@^8.6.0, @fontsource-variable/geist@^5.2.9, @sparta/shared@workspace:*, @sparta/shared, name, private, type, version (+2 more)

### Community 102 - "import-users.ts"
Cohesion: 0.20
Nodes (6): CSV_FILE_PATH, CsvRow, env, prisma, loadEnv(), baseEnv

### Community 103 - "credential-seal.ts"
Cohesion: 0.39
Nodes (8): isDevMockEnabled(), CredentialKey, fetchKey(), fromBase64(), getKey(), postWithSealedSecrets(), seal(), toBase64()

### Community 104 - "copy-master-data.ts"
Cohesion: 0.25
Nodes (6): apply, args, env, isLocal, source, target

## Knowledge Gaps
- **11 isolated node(s):** `POST /v1/admin/users/sync-delete`, `GET /v1/master/branches and /v1/master/areas (updatedSince sync)`, `Maintenance report/dashboard/PJUM authorization`, `Admin user and access management API`, `Tanya ARTA frontend-only placeholder (non-goal)` (+6 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 653 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Sisa Plan SPARTA (diperbarui 2026-11-20)` connect `credential-sealer.test.ts` to `user-management-page.tsx`, `Checklist deploy portal SPARTA (disusun 2026-11-20)`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **What connects `POST /v1/admin/users/sync-delete`, `GET /v1/master/branches and /v1/master/areas (updatedSince sync)`, `Maintenance report/dashboard/PJUM authorization` to the rest of the system?**
  _11 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.13174603174603175 - nodes in this community are weakly interconnected._
- **Why does `Catatan keamanan yang belum dibereskan` connect `user-management-page.tsx` to `cn`, `app.ts`, `credential-sealer.test.ts`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `tentang-sparta-page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07058823529411765 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `store-sheet-sync.tsx`, `user-management-page.tsx`, `tentang-sparta-page.tsx`, `forgot-password-page.tsx`, `data-master-page.tsx`, `public-auth-shell.tsx`, `table-pagination.tsx`, `storefront-elevation.tsx`, `Button`, `module-launcher-page.tsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `Initial Auth Migration` be split into smaller, more focused modules?**
  _Cohesion score 0.06848357791754019 - nodes in this community are weakly interconnected._