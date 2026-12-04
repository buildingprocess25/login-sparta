#!/bin/sh
# Dijalankan otomatis oleh entrypoint image nginx saat container start.
# Menulis env-config.js dari env container supaya flag bisa diubah lewat
# Environment di Dokploy cukup dengan redeploy/restart, tanpa build ulang.
# HANYA variabel di RUNTIME_ENV_KEYS yang dikirim ke browser.
set -eu

RUNTIME_ENV_KEYS="VITE_SPARTA_SUARA_KITA_ENABLED"
OUTPUT_FILE="${SPARTA_ENV_CONFIG_FILE:-/usr/share/nginx/html/env-config.js}"

{
  printf 'window.__SPARTA_RUNTIME_CONFIG__ = {\n'
  for key in $RUNTIME_ENV_KEYS; do
    eval "value=\${$key:-}"
    escaped=$(printf '%s' "$value" | sed 's/\\/\\\\/g; s/"/\\"/g')
    printf '  "%s": "%s",\n' "$key" "$escaped"
  done
  printf '}\n'
} > "$OUTPUT_FILE"

echo "sparta: env-config.js ditulis ke $OUTPUT_FILE"
