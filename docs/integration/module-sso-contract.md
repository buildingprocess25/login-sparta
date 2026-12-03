# Module SSO Contract

Dokumen ini menjelaskan alur integrasi SSO antara SPARTA Login Portal dan setiap modul (Building, Maintenance, Energy, SIAGA, CarbonTrack, Vendor Partnership, Suara Cabang).

## Alur SSO

```text
1. User login di SPARTA Login Portal dan membuka Module Launcher.
2. User klik modul → frontend POST /v1/modules/:moduleId/launch.
3. Backend SPARTA membuat launch token satu kali pakai (TTL 2 menit).
4. Backend mengembalikan redirectUrl berisi callback URL modul + launch token.
5. Frontend redirect browser ke redirectUrl modul.
6. Modul menerima GET /auth/sso/callback?token=<launch-token>.
7. Modul backend memanggil POST <SPARTA_API>/v1/sso/exchange dengan body:
   {
     "moduleId": "building",
     "launchToken": "<launch-token>"
   }
8. SPARTA API memverifikasi token: belum dipakai, belum expired, moduleId cocok.
9. SPARTA API mengembalikan user payload (kontrak v2, lihat di bawah).
10. Modul mencari user lokal: spartaUserId dulu, lalu employeeId (NIK), lalu email.
    Setelah cocok, modul menyimpan spartaUserId agar ganti email di portal tidak memutus akun.
11. Modul membuat session lokal sendiri.
12. Modul redirect ke dashboard.
```

## Kontrak API

### POST /v1/sso/exchange

**Request Body:**

| Field | Type | Required | Keterangan |
| --- | --- | --- | --- |
| `moduleId` | `string` | ✅ | `"building"`, `"maintenance"`, `"energy"`, `"siaga"`, `"carbontrack"`, `"vendor-partnership"`, atau `"suara-cabang"` (pakai tanda hubung) |
| `launchToken` | `string` | ✅ | Token dari query parameter callback URL |

**Success Response (200), kontrak v2:**

```json
{
  "data": {
    "user": {
      "contractVersion": 2,
      "spartaUserId": "clx0abc123",
      "employeeId": "2010123456",
      "email": "andi.halim@sparta.local",
      "fullName": "Andi Halim",
      "branch": "Jakarta Pusat",
      "branchCode": "JKP",
      "access": ["building", "maintenance"],
      "portalRole": "USER"
    }
  }
}
```

| Field | Type | Keterangan |
| --- | --- | --- |
| `contractVersion` | `number` | `2`. Payload tanpa field ini adalah v1. |
| `spartaUserId` | `string` | ID user portal (cuid). Tidak pernah berubah dan tidak dipakai ulang. Kunci utama pencocokan user. |
| `employeeId` | `string \| null` | NIK. `null` hanya untuk akun lama yang NIK-nya belum dilengkapi. |
| `email` | `string` | Huruf kecil. Bisa berubah lewat portal; jangan dijadikan kunci permanen. |
| `fullName` | `string` | Nama lengkap. |
| `branch` | `string` | Nama cabang utama (field v1, tetap dikirim). |
| `branchCode` | `string` | Kode cabang utama. Belum bersih sampai Fase 2; jangan dijadikan kunci dulu. |
| `access` | `string[]` | Modul yang boleh diakses user. |
| `portalRole` | `"USER" \| "SYSTEM_ADMIN" \| "MASTER_ADMIN"` | Role portal. Field tambahan v2 (modul lama boleh mengabaikan). Dipakai modul untuk mengenali admin umum, mis. Suara Cabang. Role di dalam modul tetap dikelola modul. |

Tipe TypeScript bersama: `SpartaSsoUserPayload` di `apps/shared/src/sparta.ts`.

**Kompatibilitas:** field v1 (`email`, `fullName`, `branch`, `access`) tidak berubah. Modul harus tetap menerima payload v1 selama masa transisi.

**Error Responses:**

