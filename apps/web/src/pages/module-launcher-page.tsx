import * as React from "react"
import { ArrowUpRight, Loader2, Lock } from "lucide-react"
import { toast } from "sonner"
import { withOpenModules } from "@sparta/shared"

import { AppShell } from "@/components/app-shell"
import { PortalBackdrop } from "@/components/portal-backdrop"
import { Badge } from "@/components/ui/badge"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import {
  getAccessibleApps,
  getModuleLoginUrl,
  isModuleLaunchable,
  isSpartaSsoEnabled,
  launchSpartaModule,
  SPARTA_APPS,
  type SpartaApp,
  type SpartaAppId,
  type SpartaSession,
} from "@/lib/sparta-auth"
import { SPARTA_APP_LOGOS } from "@/lib/sparta-assets"
import { cn } from "@/lib/utils"

const appOrder: SpartaAppId[] = [
  "building",
  "maintenance",
  "energy",
  "siaga",
  "carbontrack",
  "vendor-partnership",
  "suara-cabang",
  "engineering",
]

const launchableModuleNames = (() => {
  const names = appOrder
    .filter((appId) => isModuleLaunchable(appId))
    .map((appId) => SPARTA_APPS[appId].shortName)

  return names.length > 1
    ? `${names.slice(0, -1).join(", ")}, atau ${names.at(-1)}`
    : (names[0] ?? "")
})()

type ModuleThemeStyle = React.CSSProperties & {
  "--primary": string
  "--ring": string
}

const moduleThemeStyles = {
  building: {
    "--primary": "#e6000b",
    "--ring": "#e6000b",
  },
  maintenance: {
    "--primary": "#0069a7",
    "--ring": "#0069a7",
  },
  energy: {
    "--primary": "#007a55",
    "--ring": "#007a55",
  },
  siaga: {
    "--primary": "#123B6D",
    "--ring": "#123B6D",
  },
  carbontrack: {
    "--primary": "#902830",
    "--ring": "#902830",
  },
  "vendor-partnership": {
    "--primary": "#0e6fc6",
    "--ring": "#0e6fc6",
  },
  "suara-cabang": {
    "--primary": "#2b2d42",
    "--ring": "#2b2d42",
  },
  engineering: {
    "--primary": "#808080",
    "--ring": "#808080",
  },
} satisfies Record<SpartaAppId, ModuleThemeStyle>

type ModuleLauncherPageProps = {
  session: SpartaSession | null
  onLogout?: () => void
}

function getFallbackApps(session: SpartaSession | null) {
  return appOrder.map((appId) => ({
    ...SPARTA_APPS[appId],
    hasAccess:
      isModuleLaunchable(appId) &&
      (session ? withOpenModules(session.access).includes(appId) : true),
  }))
}

