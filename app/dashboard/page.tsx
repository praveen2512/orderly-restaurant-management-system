import { requireAuth, getUserRoles } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, ShoppingCart, Users, TrendingUp, Package, AlertTriangle } from "lucide-react"

export default async function DashboardPage() {
  await requireAuth()
  const roles = await getUserRoles()
  const storeId = roles[0]?.store_id

  const supabase = await createClient()

  // Fetch today's stats
  const today = new Date().toISOString().split("T")[0]

  const { data: todaySales } = await supabase
    .from("daily_sales_summary")
    .select("*")
    .eq("store_id", storeId)
    .eq("date", today)
    .single()

  const { data: pendingOrders, count: pendingCount } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .eq("store_id", storeId)
    .in("status", ["pending", "confirmed", "preparing"])

  const { data: lowStockItems, count: lowStockCount } = await supabase
    .from("inventory")
    .select("*, products(name)", { count: "exact" })
    .eq("store_id", storeId)
    .lt("current_stock", supabase.rpc("min_stock_threshold"))
    .limit(5)

  const stats = [
    {
      title: "Today's Revenue",
      value: `₹${(todaySales?.total_revenue || 0).toLocaleString("en-IN")}`,
      icon: DollarSign,
      change: "+12.5%",
      color: "text-green-600",
    },
    {
      title: "Orders Today",
      value: todaySales?.total_orders?.toString() || "0",
      icon: ShoppingCart,
      change: "+8.2%",
      color: "text-blue-600",
    },
    {
      title: "Pending Orders",
      value: pendingCount?.toString() || "0",
      icon: Users,
      change: "",
      color: "text-orange-600",
    },
    {
      title: "Avg Order Value",
      value: `₹${(todaySales?.avg_order_value || 0).toLocaleString("en-IN")}`,
      icon: TrendingUp,
      change: "+5.1%",
      color: "text-purple-600",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's what's happening today.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                {stat.change && <p className="text-xs text-muted-foreground">{stat.change} from yesterday</p>}
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Low Stock Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            {lowStockCount === 0 ? (
              <p className="text-sm text-muted-foreground">All items are well stocked</p>
            ) : (
              <div className="space-y-2">
                {lowStockItems?.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <p className="font-medium">{item.products?.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Stock: {item.current_stock} {item.unit}
                      </p>
                    </div>
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Order Types Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Dine In</span>
                <span className="font-semibold">{todaySales?.dine_in_orders || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Takeaway</span>
                <span className="font-semibold">{todaySales?.takeaway_orders || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Delivery</span>
                <span className="font-semibold">{todaySales?.delivery_orders || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
