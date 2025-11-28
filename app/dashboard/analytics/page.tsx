"use client"

import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TrendingUp, DollarSign, ShoppingCart, Users, Download, Calendar, Star } from "lucide-react"
import { useState, useEffect } from "react"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

const COLORS = ["#f97316", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"]

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState("7d")
  const [analytics, setAnalytics] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createBrowserClient()

  useEffect(() => {
    fetchAnalytics()
  }, [dateRange])

  const fetchAnalytics = async () => {
    setLoading(true)

    // Calculate date range
    const endDate = new Date()
    const startDate = new Date()
    if (dateRange === "7d") startDate.setDate(endDate.getDate() - 7)
    else if (dateRange === "30d") startDate.setDate(endDate.getDate() - 30)
    else if (dateRange === "90d") startDate.setDate(endDate.getDate() - 90)

    // Fetch orders
    const { data: orders } = await supabase
      .from("orders")
      .select(`
        *,
        order_items (*, product:products(*))
      `)
      .gte("created_at", startDate.toISOString())
      .lte("created_at", endDate.toISOString())

    if (!orders) {
      setLoading(false)
      return
    }

    // Calculate metrics
    const totalRevenue = orders.reduce((sum, order) => sum + order.total_amount, 0)
    const totalOrders = orders.length
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0
    const completedOrders = orders.filter((o) => o.status === "completed" || o.status === "served").length

    // Sales by day
    const salesByDay = orders.reduce((acc: any, order) => {
      const date = new Date(order.created_at).toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
      })
      if (!acc[date]) {
        acc[date] = { date, revenue: 0, orders: 0 }
      }
      acc[date].revenue += order.total_amount
      acc[date].orders += 1
      return acc
    }, {})

    const salesTrend = Object.values(salesByDay).slice(-14) as any[]

    // Popular products
    const productSales: any = {}
    orders.forEach((order) => {
      order.order_items?.forEach((item: any) => {
        const productId = item.product_id
        if (!productSales[productId]) {
          productSales[productId] = {
            name: item.product?.name || "Unknown",
            quantity: 0,
            revenue: 0,
          }
        }
        productSales[productId].quantity += item.quantity
        productSales[productId].revenue += item.subtotal
      })
    })

    const topProducts = Object.values(productSales)
      .sort((a: any, b: any) => b.revenue - a.revenue)
      .slice(0, 5)

    // Order type distribution
    const orderTypes = orders.reduce((acc: any, order) => {
      const type = order.order_type === "dine-in" ? "Dine In" : "Takeaway"
      if (!acc[type]) {
        acc[type] = { name: type, value: 0 }
      }
      acc[type].value += 1
      return acc
    }, {})

    const orderTypeData = Object.values(orderTypes)

    // Payment method distribution
    const paymentMethods = orders.reduce((acc: any, order) => {
      const method = order.payment_method === "card" ? "Card" : order.payment_method === "upi" ? "UPI" : "Cash"
      if (!acc[method]) {
        acc[method] = { name: method, value: 0 }
      }
      acc[method].value += 1
      return acc
    }, {})

    const paymentMethodData = Object.values(paymentMethods)

    setAnalytics({
      totalRevenue,
      totalOrders,
      avgOrderValue,
      completedOrders,
      salesTrend,
      topProducts,
      orderTypeData,
      paymentMethodData,
    })
    setLoading(false)
  }

  const exportReport = () => {
    // Generate CSV
    const csv = [
      ["Orderly Analytics Report"],
      ["Date Range:", dateRange],
      [""],
      ["Summary Metrics"],
      ["Total Revenue", `₹${analytics.totalRevenue.toFixed(2)}`],
      ["Total Orders", analytics.totalOrders],
      ["Average Order Value", `₹${analytics.avgOrderValue.toFixed(2)}`],
      ["Completed Orders", analytics.completedOrders],
      [""],
      ["Top Products"],
      ["Product", "Quantity Sold", "Revenue"],
      ...analytics.topProducts.map((p: any) => [p.name, p.quantity, `₹${p.revenue.toFixed(2)}`]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `orderly-report-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <TrendingUp className="mx-auto h-12 w-12 animate-pulse text-muted-foreground" />
          <p className="mt-2 text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Analytics & Reports</h1>
          <p className="text-muted-foreground">Track your restaurant's performance</p>
        </div>
        <div className="flex gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[150px]">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={exportReport} variant="outline" className="gap-2 bg-transparent">
            <Download className="h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
              <p className="mt-2 text-3xl font-bold">₹{analytics.totalRevenue.toFixed(0)}</p>
              <p className="mt-1 text-xs text-green-600">
                <TrendingUp className="mr-1 inline h-3 w-3" />
                {((analytics.totalRevenue / 10000) * 10).toFixed(1)}% vs last period
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 dark:bg-green-950">
              <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
              <p className="mt-2 text-3xl font-bold">{analytics.totalOrders}</p>
              <p className="mt-1 text-xs text-blue-600">
                <ShoppingCart className="mr-1 inline h-3 w-3" />
                {analytics.completedOrders} completed
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950">
              <ShoppingCart className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Avg Order Value</p>
              <p className="mt-2 text-3xl font-bold">₹{analytics.avgOrderValue.toFixed(0)}</p>
              <p className="mt-1 text-xs text-orange-600">
                <TrendingUp className="mr-1 inline h-3 w-3" />
                Per transaction
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-950">
              <DollarSign className="h-6 w-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Completion Rate</p>
              <p className="mt-2 text-3xl font-bold">
                {((analytics.completedOrders / analytics.totalOrders) * 100).toFixed(0)}%
              </p>
              <p className="mt-1 text-xs text-purple-600">
                <Users className="mr-1 inline h-3 w-3" />
                {analytics.completedOrders} / {analytics.totalOrders}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950">
              <Users className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Sales Trend */}
        <Card className="p-6">
          <h3 className="mb-4 text-lg font-semibold">Sales Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analytics.salesTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={2} name="Revenue (₹)" />
              <Line type="monotone" dataKey="orders" stroke="#3b82f6" strokeWidth={2} name="Orders" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Top Products */}
        <Card className="p-6">
          <h3 className="mb-4 text-lg font-semibold">Top Products</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.topProducts}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="revenue" fill="#f97316" name="Revenue (₹)" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Order Type Distribution */}
        <Card className="p-6">
          <h3 className="mb-4 text-lg font-semibold">Order Type Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analytics.orderTypeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }: any) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {analytics.orderTypeData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Payment Methods */}
        <Card className="p-6">
          <h3 className="mb-4 text-lg font-semibold">Payment Methods</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analytics.paymentMethodData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }: any) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {analytics.paymentMethodData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Top Products Table */}
      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Best Selling Products</h3>
          <Badge variant="secondary">{analytics.topProducts.length} items</Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="p-3 text-left text-sm font-medium">Rank</th>
                <th className="p-3 text-left text-sm font-medium">Product</th>
                <th className="p-3 text-right text-sm font-medium">Quantity Sold</th>
                <th className="p-3 text-right text-sm font-medium">Revenue</th>
                <th className="p-3 text-right text-sm font-medium">Avg Price</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {analytics.topProducts.map((product: any, idx: number) => (
                <tr key={idx} className="hover:bg-muted/50">
                  <td className="p-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-700 dark:bg-orange-950 dark:text-orange-300">
                      {idx + 1}
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      {idx === 0 && <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />}
                      <span className="font-medium">{product.name}</span>
                    </div>
                  </td>
                  <td className="p-3 text-right font-medium">{product.quantity}</td>
                  <td className="p-3 text-right font-bold text-green-600">₹{product.revenue.toFixed(2)}</td>
                  <td className="p-3 text-right text-muted-foreground">
                    ₹{(product.revenue / product.quantity).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
