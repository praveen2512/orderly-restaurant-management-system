"use client"

import { useEffect, useState, Suspense } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Category, Product } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ShoppingCart, Leaf, Flame, Clock, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useCart } from "@/lib/hooks/use-cart"
import { useRouter, useSearchParams } from "next/navigation"
import Image from "next/image"

function MenuContent() {
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)

  const cart = useCart()
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderType = searchParams.get("type") || "dine_in"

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
    setLoading(false)
  }

  const filteredProducts = products.filter((product) => {
    const matchesCategory = !selectedCategory || product.category_id === selectedCategory
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const getSpiceIcon = (level: string | null) => {
    if (!level || level === "none") return null
    const count = { mild: 1, medium: 2, hot: 3, extra_hot: 4 }[level] || 0
    return (
      <div className="flex gap-0.5">
        {Array.from({ length: count }).map((_, i) => (
          <Flame key={i} className="h-3 w-3 text-orange-500 fill-orange-500" />
        ))}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="text-muted-foreground">Loading menu...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      <header className="border-b bg-card p-4 shadow-sm">
        <div className="container mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-primary">Orderly</h1>
            <p className="text-sm text-muted-foreground capitalize">{orderType.replace("_", " ")} Order</p>
          </div>

          <div className="flex-1 max-w-md mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search menu..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Button size="lg" className="relative" onClick={() => router.push(`/kiosk/cart?type=${orderType}`)}>
            <ShoppingCart className="mr-2 h-5 w-5" />
            Cart
            {cart.getTotalItems() > 0 && (
              <Badge className="absolute -right-2 -top-2 h-6 w-6 rounded-full p-0 flex items-center justify-center">
                {cart.getTotalItems()}
              </Badge>
            )}
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-64 border-r bg-card p-4">
          <h2 className="mb-4 text-lg font-semibold">Categories</h2>
          <ScrollArea className="h-full">
            <div className="space-y-2">
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setSelectedCategory(category.id)}
                >
                  {category.name}
                </Button>
              ))}
            </div>
          </ScrollArea>
        </aside>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="container mx-auto">
            <div className="mb-6">
              <h2 className="text-2xl font-bold">
                {categories.find((c) => c.id === selectedCategory)?.name || "All Items"}
              </h2>
              <p className="text-muted-foreground">{filteredProducts.length} items available</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <Card
                  key={product.id}
                  className="group cursor-pointer overflow-hidden transition-all hover:shadow-lg hover:scale-105"
                  onClick={() => router.push(`/kiosk/product/${product.id}?type=${orderType}`)}
                >
                  <div className="relative aspect-square bg-muted">
                    <Image
                      src={
                        product.image_url ||
                        `/placeholder.svg?height=300&width=300&query=${encodeURIComponent(product.name)}`
                      }
                      alt={product.name}
                      fill
                      className="object-cover transition-transform group-hover:scale-110"
                    />
                    {product.is_featured && <Badge className="absolute right-2 top-2">Featured</Badge>}
                  </div>
                  <CardContent className="p-4">
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <h3 className="font-semibold line-clamp-2 text-balance">{product.name}</h3>
                      {product.is_vegetarian && <Leaf className="h-4 w-4 shrink-0 text-green-600" />}
                    </div>

                    {product.description && (
                      <p className="mb-3 text-sm text-muted-foreground line-clamp-2">{product.description}</p>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-primary">₹{product.base_price.toFixed(2)}</span>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {getSpiceIcon(product.spice_level)}
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {product.prep_time_minutes}m
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading...</div>}>
      <MenuContent />
    </Suspense>
  )
}
