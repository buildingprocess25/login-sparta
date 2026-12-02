# Graph Report - login-sparta  (2026-12-02)

## Corpus Check
- 215 files · ~99,641 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 1869 nodes · 4964 edges · 98 communities (75 shown, 23 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b8fb4da3`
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
- sparta-master-admin.ts
- PrismaMasterAdminRepository
- module-launcher-page.tsx
- master.routes.ts
- store-sheet-sync.tsx
- store.test.ts
- env.ts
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
- SpartaLaunchableModuleId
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
- store.service.ts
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
- InMemoryAuthRepository
- POST /v1/sso/exchange
- Checklist deploy portal SPARTA (disusun 2026-11-20)
- storefront-elevation.tsx
- fix-branch-passwords.cjs
- InMemoryModuleRepository
- 20261202090000_add_store_sync_run/migration.sql
- Prisma Schema Draft
- typescript@~6
- 20261120030225_add_store_brand_modules/migration.sql
- mapUserRecord filter excluding MAINTENANCE for BRANCH_ADMIN
- Rilis ulang modul Vendor Partnership ke portal produksi
- credential-seal.ts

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
- `Catatan keamanan yang belum dibereskan` --references--> `ModuleRole`  [INFERRED]
  docs/plan/sisa-plan-sparta.md → apps/web/src/lib/sparta-user-admin.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Per-module SSO readiness checklists implementing the module SSO contract** — docs_integration_sparta_building_sso_checklist_building_sso_checklist, docs_integration_sparta_maintenance_sso_checklist_maintenance_sso_checklist, docs_integration_sparta_energy_sso_checklist_energy_sso_checklist, docs_integration_module_sso_contract_module_sso_contract [EXTRACTED 1.00]
- **SPARTA SSO launch-token exchange flow** — docs_integration_module_sso_contract_post_v1_modules_launch, docs_integration_module_sso_contract_launch_token, docs_integration_module_sso_contract_post_v1_sso_exchange, docs_integration_module_sso_contract_user_matching_order, docs_superpowers_plans_2026_06_17_sparta_backend_monorepo_spec_module_launch_model [EXTRACTED 1.00]
- **BRANCH_ADMIN Maintenance login block mechanism** — docs_superpowers_specs_2026_09_09_block_branch_admin_login_design_branch_admin_email_only_rule, docs_superpowers_plans_2026_09_09_block_branch_admin_login_mapuserrecord_filter, docs_superpowers_plans_2026_09_09_block_branch_admin_login_no_ui_access_error, docs_superpowers_plans_2026_06_17_sparta_backend_monorepo_spec_user_module_access_model [INFERRED 0.85]

## Communities (98 total, 23 thin omitted)

### Community 0 - "cn"
Cohesion: 0.10
Nodes (29): Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage(), CardAction(), CardFooter() (+21 more)

### Community 1 - "SPARTA Backend Monorepo Implementation Plan"
Cohesion: 0.18
Nodes (12): POST /v1/admin/users/sync-delete, GET /v1/master/branches and /v1/master/areas (updatedSince sync), Module SSO Contract, SPARTA Building SSO Checklist, Energy role mapping (AUDITOR, ENGINEER, MANAGER, USER), SPARTA Energy SSO Checklist, Maintenance role mapping (ADMIN, BMS, BMC, BNM, MANAGER, USER), SPARTA Maintenance SSO Checklist (+4 more)

### Community 2 - "tentang-sparta-page.tsx"
Cohesion: 0.07
Nodes (46): AcronymFeatureCard(), AcronymFeatureCardProps, AcronymPart, AppPhoneMockup(), AppPhoneMockupProps, PhoneModule, ModuleExplorer(), ModuleExplorerProps (+38 more)

### Community 3 - "Initial Auth Migration"
Cohesion: 0.07
Nodes (49): "AppModule", AppModule_isActive_sortOrder_idx, "AuditEvent", AuditEvent_action_createdAt_idx, AuditEvent_actorUserId_createdAt_idx, AuditEvent_entityType_entityId_idx, "Branch", Branch_code_key (+41 more)

### Community 4 - "users.routes.ts"
Cohesion: 0.08
Nodes (25): scopeAllowsModule(), toPublicModuleId(), mapEvent(), PrismaProvisioningRepository, createServices(), createUsersRouter(), invalidPayload(), MODULE_ADMIN_EDITABLE (+17 more)

### Community 5 - "provisioning.repository.ts"
Cohesion: 0.08
Nodes (23): InMemoryProvisioningRepository, ModuleRoleRecord, NewProvisioningEvent, PrismaEvent, ProvisioningEventRecord, ProvisioningRepository, ProvisioningPublisher, ProvisioningService (+15 more)

### Community 6 - "AuthError"
Cohesion: 0.11
Nodes (21): loginRateLimit, requireAdmin(), requireRoles(), CurrentSpartaSession, Express, Request, AuthRepository, AuthRouterOptions (+13 more)

### Community 7 - "forgot-password-page.tsx"
Cohesion: 0.12
Nodes (45): ChangePasswordDialogProps, ChangePasswordStatus, ChangePasswordStep, StatCardProps, StatTone, TONE_CLASS, Card(), CardContent() (+37 more)

### Community 8 - "data-master-page.tsx"
Cohesion: 0.09
Nodes (62): errorMessage(), LoadState, MasterStorePanel(), MasterStorePanelProps, StatCard(), DOT_CLASS, StatusBadge(), StatusBadgeProps (+54 more)

### Community 9 - "API Dev Dependencies"
Cohesion: 0.09
Nodes (30): devDependencies, csv-parser@^3.2.1, prisma@^6.19.0, supertest@^7.1.4, tsx@^4.21.0, @types/cookie-parser@^1.4.10, @types/cors@^2.8.19, @types/express@^5.0.6 (+22 more)

### Community 10 - "Docker CI Workflow"
Cohesion: 0.08
Nodes (25): permissions, runs-on, steps, jobs, build, name, on, push (+17 more)

### Community 11 - "Web Dependencies"
Cohesion: 0.09
Nodes (23): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, embla-carousel-react@^8.6.0, @fontsource-variable/geist@^5.2.9, input-otp@^1.4.2, lucide-react@^1.17.0, next-themes@^0.4.6 (+15 more)

### Community 12 - "password.routes.ts"
Cohesion: 0.27
Nodes (13): requireSession(), createFirstPasswordRouter(), createPasswordRouter(), createServices(), invalidPayload(), parseBody(), PasswordRouterOptions, changePasswordConfirmSchema (+5 more)

### Community 13 - "eslint.config.js"
Cohesion: 0.14
Nodes (17): devDependencies, eslint@^10, @eslint/js@^10, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.2, globals@^17, prettier@^3.8.3, typescript-eslint@^8 (+9 more)

### Community 14 - "mock-api.ts"
Cohesion: 0.07
Nodes (43): SpartaModuleDto, react-dom@^19.2.6, applyLightTheme(), ThemeProvider(), ThemeProviderContext, ThemeProviderProps, ThemeProviderState, useTheme() (+35 more)

### Community 15 - "shadcn Config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 16 - "Web TS App Config"
Cohesion: 0.09
Nodes (21): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+13 more)

### Community 17 - "API Runtime Dependencies"
Cohesion: 0.09
Nodes (23): dependencies, cookie-parser@^1.4.7, cors@^2.8.5, dotenv@^17.2.3, express@^5.2.1, express-rate-limit@^8.2.1, helmet@^8.1.0, @node-rs/argon2@^2.0.2 (+15 more)

### Community 18 - "AppEnv"
Cohesion: 0.10
Nodes (21): mapLaunch(), mapUser(), PrismaSsoLaunch, PrismaSsoRepository, SsoLaunchRecord, SsoRepository, SsoUserRecord, createSsoRouter() (+13 more)

### Community 19 - "API TS Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 20 - "store-sync.test.ts"
Cohesion: 0.12
Nodes (14): PrismaRun, StoreInsert, StoreSyncRunFinish, StoreSyncRunRecord, StoreUpdate, SyncBranchIndex, SyncStoreRow, BRANCHES (+6 more)

### Community 21 - "Button"
Cohesion: 0.16
Nodes (45): ChangeEmailDialog(), ChangeEmailDialogProps, MODULE_NAMES, ChangePasswordDialog(), MasterAreaDialog(), MasterAreaDialogProps, errorMessage(), MasterBranchDialog() (+37 more)

### Community 22 - "password.service.ts"
Cohesion: 0.19
Nodes (12): AuthUserRecord, OtpChallengeRecord, PasswordOtpPurpose, ChangePasswordConfirmInput, ForgotOtpRequestInput, ForgotOtpVerifyInput, ForgotPasswordResetInput, PasswordUpdateInput (+4 more)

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
Nodes (14): @sparta/shared@workspace:*, prettier-plugin-tailwindcss@^0.8.0, @types/node@^24, @types/react@^19, @types/react-dom@^19, prettier-plugin-tailwindcss, @sparta/shared, @types/node (+6 more)

### Community 28 - "sparta-master-admin.ts"
Cohesion: 0.17
Nodes (23): apiFetch(), addMasterBranchAlias(), BranchFormInput, createMasterArea(), createMasterBranch(), createMasterStore(), getStoreSyncRun(), getStoreSyncStatus() (+15 more)

### Community 30 - "module-launcher-page.tsx"
Cohesion: 0.14
Nodes (24): PortalBackdrop(), PortalBackdropProps, Item(), ItemActions(), ItemContent(), ItemDescription(), ItemFooter(), ItemGroup() (+16 more)

### Community 31 - "master.routes.ts"
Cohesion: 0.12
Nodes (10): requireInternalApiKey(), createMasterRouter(), listQuerySchema, MasterRouterOptions, PrismaStoreRepository, StoreRepository, SetBrandModulesInput, storeSyncQuerySchema (+2 more)

### Community 32 - "store-sheet-sync.tsx"
Cohesion: 0.11
Nodes (38): AppShell(), AppShellProps, getInitials(), getNavItems(), Logo(), describeAccess(), errorMessage(), isEnabled() (+30 more)

### Community 33 - "store.test.ts"
Cohesion: 0.08
Nodes (16): StoreCounts, branchCodeSchema, CreateStoreInput, createStoreSchema, listStoresQuerySchema, nameSchema, optionalText, setBrandModulesSchema (+8 more)

### Community 34 - "env.ts"
Cohesion: 0.11
Nodes (13): AppEnv, CreateOtpChallengeInput, UpdateOtpChallengeInput, createAppWithFakes(), createAuthenticatedAgent(), InMemoryPasswordRepository, TestEmailProvider, testEnv (+5 more)

### Community 35 - "env.ts"
Cohesion: 0.08
Nodes (18): testEnv, envSchema, loadEnv(), provisioningSecret, AuthSessionRecord, testEnv, createAppWithFakes(), ModuleLaunchInput (+10 more)

### Community 36 - "Shared Package Manifest"
Cohesion: 0.15
Nodes (13): devDependencies, typescript@~6, exports, ./api, ./sparta, ./validation, typescript, name (+5 more)

### Community 37 - "Render Deploy Config"
Cohesion: 0.15
Nodes (12): key, sync, value, services, buildCommand, envVars, name, preDeployCommand (+4 more)

### Community 38 - "modules.routes.ts"
Cohesion: 0.14
Nodes (15): moduleLaunchRateLimit, otpRequestRateLimit, otpVerifyRateLimit, ModuleRecord, ModuleRepository, PrismaModuleRepository, createModulesRouter(), invalidModule() (+7 more)

### Community 39 - "master-admin.routes.ts"
Cohesion: 0.19
Nodes (13): actorId(), createStoreSheetSyncService(), MasterAdminRouterOptions, parseBody(), addressSchema, createAliasSchema, createAreaSchema, createBranchSchema (+5 more)

### Community 40 - "API Scripts"
Cohesion: 0.17
Nodes (12): scripts, build, db:seed, dev, dev:uat, lint, prisma, prisma:generate (+4 more)

### Community 41 - "public-auth-shell.tsx"
Cohesion: 0.16
Nodes (14): FasciaStripe(), FasciaStripeProps, acronym, appOrder, AuthBackdrop(), PublicAuthShell(), PublicAuthShellProps, usePanelThemeColor() (+6 more)

### Community 42 - "master-admin.service.ts"
Cohesion: 0.15
Nodes (14): AdminAreaRecord, AdminBranchRecord, MasterAdminRepository, createMasterAdminRouter(), CreateAreaInput, CreateBranchInput, UpdateAreaInput, UpdateBranchInput (+6 more)

### Community 43 - "store-sheet.ts"
Cohesion: 0.21
Nodes (13): Column, fetchServiceAccountToken(), fetchStoreSheetRows(), HEADER_ALIASES, LAT_RANGE, LNG_RANGE, parseCoordinate(), parseStoreRows() (+5 more)

### Community 44 - "store-sync.service.ts"
Cohesion: 0.15
Nodes (12): coordinateText(), createBranchResolver(), isNightlySyncDue(), MIN_ROW_RATIO, nightlySlotStart(), OWNERSHIP, planStoreSync(), ResolvedBranch (+4 more)

### Community 45 - "SpartaLaunchableModuleId"
Cohesion: 0.08
Nodes (16): CreateUserInput, UpdateUserInput, UsersRepository, IDENTITY_FIELDS, UsersProvisioning, UsersService, UsersServiceCreateInput, UsersServiceUpdateInput (+8 more)

### Community 46 - "sparta.ts"
Cohesion: 0.12
Nodes (15): AdminUserDto, MasterBranchAliasDto, MasterStoreStatusFilter, ModuleRoleDto, ProvisioningEventDto, ProvisioningEventStatus, SPARTA_PROVISIONING_EVENT_TYPES, SPARTA_SSO_CONTRACT_VERSION (+7 more)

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
Cohesion: 0.13
Nodes (10): CSV_FILE_PATH, CsvRow, env, prisma, @tailwindcss/vite@^4, vite@^8, @vitejs/plugin-react@^6, @tailwindcss/vite (+2 more)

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
Cohesion: 0.14
Nodes (10): adminModulesOf(), AuthAccessModuleId, isLaunchableModule(), LaunchablePrismaModuleId, mapSessionRecord(), mapUserRecord(), moduleIdMap, PrismaAuthRepository (+2 more)

### Community 55 - "credential-sealer.test.ts"
Cohesion: 0.13
Nodes (15): StoreBrand, Aturan kerja (berlaku untuk semua sesi), Catatan keamanan yang belum dibereskan, Fase 2 di modul (belum mulai), Fase 3: master Toko, Fase 4: master Fasilitas, Keputusan yang menunggu user, Langkah berikutnya: Fase 2B (+7 more)

### Community 56 - "Web TS Root Config"
Cohesion: 0.40
Nodes (4): compilerOptions, paths, files, references

### Community 63 - "StoreSheetSyncService"
Cohesion: 0.21
Nodes (8): isStoreSheetConfigured(), StoreSheetConfig, StoreSyncRepository, StoreSheetSyncService, toRunDto(), StoreSyncRunDetailDto, StoreSyncStatusDto, StoreSyncTrigger

### Community 64 - "user-management-page.tsx"
Cohesion: 0.09
Nodes (36): SPARTA_LAUNCHABLE_MODULE_IDS, SpartaPortalRole, SpartaUserStatus, dateFormat, errorMessage(), EVENT_LABEL, EVENT_STATUS, EventsState (+28 more)

### Community 65 - "store.service.ts"
Cohesion: 0.16
Nodes (12): buildWhere(), mapStore(), PrismaStore, StoreBrandRecord, storeInclude, StoreRecord, ListStoresQuery, toPublicModule() (+4 more)

### Community 66 - "master.test.ts"
Cohesion: 0.07
Nodes (22): envPath, normalizeBranchAlias(), MasterAreaRecord, MasterBranchRecord, MasterListFilter, MasterRepository, PrismaMasterRepository, createTestApp() (+14 more)

### Community 68 - "app.ts"
Cohesion: 0.14
Nodes (19): AppOptions, createApp(), createCorsOptions(), errorHandler(), notFoundHandler(), openSealedCredentials(), SEALABLE_FIELDS, sealedSchema (+11 more)

### Community 69 - "set-provisioning-url.ts"
Cohesion: 0.18
Nodes (11): apply, args, env, fail(), isLocal, main(), moduleArg, moduleId (+3 more)

### Community 71 - "SPARTA Login Portal README"
Cohesion: 0.20
Nodes (12): apps/web index.html (SPARTA SPA entry), Frontend stack: React 19 + Vite 8 + TS 6 + Tailwind v4 + shadcn/ui, AppModule model (DB-configured callbackUrl), Deployment Architecture (Vercel Free + Render Standard), Deployment: Vercel (web) + Render (api), @sparta/api (apps/api Express backend), SPARTA Login Portal README, @sparta/web (apps/web) (+4 more)

### Community 72 - "portal-access.ts"
Cohesion: 0.33
Nodes (9): Express, forbidden(), Request, requireMasterRead(), requireMasterWrite(), requireUserAdmin(), sessionUser(), UserAdminScope (+1 more)

### Community 73 - "App.tsx"
Cohesion: 0.32
Nodes (10): App(), loadSession(), getCurrentSpartaSession(), isSpartaSsoEnabled(), logoutFromSparta(), AppRoute, getCurrentRoute(), getDefaultRoute() (+2 more)

### Community 74 - "table-pagination.tsx"
Cohesion: 0.37
Nodes (11): pageNumbers(), TablePagination(), TablePaginationProps, Pagination(), PaginationContent(), PaginationEllipsis(), PaginationItem(), PaginationLink() (+3 more)

### Community 75 - "modules.repository.ts"
Cohesion: 0.10
Nodes (18): globalForPrisma, prisma, adminRoleInclude, CreateAuditEventInput, CreateModuleLaunchInput, mapModule(), ModuleLaunchRecord, prismaModuleIdByPublicId (+10 more)

### Community 76 - "InMemoryAuthRepository"
Cohesion: 0.06
Nodes (5): CreateSessionInput, InMemoryAuthRepository, InMemoryAuthRepository, InMemoryAuthRepository, InMemoryAuthRepository

### Community 77 - "POST /v1/sso/exchange"
Cohesion: 0.22
Nodes (10): POST /v1/admin/users/sync, One-time Launch Token (TTL 2 min), POST /v1/modules/:moduleId/launch, POST /v1/sso/exchange, SpartaSsoUserPayload (contract v2), SSO error codes (INVALID_SSO_TOKEN, SSO_TOKEN_CONSUMED, SSO_TOKEN_EXPIRED, SSO_MODULE_MISMATCH), SSO Launch-and-Exchange Flow, ModuleLaunch model (launchTokenHash, consumedAt) (+2 more)

### Community 78 - "Checklist deploy portal SPARTA (disusun 2026-11-20)"
Cohesion: 0.25
Nodes (6): Checklist deploy portal SPARTA (disusun 2026-11-20), Setelah semua tahap, Tahap 0: Persiapan (sebelum hari H), Tahap 1: Deploy portal (aman untuk semua modul), Tahap 2: Provisioning Energy dan CarbonTrack, Tahap 3: PALING AKHIR, konversi kode cabang dan master toko

### Community 79 - "storefront-elevation.tsx"
Cohesion: 0.17
Nodes (12): LogoProps, axes, Callout, callouts, circle(), delay(), line(), rect() (+4 more)

### Community 84 - "Prisma Schema Draft"
Cohesion: 0.20
Nodes (8): apiFetch credentialed API client, AuditEvent model, OtpChallenge model, OTP password recovery and change (HMAC-hashed OTP), Prisma Schema Draft, Session model, User model, UserModuleAccess model (per-module role)

### Community 91 - "mapUserRecord filter excluding MAINTENANCE for BRANCH_ADMIN"
Cohesion: 0.48
Nodes (5): P0 Authentication Core, Block BRANCH_ADMIN Login Implementation Plan, mapUserRecord filter excluding MAINTENANCE for BRANCH_ADMIN, NO_UI_ACCESS 403 AuthError on empty access, Block BRANCH_ADMIN Login Design

### Community 92 - "Rilis ulang modul Vendor Partnership ke portal produksi"
Cohesion: 0.33
Nodes (5): Apa yang terjadi, Langkah rilis, Rilis ulang modul Vendor Partnership ke portal produksi, Rollback, Yang berubah supaya tidak terulang

### Community 93 - "credential-seal.ts"
Cohesion: 0.10
Nodes (20): API_SHARED_MODULE_IDS, ApiSessionResponse, ApiError, ApiResult, ApiSuccess, SPARTA_MODULE_IDS, SpartaSessionDto, isSpartaLaunchableModuleId() (+12 more)

## Knowledge Gaps
- **11 isolated node(s):** `POST /v1/admin/users/sync-delete`, `GET /v1/master/branches and /v1/master/areas (updatedSince sync)`, `SSO error codes (INVALID_SSO_TOKEN, SSO_TOKEN_CONSUMED, SSO_TOKEN_EXPIRED, SSO_MODULE_MISMATCH)`, `Maintenance report/dashboard/PJUM authorization`, `Admin user and access management API` (+6 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 646 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Catatan keamanan yang belum dibereskan` connect `credential-sealer.test.ts` to `user-management-page.tsx`, `cn`, `app.ts`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **What connects `POST /v1/admin/users/sync-delete`, `GET /v1/master/branches and /v1/master/areas (updatedSince sync)`, `SSO error codes (INVALID_SSO_TOKEN, SSO_TOKEN_CONSUMED, SSO_TOKEN_EXPIRED, SSO_MODULE_MISMATCH)` to the rest of the system?**
  _11 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.1024390243902439 - nodes in this community are weakly interconnected._
- **Why does `Sisa Plan SPARTA (diperbarui 2026-11-20)` connect `credential-sealer.test.ts` to `Checklist deploy portal SPARTA (disusun 2026-11-20)`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `tentang-sparta-page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06638714185883997 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `store-sheet-sync.tsx`, `tentang-sparta-page.tsx`, `forgot-password-page.tsx`, `data-master-page.tsx`, `public-auth-shell.tsx`, `table-pagination.tsx`, `storefront-elevation.tsx`, `Button`, `credential-sealer.test.ts`, `module-launcher-page.tsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `Initial Auth Migration` be split into smaller, more focused modules?**
  _Cohesion score 0.06848357791754019 - nodes in this community are weakly interconnected._