| Status | Code | Kondisi |
| --- | --- | --- |
| 400 | `INVALID_SSO_TOKEN` | Token tidak ditemukan |
| 400 | `SSO_TOKEN_CONSUMED` | Token sudah dipakai |
| 400 | `SSO_TOKEN_EXPIRED` | Token sudah kedaluwarsa |
| 403 | `SSO_MODULE_MISMATCH` | Token tidak sesuai moduleId |

### POST /v1/admin/users/sync (modul ke portal, API key internal)

Membuat user portal baru atau memberi akses modul ke user yang sudah ada. Respons berisi `data.spartaUserId` (sama dengan `data.id`); modul menyimpannya saat admin menambah user.

Email user hanya bisa diganti lewat portal. Untuk user yang sudah punya `spartaUserId`, form admin modul membuat email read-only, dan sync dari modul tidak mengubah email di portal.

`branchCode` dan `branchName` wajib untuk user baru (tanpa keduanya: `400 BRANCH_REQUIRED`) dan hanya dipakai saat membuat user baru. Untuk user yang sudah ada, cabang kiriman boleh dikosongkan dan diabaikan: tidak mengubah profil (nama, cabang) maupun `validBranchNames` (keputusan user 2026-11-23; `validBranchNames` adalah daftar password akun `BRANCH_DEFAULT`). Yang tetap diproses untuk user yang sudah ada: role/akses modul diperbarui bila berbeda, dan user `INACTIVE` diaktifkan lagi (`LOCKED` tidak disentuh).

### POST /v1/admin/users/sync-delete (modul ke portal, API key internal)

```json
{ "spartaUserId": "clx0abc123", "email": "andi.halim@sparta.local", "moduleId": "energy" }
```

Minimal salah satu dari `spartaUserId` atau `email` wajib ada. `spartaUserId` diutamakan; email hanya cadangan untuk modul yang belum menyimpan ID portal.

### GET /v1/master/branches dan /v1/master/areas (API key internal)

Data master cabang dan area untuk sync malam. Parameter opsional `updatedSince` (ISO date) hanya mengembalikan baris yang berubah setelah waktu itu.

```json
{
  "data": [
    { "code": "BDG", "name": "Bandung", "address": null, "areaCode": "JABAR", "isActive": true, "aliases": ["BANDUNG", "CABANG BANDUNG"], "updatedAt": "2026-11-18T00:00:00.000Z" }
  ],
  "meta": { "syncedAt": "2026-11-19T01:00:00.000Z", "count": 1 }
}
```

Simpan `meta.syncedAt` dan pakai sebagai `updatedSince` di sync berikutnya. Waktu ini diambil sebelum query, jadi perubahan yang terjadi saat query berjalan tidak terlewat.

### Aturan akses berbasis cabang (berlaku untuk semua modul)

Keputusan user 2026-11-20: master data dipakai semua project, jadi arti "cabang" harus sama di semua modul.

- **Bawaan:** unit akses = cabang Alfamart (`branchCode` dari `/v1/master/branches`). User sebuah cabang boleh mengakses semua toko dengan `branchCode` yang sama.
- Cabang yang digabung (mis. BALARAJA/TZ01 ke CIKOKOL/KZ01) dikirim `isActive: false`, dan nama/kodenya menjadi alias cabang induk. User dan toko yang memakai nama lama otomatis masuk ke cabang induk, dan secara bawaan aksesnya ikut melebar ke seluruh cabang induk.
- **Catatan, pengecualian yang diizinkan:** kalau sebuah modul benar-benar butuh akses lebih sempit dari satu cabang (mis. auditor hanya boleh melihat wilayah BALARAJA di dalam KZ01), modul BOLEH membatasinya, misalnya lewat `subArea` toko. Syaratnya: (1) `branchCode` tetap dipakai sebagai kunci cabang yang sama dengan portal, karena pembatasan hanya menyaring di dalam cabang dan tidak mengganti arti cabang; (2) aturan pembatasannya ditulis di dokumentasi modul dan dikabarkan ke portal, supaya perilaku antar modul tetap bisa dilacak; (3) `subArea` belum lengkap untuk semua toko (toko asal Energy/Building banyak yang kosong), jadi kalau dipakai untuk membatasi, minta portal melengkapinya dulu.

### GET /v1/master/stores (API key internal, Fase 3)

