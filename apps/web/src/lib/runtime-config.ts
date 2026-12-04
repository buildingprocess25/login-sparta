declare global {
  interface Window {
    __SPARTA_RUNTIME_CONFIG__?: Record<string, string | undefined>
  }
}

/**
 * Nilai env yang bisa diganti tanpa build ulang. Di container, /env-config.js
 * ditulis ulang saat start dari env container (mis. Environment di Dokploy).
 * Jika kosong, pakai nilai saat build (import.meta.env, mis. dari .env lokal).
 */
export function getRuntimeEnv(name: string, buildValue: string | undefined) {
  const runtimeValue = window.__SPARTA_RUNTIME_CONFIG__?.[name]

  return runtimeValue?.trim() ? runtimeValue.trim() : buildValue
}
