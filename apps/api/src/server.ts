// Titik masuk API portal SPARTA: muat env, jalankan server Express, dan worker provisioning bila diaktifkan.
import { createApp } from "./app"
import { loadEnv } from "./config/env"
import { createStoreSheetSyncService } from "./modules/master/master-admin.routes"
import { StoreSheetSyncScheduler } from "./modules/master/store-sync.service"
import { PrismaProvisioningRepository } from "./modules/provisioning/provisioning.repository"
import { ProvisioningWorker } from "./modules/provisioning/provisioning.worker"

const env = loadEnv()
const storeSheetSync = createStoreSheetSyncService(env)
const app = createApp(env, { storeSheetSync })

app.listen(env.PORT, () => {
  console.log(`SPARTA API listening on port ${env.PORT}`)
})

if (env.SPARTA_PROVISIONING_WORKER_ENABLED === "true") {
  const worker = new ProvisioningWorker(new PrismaProvisioningRepository(), {
    secrets: {
      building: env.SPARTA_PROVISIONING_SECRET_BUILDING,
      maintenance: env.SPARTA_PROVISIONING_SECRET_MAINTENANCE,
      energy: env.SPARTA_PROVISIONING_SECRET_ENERGY,
      siaga: env.SPARTA_PROVISIONING_SECRET_SIAGA,
      carbontrack: env.SPARTA_PROVISIONING_SECRET_CARBONTRACK,
      "vendor-partnership": env.SPARTA_PROVISIONING_SECRET_VENDOR_PARTNERSHIP,
      "suara-cabang": env.SPARTA_PROVISIONING_SECRET_SUARA_CABANG,
    },
  })
  worker.start()
  console.log("SPARTA provisioning worker aktif")
}

if (env.SPARTA_STORE_SHEET_SYNC_ENABLED === "true") {
  if (storeSheetSync.configured) {
    new StoreSheetSyncScheduler(storeSheetSync).start()
    console.log("SPARTA sync toko malam (01.00 WIB) aktif")
  } else {
    console.warn(
      "SPARTA_STORE_SHEET_SYNC_ENABLED=true, tetapi Sheet toko belum diatur; sync malam tidak jalan"
    )
  }
}