Master toko untuk sync malam, dengan `updatedSince` dan `meta.syncedAt` yang sama seperti cabang. Parameter **`moduleId` wajib** (`building`, `maintenance`, `energy`, `siaga`, `carbontrack`, `vendor-partnership`, `suara-cabang`, `engineering`), contoh: `GET /v1/master/stores?moduleId=carbontrack&updatedSince=...`. Tanpa `moduleId` balasannya 400.

Portal menyaring toko per brand: admin mengatur di Data Master brand mana yang dibuka untuk modul mana (awal: ALFAMART untuk semua modul, termasuk Vendor Partnership sejak migrasi `20261130100100`; LAWSON hanya Maintenance). Sync penuh (tanpa `updatedSince`) hanya berisi toko yang dibuka untuk modul pemanggil. Sync bertahap juga mengirim toko yang baru ditutup aksesnya dengan `isActive: false`, jadi `isActive: false` bisa berarti toko tutup atau tidak lagi dibuka untuk modul ini. Keduanya ditangani sama: jangan tampilkan sebagai toko aktif, dan jangan hapus riwayatnya. `branchCode` menunjuk ke `code` di `/v1/master/branches`. `subArea` adalah pembagian toko di dalam cabang (mis. BEKASI di cabang CILEUNGSI), berbeda dari `areaCode` cabang. Toko yang tutup dikirim dengan `isActive: false`, tidak pernah dihapus.

```json
{
  "data": [
    { "code": "T968", "name": "RUKO BATAVIA", "branchCode": "KZ01", "subArea": "BALARAJA", "brand": "ALFAMART", "ownershipType": "REGULAR", "latitude": -6.2, "longitude": 106.5, "isActive": true, "updatedAt": "2026-11-20T03:00:00.000Z" }
  ],
  "meta": { "syncedAt": "2026-11-20T03:00:00.000Z", "count": 1 }
}
```

- `branchCode` adalah kode cabang resmi Alfamart (keputusan user 2026-11-20), mis. `KZ01` untuk CIKOKOL. Catatan transisi: master Cabang portal belum dikonversi, jadi sebelum konversi selesai nilainya masih kode portal lama (mis. `CIKOKOL`). Konversi dilakukan sebelum endpoint ini dideploy ke produksi; modul cukup mencocokkan lewat `/v1/master/branches`, jangan memetakan kode sendiri.
- `ownershipType` hanya berisi `REGULAR`, `FRANCHISE`, `UNKNOWN`, atau `null` (belum diisi). Data awal dari Maintenance: REGULAR 16.246, FRANCHISE 6.055, UNKNOWN 229. Modul sebaiknya memperlakukan `UNKNOWN` dan `null` sebagai tidak diketahui, bukan Reguler.

`aliases` (hanya di `/branches`) berisi nama atau kode lama yang dipetakan admin ke cabang ini, sudah dinormalisasi: spasi dirapikan, huruf besar. Modul yang menyimpan nama cabang memetakan nama ke kode dengan urutan: cocokkan `code`, lalu `name` (huruf besar), lalu `aliases`. Menambah atau menghapus alias mengubah `updatedAt` cabang, jadi sync `updatedSince` ikut menerima daftar alias terbaru. Nama yang tetap tidak cocok dilaporkan ke admin portal untuk dibuatkan alias, jangan dibuat cabang baru di modul.

## Provisioning (Fase 2B, portal ke modul)

Saat admin portal memberi/mencabut akses, mengganti identitas, atau menonaktifkan user, portal mengirim event ke endpoint provisioning modul. Modul tidak perlu menunggu user login dulu untuk tahu perubahan itu.

### Yang disiapkan modul

1. Endpoint `POST` (mis. `/api/sparta/provisioning`). Admin portal mengisi URL-nya ke `AppModule.provisioningUrl`. Selama kosong, event untuk modul itu dicatat `SKIPPED` dan tidak dikirim.
2. Secret HMAC minimal 32 karakter, sama di kedua sisi. Di portal: `SPARTA_PROVISIONING_SECRET_<MODUL>` (BUILDING, MAINTENANCE, ENERGY, SIAGA, CARBONTRACK, VENDOR_PARTNERSHIP). Nama env memakai nama enum dengan garis bawah, jadi modul `vendor-partnership` memakai `SPARTA_PROVISIONING_SECRET_VENDOR_PARTNERSHIP`.
3. Role yang dipakai modul terdaftar di katalog `ModuleRole`. Admin hanya bisa memberi role dari katalog itu (katalog kosong = semua role diterima).

