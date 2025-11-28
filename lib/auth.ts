import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import type { UserRole, UserProfile } from "./types"

export async function getUser() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    return null
  }

  return user
}

export async function getUserProfile() {
  const supabase = await createClient()
  const user = await getUser()

  if (!user) {
    return null
  }

  const { data: profile } = await supabase.from("user_profiles").select("*").eq("id", user.id).single()

  return profile as UserProfile | null
}

export async function getUserRoles() {
  const supabase = await createClient()
  const user = await getUser()

  if (!user) {
    return []
  }

  const { data: roles } = await supabase.from("user_roles").select("*").eq("user_id", user.id).eq("is_active", true)

  return (roles as UserRole[]) || []
}

export async function requireAuth() {
  const user = await getUser()
  if (!user) {
    redirect("/auth/login")
  }
  return user
}

export async function requireRole(requiredRole: UserRole["role"]) {
  const user = await requireAuth()
  const roles = await getUserRoles()

  const hasRole = roles.some((role) => role.role === requiredRole)
  if (!hasRole) {
    redirect("/unauthorized")
  }

  return user
}
