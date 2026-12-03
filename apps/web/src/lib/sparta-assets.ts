import buildingLogo from "@/assets/building.png"
import energyLogo from "@/assets/energy.png"
import maintenanceLogo from "@/assets/maintenance.png"
import siagaLogo from "@/assets/siaga.png"
import carbontrackLogo from "@/assets/carbontrack.png"
import vendorPartnershipLogo from "@/assets/vendor-partnership.png"
import suaraCabangLogo from "@/assets/suara-cabang.png"
import engineeringLogo from "@/assets/engineering.png"
import type { SpartaAppId } from "@/lib/sparta-auth"

export const SPARTA_APP_LOGOS = {
  building: buildingLogo,
  maintenance: maintenanceLogo,
  energy: energyLogo,
  siaga: siagaLogo,
  carbontrack: carbontrackLogo,
  "vendor-partnership": vendorPartnershipLogo,
  "suara-cabang": suaraCabangLogo,
  engineering: engineeringLogo,
} satisfies Record<SpartaAppId, string>