### Request

Header:

| Header | Isi |
|---|---|
| `x-sparta-event-id` | ID event, sama dengan `eventId` di body |
| `x-sparta-timestamp` | Unix detik saat dikirim |
| `x-sparta-signature` | `sha256=` + hex HMAC-SHA256(secret, `` `${timestamp}.${rawBody}` ``) |

Body (`SpartaProvisioningEvent` di `@sparta/shared`):

```json
{
  "eventId": "6f1c2b0e-...",
  "type": "access.granted",
  "occurredAt": "2026-11-19T10:00:00.000Z",
  "moduleId": "energy",
  "user": {
    "spartaUserId": "cm3abc...",
    "employeeId": "EMP100",
    "email": "rina@sparta.local",
    "fullName": "Rina Lestari",
    "branch": "Bandung",
    "branchCode": "BDG",
    "status": "ACTIVE"
  },
  "access": { "isActive": true, "role": "AUDITOR" }
}
```

| `type` | Yang dilakukan modul |
|---|---|
| `access.granted` | Buat akun lokal atau aktifkan lagi, set role dari `access.role` |
| `access.revoked` | Nonaktifkan akun lokal (jangan hapus, data riwayat tetap) |
| `user.updated` | Perbarui email, nama, NIK, cabang. `access` berisi akses saat ini |
| `user.deactivated` | Nonaktifkan akun dan putus semua sesi aktif |

### Aturan untuk modul

- **Verifikasi tanda tangan** dari raw body (sebelum di-parse ulang) dengan perbandingan waktu-konstan. Tolak bila `x-sparta-timestamp` selisih lebih dari 5 menit.
- **Idempotent**: event yang sama bisa datang lebih dari sekali. Simpan `eventId` yang sudah diproses, atau pastikan efeknya aman diulang.
- **Cari user** dengan urutan yang sama seperti SSO: `spartaUserId`, lalu `employeeId`, lalu `email`. Simpan `spartaUserId` saat pertama ketemu.
- **Abaikan event lama**: bila `occurredAt` lebih tua dari perubahan terakhir yang sudah diterapkan untuk user itu, balas 2xx tanpa mengubah apa pun.
- **Balasan**: 2xx = diterima. 5xx, 408, 429, atau timeout (10 dtk) = portal mencoba ulang bertahap (30 dtk, 1 mnt, 2 mnt, ... maks 1 jam, 8 percobaan). 4xx lain = event langsung `FAILED` dan admin bisa mengirim ulang setelah masalahnya dibereskan.
- Perubahan yang berasal dari modul sendiri (`/sync`, `/sync-delete`) tidak dikirim balik ke modul itu.
- **User belum ada di modul**: modul yang tidak membuat akun dari SSO membalas `200` dengan `{ "result": "ignored", "reason": "unknown_user" }`. Jangan balas 4xx, supaya event tidak menumpuk sebagai `FAILED`.
- **Email bentrok** (`user.updated` membawa email yang sudah dipakai akun lain di modul): balas `409` dengan pesan singkat. Event menjadi `FAILED` dan tampil di admin portal; setelah bentrok dibereskan, admin mengirim ulang.
- **Nonaktif berarti sesi ikut mati**: setelah `access.revoked` atau `user.deactivated`, request berikutnya dari user itu harus ditolak. Modul dengan sesi berbentuk cookie bertanda tangan (tanpa session store) wajib mengecek status akun lokal di setiap request atau saat cookie divalidasi.
- **Modul yang belum menyimpan NIK** melewati langkah `employeeId`: cari dengan `spartaUserId`, lalu `email`.
- Isi body balasan 2xx boleh kosong; portal hanya membaca status HTTP.
- **Role dari portal hanya awal**: `access.role` dipakai saat modul membuat akun atau mengaktifkan lagi akun lewat `access.granted`. `user.updated` tidak boleh menimpa role lokal. Kalau admin modul mengubah role, modul melapor ke portal lewat `/sync`, jadi admin portal dan admin modul tidak saling menimpa.
- **Buat akun atau tidak** saat `access.granted` untuk user yang belum ada adalah pilihan modul: buat dengan `access.role` dan `user.branch`, atau balas `ignored` seperti di atas.
- **Idempotensi cukup satu kolom**: simpan `occurredAt` terakhir yang diterapkan per user (mis. `last_provisioned_at`). Event dengan `occurredAt` lebih tua atau sama diabaikan dengan balasan 2xx; karena efek tiap event aman diulang, tabel `eventId` terpisah tidak wajib.

