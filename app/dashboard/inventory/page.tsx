"use client"

import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Package, AlertCircle, Search, TrendingUp, Plus, Minus } from "lucide-react"
import { useState, useEffect } from "react"

export default function InventoryPage() {
  const [inventory, setInventory] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const supabase = createBrowserClient()

  useEffect(() => {
    fetchInventory()
  }, [])

  const fetchInventory = async () => {
    const { data } = await supabase.from("inventory").select("*, product:products(*)").order("quantity")

    if (data) setInventory(data)
    setLoading(false)
  }

  const updateStock = async (id: string, change: number) => {
    const item = inventory.find((i) => i.id === id)
    if (!item) return

    const newQuantity = Math.max(0, item.quantity + change)

    const { error } = await supabase.from("inventory").update({ quantity: newQuantity }).eq("id", id)

    if (!error) {
      setInventory(inventory.map((i) => (i.id === id ? { ...i, quantity: newQuantity } : i)))
    }
  }

  const filteredInventory = inventory.filter((item) => item.product?.name.toLowerCase().includes(search.toLowerCase()))

  const lowStockItems = filteredInventory.filter((item) => item.quantity <= item.low_stock_threshold)

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <Package className="mx-auto h-12 w-12 animate-pulse text-muted-foreground" />
          <p className="mt-2 text-muted-foreground">Loading inventory...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Inventory Management</h1>
        <p className="text-muted-foreground">Monitor and manage stock levels</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950">
              <Package className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Items</p>
              <p className="text-2xl font-bold">{inventory.length}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-100 dark:bg-red-950">
              <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Low Stock</p>
              <p className="text-2xl font-bold">{lowStockItems.length}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 dark:bg-green-950">
              <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">In Stock</p>
              <p className="text-2xl font-bold">{inventory.filter((i) => i.quantity > i.low_stock_threshold).length}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Search */}
      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search inventory..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </Card>

      {/* Inventory Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="p-4 text-left text-sm font-medium">Product</th>
                <th className="p-4 text-left text-sm font-medium">Current Stock</th>
                <th className="p-4 text-left text-sm font-medium">Low Stock Alert</th>
                <th className="p-4 text-left text-sm font-medium">Status</th>
                <th className="p-4 text-left text-sm font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredInventory.map((item) => {
                const isLowStock = item.quantity <= item.low_stock_threshold
                const stockPercentage = (item.quantity / (item.low_stock_threshold * 3)) * 100

                return (
                  <tr key={item.id} className="hover:bg-muted/50">
                    <td className="p-4">
                      <div>
                        <p className="font-medium">{item.product?.name}</p>
                        <p className="text-sm text-muted-foreground">{item.product?.category?.name}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold">{item.quantity}</span>
                        <span className="text-sm text-muted-foreground">{item.unit}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-muted-foreground">
                        {item.low_stock_threshold} {item.unit}
                      </span>
                    </td>
                    <td className="p-4">
                      {isLowStock ? (
                        <Badge variant="destructive" className="gap-1">
                          <AlertCircle className="h-3 w-3" />
                          Low Stock
                        </Badge>
                      ) : (
                        <Badge variant="default" className="gap-1 bg-green-600">
                          <TrendingUp className="h-3 w-3" />
                          In Stock
                        </Badge>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateStock(item.id, -1)}
                          disabled={item.quantity === 0}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => updateStock(item.id, 1)}>
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {filteredInventory.length === 0 && (
        <Card className="p-12">
          <div className="text-center">
            <Package className="mx-auto h-16 w-16 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No inventory items found</h3>
            <p className="text-sm text-muted-foreground">Products will appear here once you add inventory tracking</p>
          </div>
        </Card>
      )}
    </div>
  )
}
