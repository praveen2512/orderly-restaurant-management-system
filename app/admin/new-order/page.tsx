"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Category, Product, Addon } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Plus, Minus, Trash2, ArrowLeft, ShoppingCart } from "lucide-react"
import { useRouter } from "next/navigation"
import Image from "next/image"

interface CartItem {
  product: Product
  quantity: number
  addons: Addon[]
  special_instructions?: string
}

export default function NewOrderPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [orderType, setOrderType] = useState<"dine_in" | "takeaway" | "delivery">("dine_in")
  const [customerName, setCustomerName] = useState("")
  const [customerPhone, setCustomerPhone] = useState("")
  const [tableNumber, setTableNumber] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)

  const router = useRouter()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const supabase = createClient()

    const { data: categoriesData } = await supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order")

    const { data: productsData } = await supabase
      .from("products")
      .select("*")
      .eq("is_available", true)
      .order("display_order")

    setCategories(categoriesData || [])
    setProducts(productsData || [])
    if (categoriesData && categoriesData.length > 0) {
      setSelectedCategory(categoriesData[0].id)
    }
  }

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id)
      if (existing) {
        return prev.map((item) => (item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
      }
      return [...prev, { product, quantity: 1, addons: [] }]
    })
  }

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId))
      return
    }
    setCart((prev) => prev.map((item) => (item.product.id === productId ? { ...item, quantity } : item)))
  }

  const getSubtotal = () => {
    return cart.reduce((total, item) => {
      return total + item.product.base_price * item.quantity
    }, 0)
  }

  const getTax = () => getSubtotal() * 0.05

  const getTotal = () => getSubtotal() + getTax()

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      alert("Please add items to the cart")
      return
    }

    setIsProcessing(true)

    try {
      const supabase = createClient()
      const storeId = "b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"

      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          store_id: storeId,
          customer_name: customerName || null,
          customer_phone: customerPhone || null,
          order_type: orderType,
          status: "confirmed",
          subtotal: getSubtotal(),
          tax_amount: getTax(),
          discount_amount: 0,
          tip_amount: 0,
          total_amount: getTotal(),
          payment_status: "pending",
        })
        .select()
        .single()

      if (orderError) throw orderError

      for (const item of cart) {
        await supabase.from("order_items").insert({
          order_id: order.id,
          product_id: item.product.id,
          quantity: item.quantity,
          unit_price: item.product.base_price,
          subtotal: item.product.base_price * item.quantity,
          special_instructions: item.special_instructions,
        })
      }

      router.push(`/admin/orders/${order.id}`)
    } catch (error) {
      console.error("[v0] Error creating order:", error)
      alert("Failed to create order")
    } finally {
      setIsProcessing(false)
    }
  }

  const filteredProducts = products.filter((product) => {
    const matchesCategory = !selectedCategory || product.category_id === selectedCategory
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  return (
    <div className="flex h-[calc(100vh-theme(spacing.32))] gap-6">
      <div className="flex-1 flex flex-col">
        <div className="flex items-center gap-4 mb-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">New Order</h1>
        </div>

        <div className="mb-4">
          <Input
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <ScrollArea className="flex-1">
          <div className="flex gap-2 mb-4">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.name}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {filteredProducts.map((product) => (
              <Card
                key={product.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => addToCart(product)}
              >
                <div className="relative aspect-square bg-muted">
                  <Image
                    src={
                      product.image_url ||
                      `/placeholder.svg?height=200&width=200&query=${encodeURIComponent(product.name)}`
                    }
                    alt={product.name}
                    fill
                    className="object-cover rounded-t-lg"
                  />
                </div>
                <CardContent className="p-3">
                  <p className="font-semibold text-sm line-clamp-1">{product.name}</p>
                  <p className="text-primary font-bold">₹{product.base_price}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </div>

      <Card className="w-96 flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Order Details
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          <div className="space-y-4 mb-4">
            <div className="space-y-2">
              <Label>Order Type</Label>
              <RadioGroup value={orderType} onValueChange={(v: any) => setOrderType(v)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="dine_in" id="dine_in" />
                  <Label htmlFor="dine_in">Dine In</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="takeaway" id="takeaway" />
                  <Label htmlFor="takeaway">Takeaway</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="delivery" id="delivery" />
                  <Label htmlFor="delivery">Delivery</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label>Customer Name</Label>
              <Input placeholder="Enter name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input
                placeholder="+91-9876543210"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>

            {orderType === "dine_in" && (
              <div className="space-y-2">
                <Label>Table Number</Label>
                <Input placeholder="e.g., T1" value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} />
              </div>
            )}
          </div>

          <Separator className="my-4" />

          <ScrollArea className="flex-1 mb-4">
            {cart.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Cart is empty</p>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex items-center gap-2">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.product.name}</p>
                      <p className="text-xs text-muted-foreground">₹{item.product.base_price}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-6 w-6 bg-transparent"
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center text-sm">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-6 w-6 bg-transparent"
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => updateQuantity(item.product.id, 0)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          <Separator className="my-4" />

          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>₹{getSubtotal().toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tax (5%)</span>
              <span>₹{getTax().toFixed(2)}</span>
            </div>
            <Separator />
            <div className="flex justify-between font-bold">
              <span>Total</span>
              <span className="text-primary">₹{getTotal().toFixed(2)}</span>
            </div>
          </div>

          <Button size="lg" className="w-full" onClick={handlePlaceOrder} disabled={cart.length === 0 || isProcessing}>
            {isProcessing ? "Processing..." : "Place Order"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
