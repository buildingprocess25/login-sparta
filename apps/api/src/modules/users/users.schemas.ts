import { SPARTA_LAUNCHABLE_MODULE_IDS, SPARTA_PORTAL_ROLES } from "@sparta/shared"
import { z } from "zod"

export const createUserSchema = z.object({
  email: z
    .string()
    .email()
    .transform((value) => value.toLowerCase()),
  employeeId: z.string().trim().min(1).nullable().default(null),
  fullName: z.string().trim().min(1),
  branchCode: z.string().trim().min(1),
  branchName: z.string().trim().min(1),
  role: z.enum(SPARTA_PORTAL_ROLES).default("USER"),
  modules: z
    .array(
      z.object({
        moduleId: z.enum(SPARTA_LAUNCHABLE_MODULE_IDS),
        role: z.string().trim().min(1).default("USER"),
      })
    )
    .default([]),
})

export const updateUserSchema = z.object({
  email: z
    .string()
    .email()
    .transform((value) => value.toLowerCase())
    .optional(),
  employeeId: z.string().trim().min(1).nullable().optional(),
  fullName: z.string().trim().min(1).optional(),
  branchCode: z.string().trim().min(1).optional(),
  branchName: z.string().trim().min(1).optional(),
  role: z.enum(SPARTA_PORTAL_ROLES).optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "LOCKED"]).optional(),
})

export const accessUpdateSchema = z.object({
  role: z.string().trim().min(1).default("USER"),
})

export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
export type AccessUpdateInput = z.infer<typeof accessUpdateSchema>

// spartaUserId diutamakan (tetap meski email diganti); email jadi cadangan
// untuk modul yang belum menyimpan ID portal. Minimal salah satu wajib.
export const syncDeleteUserSchema = z
  .object({
    spartaUserId: z.string().trim().min(1).optional(),
    email: z
      .string()
      .email()
      .transform((value) => value.toLowerCase())
      .optional(),
    moduleId: z.enum(SPARTA_LAUNCHABLE_MODULE_IDS),
  })
  .refine((value) => Boolean(value.spartaUserId || value.email), {
    message: "spartaUserId atau email wajib diisi.",
    path: ["spartaUserId"],
  })

export const syncUserSchema = z.object({
  email: z
    .string()
    .email()
    .transform((value) => value.toLowerCase()),
  employeeId: z.string().trim().min(1).nullable().default(null),
  fullName: z.string().trim().min(1),
  // Wajib untuk user baru (dicek di UsersService.syncUser). Untuk user yang
  // sudah ada boleh kosong, mis. saat modul hanya melapor ganti role.
  branchCode: z.string().trim().min(1).optional(),
  branchName: z.string().trim().min(1).optional(),
  role: z.string().trim().min(1).default("USER"),
  moduleId: z.enum(SPARTA_LAUNCHABLE_MODULE_IDS),
  // Only used when this sync creates a new user; ignored for existing users.
  initialPassword: z.string().min(8).optional(),
})

export type SyncUserInput = z.infer<typeof syncUserSchema>
export type SyncDeleteUserInput = z.infer<typeof syncDeleteUserSchema>

export const changeEmailSchema = z.object({
  newEmail: z
    .string()
    .email()
    .transform((value) => value.toLowerCase()),
  password: z.string().min(1),
})

export type ChangeEmailInput = z.infer<typeof changeEmailSchema>
