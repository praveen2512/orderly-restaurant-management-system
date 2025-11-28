"use client"

import { createBrowserClient } from "@/lib/supabase/client"
import { useRealtimeOrders } from "@/lib/hooks/use-realtime-orders"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Clock, ChefHat, CheckCircle2, Users, Utensils } from "lucide-react"
import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"

export default function KitchenDisplayPage() {
  const [storeId, setStoreId] = useState<string>("")
  const [currentTime, setCurrentTime] = useState(new Date())
  const supabase = createBrowserClient()

  useEffect(() => {
    // Get store ID from user session or URL
    const getStore = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (user) {
        // Fetch user's store - for demo, using first store
        const { data } = await supabase.from("stores").select("id").limit(1).single()
        if (data) setStoreId(data.id)
      }
    }
    getStore()

    // Update clock every second
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [supabase])

  const { orders, loading } = useRealtimeOrders(storeId)

  const pendingOrders = orders.filter((o) => o.status === "pending")
  const preparingOrders = orders.filter((o) => o.status === "preparing")
  const readyOrders = orders.filter((o) => o.status === "ready")

  const updateOrderStatus = async (orderId: string, status: string) => {
    const { error } = await supabase
      .from("orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", orderId)

    if (error) {
      console.error("[v0] Error updating order:", error)
    }
  }

  const getTimeElapsed = (createdAt: string) => {
    const minutes = Math.floor((new Date().getTime() - new Date(createdAt).getTime()) / 60000)
    return minutes
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-background to-muted">
        <div className="flex items-center gap-3">
          <ChefHat className="h-8 w-8 animate-pulse text-primary" />
          <p className="text-xl text-muted-foreground">Loading kitchen display...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-red-600">
                <ChefHat className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Kitchen Display System</h1>
                <p className="text-sm text-muted-foreground">Real-time order management</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <div className="text-3xl font-bold tabular-nums">
                  {currentTime.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                </div>
                <div className="text-sm text-muted-foreground">
                  {currentTime.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex items-center gap-2 rounded-lg bg-orange-100 px-4 py-2 dark:bg-orange-950">
                  <Clock className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                  <div>
                    <div className="text-xs font-medium text-orange-900 dark:text-orange-100">Pending</div>
                    <div className="text-lg font-bold text-orange-600 dark:text-orange-400">{pendingOrders.length}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-blue-100 px-4 py-2 dark:bg-blue-950">
                  <Utensils className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  <div>
                    <div className="text-xs font-medium text-blue-900 dark:text-blue-100">Preparing</div>
                    <div className="text-lg font-bold text-blue-600 dark:text-blue-400">{preparingOrders.length}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-green-100 px-4 py-2 dark:bg-green-950">
                  <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                  <div>
                    <div className="text-xs font-medium text-green-900 dark:text-green-100">Ready</div>
                    <div className="text-lg font-bold text-green-600 dark:text-green-400">{readyOrders.length}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto p-6">
        <div className="grid grid-cols-3 gap-6">
          {/* Pending Orders */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-1 rounded-full bg-orange-500" />
              <h2 className="text-lg font-semibold">New Orders</h2>
              <Badge variant="secondary" className="ml-auto">
                {pendingOrders.length}
              </Badge>
            </div>
            <ScrollArea className="h-[calc(100vh-240px)]">
              <div className="space-y-3 pr-4">
                {pendingOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    status="pending"
                    timeElapsed={getTimeElapsed(order.created_at)}
                    onStatusChange={(status) => updateOrderStatus(order.id, status)}
                  />
                ))}
                {pendingOrders.length === 0 && (
                  <div className="flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed">
                    <Clock className="h-12 w-12 text-muted-foreground" />
                    <p className="mt-2 text-sm text-muted-foreground">No pending orders</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Preparing Orders */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-1 rounded-full bg-blue-500" />
              <h2 className="text-lg font-semibold">In Preparation</h2>
              <Badge variant="secondary" className="ml-auto">
                {preparingOrders.length}
              </Badge>
            </div>
            <ScrollArea className="h-[calc(100vh-240px)]">
              <div className="space-y-3 pr-4">
                {preparingOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    status="preparing"
                    timeElapsed={getTimeElapsed(order.created_at)}
                    onStatusChange={(status) => updateOrderStatus(order.id, status)}
                  />
                ))}
                {preparingOrders.length === 0 && (
                  <div className="flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed">
                    <Utensils className="h-12 w-12 text-muted-foreground" />
                    <p className="mt-2 text-sm text-muted-foreground">No orders in preparation</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Ready Orders */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-1 rounded-full bg-green-500" />
              <h2 className="text-lg font-semibold">Ready to Serve</h2>
              <Badge variant="secondary" className="ml-auto">
                {readyOrders.length}
              </Badge>
            </div>
            <ScrollArea className="h-[calc(100vh-240px)]">
              <div className="space-y-3 pr-4">
                {readyOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    status="ready"
                    timeElapsed={getTimeElapsed(order.created_at)}
                    onStatusChange={(status) => updateOrderStatus(order.id, status)}
                  />
                ))}
                {readyOrders.length === 0 && (
                  <div className="flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed">
                    <CheckCircle2 className="h-12 w-12 text-muted-foreground" />
                    <p className="mt-2 text-sm text-muted-foreground">No ready orders</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </div>
  )
}

function OrderCard({
  order,
  status,
  timeElapsed,
  onStatusChange,
}: {
  order: any
  status: string
  timeElapsed: number
  onStatusChange: (status: string) => void
}) {
  const isUrgent = timeElapsed > 15

  return (
    <Card
      className={cn(
        "p-4 transition-all",
        isUrgent && "border-red-500 shadow-lg shadow-red-500/20 ring-2 ring-red-500/20",
        status === "pending" &&
          !isUrgent &&
          "border-orange-200 bg-orange-50/50 dark:border-orange-900 dark:bg-orange-950/20",
        status === "preparing" && "border-blue-200 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/20",
        status === "ready" && "border-green-200 bg-green-50/50 dark:border-green-900 dark:bg-green-950/20",
      )}
    >
      <div className="mb-3 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge
              variant="secondary"
              className={cn(
                "text-xs font-bold",
                order.order_type === "dine-in" &&
                  "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
              )}
            >
              {order.order_type === "dine-in" ? `Table ${order.table_number}` : "Takeaway"}
            </Badge>
            <span className="text-sm font-medium text-muted-foreground">#{order.order_number}</span>
          </div>
          {order.customer && (
            <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <Users className="h-3 w-3" />
              {order.customer.name}
            </div>
          )}
        </div>
        <div className="text-right">
          <Badge variant={isUrgent ? "destructive" : "outline"} className="text-xs">
            <Clock className="mr-1 h-3 w-3" />
            {timeElapsed}m
          </Badge>
        </div>
      </div>

      <div className="mb-3 space-y-2">
        {order.order_items?.map((item: any, idx: number) => (
          <div key={idx} className="flex justify-between text-sm">
            <div className="flex-1">
              <span className="font-medium">{item.quantity}x</span> <span>{item.product?.name}</span>
              {item.special_instructions && (
                <p className="mt-0.5 text-xs italic text-muted-foreground">Note: {item.special_instructions}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        {status === "pending" && (
          <Button
            size="sm"
            className="flex-1 bg-blue-600 hover:bg-blue-700"
            onClick={() => onStatusChange("preparing")}
          >
            <Utensils className="mr-1 h-4 w-4" />
            Start Preparing
          </Button>
        )}
        {status === "preparing" && (
          <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => onStatusChange("ready")}>
            <CheckCircle2 className="mr-1 h-4 w-4" />
            Mark Ready
          </Button>
        )}
        {status === "ready" && (
          <Button
            size="sm"
            className="flex-1 bg-slate-600 hover:bg-slate-700"
            onClick={() => onStatusChange(order.order_type === "dine-in" ? "served" : "completed")}
          >
            <CheckCircle2 className="mr-1 h-4 w-4" />
            {order.order_type === "dine-in" ? "Served" : "Completed"}
          </Button>
        )}
      </div>
    </Card>
  )
}
