FROM node:22-alpine

# Set pnpm environment
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

WORKDIR /app

# 1) Manifest dulu, source belakangan. Layer node_modules (terbesar, ±150 MB) hanya
#    dibangun ulang bila lockfile atau package.json berubah. Perubahan kode biasa
#    cukup mengganti layer source yang kecil, sehingga server tidak perlu menarik
#    ulang node_modules dari GHCR setiap deploy (insiden 30 Nov 2026: tarikan
#    layer node_modules macet dan API portal mati).
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY apps/shared/package.json apps/shared/package.json
COPY apps/web/package.json apps/web/package.json

# Hanya dependensi API dan paket workspace yang dipakainya (@sparta/shared);
# dependensi web (Vite, React, dst.) tidak ikut, sehingga image lebih kecil.
# Dev dependencies tetap dipasang karena server dijalankan dengan tsx dan
# migrasi memakai Prisma CLI.
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile --filter "@sparta/api..."

# 2) Source (hanya API dan shared).
COPY apps/shared apps/shared
COPY apps/api apps/api

# Generate Prisma Client
RUN DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummy" pnpm --filter @sparta/api prisma:generate

WORKDIR /app/apps/api

EXPOSE 10000

# Start the API server
CMD ["pnpm", "start"]