function ModuleLauncherPage({ session, onLogout }: ModuleLauncherPageProps) {
  const ssoEnabled = isSpartaSsoEnabled()
  const [apps, setApps] = React.useState<SpartaApp[]>(() =>
    getFallbackApps(session)
  )
  const [launchingAppId, setLaunchingAppId] =
    React.useState<SpartaAppId | null>(null)
  const [hoveredAppId, setHoveredAppId] = React.useState<SpartaAppId | null>(
    null
  )

  const activeAccentColor = React.useMemo(() => {
    const activeId = launchingAppId ?? hoveredAppId
    if (activeId) {
      return moduleThemeStyles[activeId]["--primary"]
    }

    const firstAccessible = apps.find(
      (app) => isModuleLaunchable(app.id) && app.hasAccess
    )
    return firstAccessible
      ? moduleThemeStyles[firstAccessible.id]["--primary"]
      : moduleThemeStyles.building["--primary"]
  }, [apps, hoveredAppId, launchingAppId])

  React.useEffect(() => {
    if (!ssoEnabled) {
      return
    }

    let isMounted = true

    async function loadApps() {
      try {
        const nextApps = await getAccessibleApps()

        if (isMounted) {
          const loadedAppsById = new Map(nextApps.map((app) => [app.id, app]))

          setApps(
            getFallbackApps(session).map(
              (app) => loadedAppsById.get(app.id) ?? app
            )
          )
        }
      } catch (error) {
        if (error instanceof Error) {
          toast.error("Modul SPARTA belum bisa dimuat", {
            description: error.message,
          })
        }
      }
    }

    void loadApps()

    return () => {
      isMounted = false
    }
  }, [session, ssoEnabled])

  const handleLaunchModule = async (appId: SpartaAppId) => {
    if (!isModuleLaunchable(appId)) {
      return
    }

    if (!ssoEnabled) {
      window.location.assign(getModuleLoginUrl(appId))
      return
    }

    setLaunchingAppId(appId)

    try {
      const launch = await launchSpartaModule(appId)

      window.location.assign(launch.redirectUrl)
    } catch (error) {
      if (error instanceof Error) {
        toast.error("Modul SPARTA belum bisa dibuka", {
          description: error.message,
        })
      }
      setLaunchingAppId(null)
    }
  }

  return (
    <AppShell
      session={session}
      onLogout={onLogout}
      showHeader={!ssoEnabled}
      fitViewport
      surface="panel"
      backdrop={
        <PortalBackdrop
          accentColor={activeAccentColor}
          caption="BME · PORTAL MODUL SPARTA"
        />
      }
    >
      {/* Desktop: tinggi section dikunci ke viewport (grid-rows minmax(0,1fr)),
          teks kiri diam di tengah, hanya daftar modul kanan yang scroll. */}
      <section className="flex flex-1 flex-col justify-start gap-5 pt-2 pb-4 lg:grid lg:min-h-0 lg:grid-cols-[0.8fr_1.2fr] lg:grid-rows-[minmax(0,1fr)] lg:gap-12 lg:py-0">
        <div className="flex animate-in flex-col gap-1.5 text-left duration-500 fill-mode-both fade-in slide-in-from-bottom-2 motion-reduce:animate-none sm:gap-3 lg:self-center">
          <p className="text-xs font-medium text-panel-foreground/65 sm:text-sm">
            Building, Maintenance &amp; Energy
          </p>
          <h1 className="max-w-md font-heading text-2xl font-medium text-balance sm:text-3xl lg:text-5xl">
            Pilih modul SPARTA anda.
          </h1>
          <p className="max-w-sm text-xs leading-5 text-panel-foreground/70 sm:text-sm sm:leading-6">
            {ssoEnabled
              ? `Buka modul ${launchableModuleNames} sesuai akses yang terhubung dengan akun internal Anda.`
              : "Pilih modul SPARTA untuk menuju halaman login aplikasi terkait."}
          </p>
        </div>

        {/* Padding horizontal + margin negatif memberi ruang bagi bayangan & ring
            fokus kartu agar tidak terpotong oleh area scroll. Mask memudarkan
            tepi atas/bawah sebagai petunjuk bahwa daftar bisa di-scroll. */}
        <div className="scrollbar-none lg:-mx-3 lg:h-full lg:overflow-y-auto lg:overscroll-contain lg:[mask-image:linear-gradient(to_bottom,transparent,black_1.5rem,black_calc(100%_-_1.5rem),transparent)] lg:px-3">
          <div className="flex min-h-full flex-col justify-center lg:py-6">
            <ItemGroup>
              {apps.map((app, index) => {
                const isComingSoon = !isModuleLaunchable(app.id)
                const hasAccess = isComingSoon ? false : app.hasAccess
                const isLaunching = launchingAppId === app.id
                const itemStyle = {
                  ...moduleThemeStyles[app.id],
                  // Durasi animasi masuk di-inline karena kelas duration-* juga
                  // dipakai untuk transisi hover dan akan saling menimpa.
                  animationDuration: "500ms",
                  animationDelay: `${100 + index * 60}ms`,
                }
                const itemAnimation =
                  "animate-in fill-mode-both fade-in slide-in-from-bottom-2 motion-reduce:animate-none"
                const content = (
                  <>
                    <ItemMedia>
                      <img
                        src={SPARTA_APP_LOGOS[app.id]}
                        alt=""
                        className="size-10 object-contain transition-transform duration-200 ease-out group-hover/item:scale-105 sm:size-12 sm:tall:size-14"
                      />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle className="font-semibold sm:tall:text-base">
                        {app.name}
                      </ItemTitle>
                      <ItemDescription className="line-clamp-1 text-xs sm:text-sm">
                        {isLaunching
                          ? "Menyiapkan akses SSO..."
                          : isComingSoon
                            ? "Modul ini sedang dalam pengembangan."
                            : app.description}
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      {isComingSoon ? (
                        <Badge variant="secondary">Segera hadir</Badge>
                      ) : !hasAccess ? (
                        <Badge variant="outline">
                          <Lock data-icon="inline-start" />
                          Tanpa akses
                        </Badge>
                      ) : isLaunching ? (
                        <Loader2 className="size-5 animate-spin text-primary" />
                      ) : (
                        <ArrowUpRight className="size-5 text-primary transition-transform duration-200 ease-out group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5" />
                      )}
                    </ItemActions>
                  </>
                )

                return hasAccess ? (
                  <Item
                    key={app.id}
                    asChild
                    variant="outline"
                    role="listitem"
                    className={cn(
                      itemAnimation,
                      "cursor-pointer border-panel-foreground/10 bg-background/85 text-left transition duration-200 ease-out hover:-translate-y-0.5 hover:border-primary/40 hover:bg-background hover:shadow-md hover:shadow-primary/10 active:translate-y-0 active:shadow-none disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:shadow-none"
                    )}
                    style={itemStyle}
                  >
                    <button
                      type="button"
                      disabled={Boolean(launchingAppId)}
                      onMouseEnter={() => setHoveredAppId(app.id)}
                      onMouseLeave={() =>
                        setHoveredAppId((current) =>
                          current === app.id ? null : current
                        )
                      }
                      onFocus={() => setHoveredAppId(app.id)}
                      onBlur={() =>
                        setHoveredAppId((current) =>
                          current === app.id ? null : current
                        )
                      }
                      onClick={() => {
                        void handleLaunchModule(app.id)
                      }}
                    >
                      {content}
                    </button>
                  </Item>
                ) : (
                  <Item
                    key={app.id}
                    variant="outline"
                    role="listitem"
                    aria-disabled="true"
                    className={cn(
                      itemAnimation,
                      "border-panel-foreground/10 bg-background/60 opacity-55"
                    )}
                    style={itemStyle}
                  >
                    {content}
                  </Item>
                )
              })}
            </ItemGroup>
          </div>
        </div>
      </section>
    </AppShell>
  )
}

export { ModuleLauncherPage }
