import type React from "react"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { requireAuth, getUserProfile, getUserRoles } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAuth()
  const profile = await getUserProfile()
  const roles = await getUserRoles()
  const primaryRole = roles[0]?.role

  let storeName: string | undefined
  if (roles[0]?.store_id) {
    const supabase = await createClient()
    const { data: store } = await supabase.from("stores").select("name").eq("id", roles[0].store_id).single()
    storeName = store?.name
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar userRole={primaryRole} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header user={profile || undefined} storeName={storeName} />
        <main className="flex-1 overflow-y-auto bg-muted/30 p-6">{children}</main>
      </div>
    </div>
  )
}