### Role CarbonTrack

Keputusan user 2026-11-23: CarbonTrack ikut pola Energy. `access.granted` untuk user yang belum ada membuat akun dengan role dari `access.role`; untuk user yang sudah ada, akun diaktifkan lagi dan role itu diterapkan. `user.updated` tidak menyentuh role. Role yang diganti admin CarbonTrack dilaporkan lewat `/sync`.

| Urutan | Kode | Label | Admin modul |
|---|---|---|---|
| 1 | `ADMIN` | Admin Biasa | |
| 2 | `MANAGER` | Manager | |
| 3 | `MANAGER_CABANG` | Manager Cabang | |
| 4 | `SUPER_ADMIN` | Admin Super | ya |

UI portal memakai role urutan 1 sebagai pilihan bawaan, jadi bawaan CarbonTrack adalah Admin Biasa. Admin Super sengaja di urutan terakhir.

Transisi: `USER` lama dinonaktifkan di katalog, dan akses portal ber-role `USER` diubah menjadi `ADMIN` oleh migrasi `20261123100000`. CarbonTrack membaca `USER` sebagai `ADMIN` selama transisi, karena CarbonTrack versi lama masih mengirim `USER` lewat `/sync`.

Sisa pekerjaan: `/sync` belum memvalidasi role terhadap katalog. Validasi baru ditambahkan setelah CarbonTrack versi baru dideploy, supaya tambah pengguna dari CarbonTrack lama tidak terputus.

### Role Building

SPARTA Building menerima provisioning pada endpoint `POST /api/sparta/provisioning` (`https://api-building.sparta-alfamart.web.id/api/sparta/provisioning`).

- **`access.granted`**: jika user belum ada di `user_cabang`, buat akun baru dengan role dari `access.role` (`USER` dipetakan ke `BRANCH BUILDING SUPPORT`). Jika sudah ada, aktifkan kembali akun (`is_active = true`) dan perbarui identitasnya tanpa menimpa role spesifik pada akun multi-cabang/multi-role.
- **`user.updated`**: hanya memperbarui identitas (`sparta_user_id`, `employee_id`, `email_sat`, `nama_lengkap`); `jabatan` dan `cabang` lokal tidak disentuh.
- **`access.revoked` / `user.deactivated`**: menonaktifkan akun (`is_active = false`, tanpa menghapus baris agar histori proyek tetap utuh) dan langsung mencabut semua sesi aktif (`auth_session`).
- **Role admin modul (`isModuleAdmin = true`)**: `STORE & BRANCH CONTROLLING SPECIALIST` dan `BUILDING & MAINTENANCE SUPER HUMAN` (urutan ke-23 dan ke-24 agar tidak terpilih otomatis sebagai default).
- **Aturan coverage cabang lokal (`user_branch_coverage`)**: sesuai pengecualian pada bagian *Aturan akses berbasis cabang* di atas, Building tetap memakai `branchCode` resmi Alfamart dari `/v1/master/branches` sebagai kunci cabang induk, namun mempertahankan pembatasan cakupan wilayah kerja operasional di dalam cabang induk yang digabung (misalnya Cikokol `KZ01` dan Cileungsi 2 `JZ01`) melalui tabel lokal `user_branch_coverage` (`covered_branch_code` / `covered_cabang`). Lihat detailnya di `sparta-be/docs/sparta-login-integration.md`.

