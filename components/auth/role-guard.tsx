import type React from "react"
import { getUserRoles } from "@/lib/auth"
import { redirect } from "next/navigation"
import type { UserRole } from "@/lib/types"

interface RoleGuardProps {
  allowedRoles: UserRole["role"][]
  children: React.ReactNode
}

export async function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const roles = await getUserRoles()

  const hasAccess = roles.some((role) => allowedRoles.includes(role.role))

  if (!hasAccess) {
    redirect("/unauthorized")
  }

  return <>{children}</>
}