### Role Vendor Partnership

SPARTA Vendor Partnership (`moduleId` `vendor-partnership`, enum `VENDOR_PARTNERSHIP`) mengelola jadwal cleaning signage toko, PJU, SPK, dan pelaksanaan pekerjaan vendor rekanan. Callback SSO produksi `https://vp.sparta-alfamart.web.id/auth/sso/callback`. Untuk uji lokal isi `SPARTA_VENDOR_PARTNERSHIP_CALLBACK_URL` (mis. `http://localhost:3000/auth/sso/callback`); env ini opsional, dan saat kosong launch memakai `AppModule.callbackUrl` dari database. Katalog role diisi migrasi `20261130100200`:

| Urutan | Kode | Label | Admin modul |
|---|---|---|---|
| 1 | `BMC` | BMC | |
| 2 | `BNM_MANAGER` | BnM Manager | |
| 3 | `VENDOR` | Admin Vendor | |
| 4 | `PIC` | PIC Lapangan | |
| 5 | `ADMIN_HO` | Admin HO | ya |

UI portal memakai role urutan 1 sebagai pilihan bawaan, jadi bawaan Vendor Partnership adalah BMC. Admin HO sengaja di urutan terakhir.

- `access.granted` untuk role `BMC`, `BNM_MANAGER`, dan `ADMIN_HO`: VP membuat akun (atau mengaktifkan lagi) bila cabang user dikenal VP.
- `VENDOR` dan `PIC` tidak dibuat dari portal karena akun keduanya butuh kode rekanan. VP membalas `200` dengan `{ "result": "ignored" }` untuk event itu.
- PIC baru dibuat di VP, lalu VP melaporkannya ke portal lewat `/v1/admin/users/sync` (`moduleId: "vendor-partnership"`, `role: "PIC"`, email wajib). Password awal mengikuti bawaan portal: nama cabang (`BRANCH_DEFAULT`), kecuali VP mengirim `initialPassword` atau portal mengisi `SPARTA_SYNC_DEFAULT_PASSWORD`.

### Role SIAGA

SPARTA SIAGA menerima provisioning pada `POST https://siaga.sparta-alfamart.web.id/internal/sparta/provision` (path berbeda dari modul lain). Callback SSO `https://siaga.sparta-alfamart.web.id/auth/sso/callback`. Katalog role diisi migrasi `20261202100000`:

| Urutan | Kode | Label | Admin modul |
|---|---|---|---|
| 1 | `BMS` | BMS | |
| 2 | `BMC` | BMC | |
| 3 | `BES` | BES | |
| 4 | `BEC` | BEC | |
| 5 | `BBS` | BBS | |
| 6 | `BBC` | BBC | |
| 7 | `BM` | BnM Manager | |
| 8 | `ADMIN` | Admin HO | ya |

UI portal memakai role urutan 1 sebagai pilihan bawaan, jadi bawaan SIAGA adalah BMS. `ADMIN` berarti Admin HO, bukan System Administrator SIAGA. SIAGA menurunkan cakupan dari role: `ADMIN` = HO, role lain = cabang.

- **Manajemen user terpusat di portal.** SIAGA tidak lagi menambah, mengubah, atau menghapus user operasional sendiri, jadi SIAGA tidak memanggil `/v1/admin/users/sync`. Hak akses per role dan akses khusus user tetap dikelola di SIAGA.
- **`access.granted`**: membuat akun (langsung aktif, tanpa password lokal) atau mengaktifkan lagi akun lama, lalu menerapkan role dari `access.role`. Ganti role di portal ikut diterapkan dan memutus sesi lama.
- **`user.updated`**: memperbarui email, nama, NIK (`employeeId: null` tidak menghapus NIK yang ada) dan **cabang**; role tidak diubah. Berbeda dari Building dan Energy, SIAGA ikut memindahkan cabang user. Sebelum konversi kode cabang di SIAGA, cabang portal dipetakan ke nama cabang SIAGA lewat `code` → `name` → `aliases` di `/v1/master/branches`. Cabang yang merujuk ke cabang induk yang sama (mis. BALARAJA dan CIKOKOL) tidak dianggap pindah. Cabang tanpa satu padanan di SIAGA dibalas `422 LEGACY_BRANCH_MAPPING_REQUIRED`: buat alias di portal, lalu kirim ulang.
- **`access.revoked` / `user.deactivated`**: akun dinonaktifkan tanpa dihapus (histori laporan tetap) dan semua sesi diputus.
- **Transisi role `USER`**: akses SIAGA yang dibuat sebelum katalog ini masih ber-role `USER`. SIAGA menerima `USER` untuk akun yang sudah ada dan mempertahankan role lokalnya, sehingga role lama bisa dirapikan bertahap lewat Manajemen User. Akun baru ber-role `USER` ditolak `422 UNKNOWN_BUSINESS_ROLE`.
- Akun System Administrator darurat lokal SIAGA tidak disentuh provisioning (`ignored`).
- Balasan `503` (mis. `PROVISIONING_SCHEMA_NOT_READY`) dicoba ulang portal; `401`, `409`, `422` menjadi `FAILED`.

### Suara Cabang (modul terbuka)

SPARTA Suara Cabang (`moduleId` `suara-cabang`, enum `SUARA_CABANG`, repo `sparta-suara`) adalah form masukan, kritik, dan ide dari cabang ke SM/GM beserta pemantauan tindak lanjutnya. Callback SSO produksi `https://suara.sparta-alfamart.web.id/api/auth/sso/callback`. Untuk uji lokal isi `SPARTA_SUARA_CABANG_CALLBACK_URL` (mis. `http://localhost:3010/api/auth/sso/callback`); env ini opsional, dan saat kosong launch memakai `AppModule.callbackUrl` dari database.

- **Terbuka untuk semua user portal yang aktif.** Tidak butuh baris `UserModuleAccess` dan tidak punya katalog `ModuleRole`. Daftar modul terbuka ada di `SPARTA_OPEN_MODULE_IDS` (`apps/shared/src/sparta.ts`); launch dan `access[]` pada `/v1/sso/exchange` otomatis menyertakannya.
- **Tidak ada provisioning.** Portal tidak mengirim event `access.granted` dan sejenisnya, jadi modul tidak perlu secret HMAC atau endpoint provisioning. Modul membuat akun lokal dari SSO saat user pertama masuk.
- Peran di dalam modul (mis. SM/GM) ditentukan modul sendiri. SM/GM dikenali lewat kecocokan email akun SPARTA dengan email manajer departemen (mis. `@sat.co.id`); jangan menormalisasi atau mengubah email itu.


Contoh verifikasi (Node):

```ts
import { createHmac, timingSafeEqual } from "node:crypto"

function isValidSpartaEvent(rawBody: string, headers: Record<string, string>, secret: string) {
  const timestamp = Number(headers["x-sparta-timestamp"])
  if (!Number.isFinite(timestamp) || Math.abs(Date.now() / 1000 - timestamp) > 300) return false
  const expected = Buffer.from(
    "sha256=" + createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex")
  )
  const actual = Buffer.from(headers["x-sparta-signature"] ?? "")
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}
```

### Endpoint admin portal terkait

- `GET /v1/admin/users/module-roles`: katalog role per modul.
- `GET /v1/admin/users/:userId/provisioning-events`: 50 event terakhir user (status, percobaan, error terakhir).
- `POST /v1/admin/users/provisioning-events/:eventId/retry`: kirim ulang event `FAILED`.

Worker pengirim berjalan di proses API bila `SPARTA_PROVISIONING_WORKER_ENABLED=true`. Saat mati, event tetap tercatat `PENDING` dan dikirim setelah worker dinyalakan.

## Catatan Penting

- Launch token **sekali pakai** dan **TTL 2 menit**.
- Modul **tidak boleh** menyimpan launch token setelah exchange.
- Modul **wajib** memvalidasi exchange response sebelum membuat session.
- Authorization di dalam modul (role, permission) tetap dikelola oleh modul masing-masing.
- SPARTA Login Portal hanya menjamin identitas user dan daftar modul yang diakses.