"use client"

import { useEffect, useState, use } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Product, Addon } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Plus, Minus, Leaf, Flame } from "lucide-react"
import { useCart } from "@/lib/hooks/use-cart"
import { useRouter, useSearchParams } from "next/navigation"
import Image from "next/image"

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = use(params)
  const [product, setProduct] = useState<Product | null>(null)
  const [availableAddons, setAvailableAddons] = useState<Addon[]>([])
  const [selectedAddons, setSelectedAddons] = useState<Set<string>>(new Set())
  const [quantity, setQuantity] = useState(1)
  const [instructions, setInstructions] = useState("")
  const [loading, setLoading] = useState(true)

  const cart = useCart()
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderType = searchParams.get("type") || "dine_in"

  useEffect(() => {
    fetchProduct()
  }, [resolvedParams.id])

  const fetchProduct = async () => {
    const supabase = createClient()

    const { data: productData } = await supabase.from("products").select("*").eq("id", resolvedParams.id).single()

    if (productData) {
      setProduct(productData)

      const { data: addonIds } = await supabase
        .from("product_addons")
        .select("addon_id")
        .eq("product_id", productData.id)

      if (addonIds && addonIds.length > 0) {
        const { data: addonsData } = await supabase
          .from("addons")
          .select("*")
          .in(
            "addon_id",
            addonIds.map((a) => a.addon_id),
          )
          .eq("is_active", true)

        setAvailableAddons(addonsData || [])
      }
    }

    setLoading(false)
  }

  const toggleAddon = (addonId: string) => {
    setSelectedAddons((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(addonId)) {
        newSet.delete(addonId)
      } else {
        newSet.add(addonId)
      }
      return newSet
    })
  }

  const handleAddToCart = () => {
    if (!product) return

    const addons = availableAddons.filter((addon) => selectedAddons.has(addon.id))

    cart.addItem(product, quantity, addons, instructions)
    router.push(`/kiosk/menu?type=${orderType}`)
  }

  const getTotal = () => {
    if (!product) return 0
    const basePrice = product.base_price * quantity
    const addonsPrice =
      availableAddons.filter((addon) => selectedAddons.has(addon.id)).reduce((sum, addon) => sum + addon.price, 0) *
      quantity
    return basePrice + addonsPrice
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Product not found</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card p-4 shadow-sm">
        <div className="container mx-auto flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Customize Your Order</h1>
        </div>
      </header>

      <main className="container mx-auto p-6">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
              <Image
                src={
                  product.image_url || `/placeholder.svg?height=600&width=600&query=${encodeURIComponent(product.name)}`
                }
                alt={product.name}
                fill
                className="object-cover"
              />
              {product.is_featured && <Badge className="absolute right-4 top-4 text-lg py-2 px-4">Featured</Badge>}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex items-start gap-3 mb-2">
                <h2 className="text-3xl font-bold text-balance">{product.name}</h2>
                {product.is_vegetarian && <Leaf className="h-6 w-6 shrink-0 text-green-600" />}
              </div>

              {product.description && (
                <p className="text-muted-foreground text-lg leading-relaxed">{product.description}</p>
              )}

              <div className="mt-4 flex items-center gap-4">
                <span className="text-3xl font-bold text-primary">₹{product.base_price.toFixed(2)}</span>
                {product.spice_level && product.spice_level !== "none" && (
                  <Badge variant="outline" className="gap-1">
                    <Flame className="h-3 w-3" />
                    {product.spice_level}
                  </Badge>
                )}
              </div>
            </div>

            {availableAddons.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <h3 className="mb-4 text-lg font-semibold">Add-ons</h3>
                  <div className="space-y-3">
                    {availableAddons.map((addon) => (
                      <div
                        key={addon.id}
                        className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 cursor-pointer"
                        onClick={() => toggleAddon(addon.id)}
                      >
                        <div className="flex items-center gap-3">
                          <Checkbox
                            checked={selectedAddons.has(addon.id)}
                            onCheckedChange={() => toggleAddon(addon.id)}
                          />
                          <div>
                            <Label className="cursor-pointer font-medium">{addon.name}</Label>
                            {addon.description && <p className="text-sm text-muted-foreground">{addon.description}</p>}
                          </div>
                        </div>
                        {addon.price > 0 && <span className="font-semibold">+₹{addon.price.toFixed(2)}</span>}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardContent className="p-6">
                <Label className="mb-2 block">Special Instructions</Label>
                <Textarea
                  placeholder="Any special requests? (e.g., less spicy, no onions)"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  rows={3}
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <Label className="text-lg">Quantity</Label>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="text-2xl font-bold w-12 text-center">{quantity}</span>
                    <Button variant="outline" size="icon" onClick={() => setQuantity(quantity + 1)}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xl font-bold">
                  <span>Total:</span>
                  <span className="text-primary">₹{getTotal().toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>

            <Button size="lg" className="w-full text-lg py-6" onClick={handleAddToCart}>
              Add to Cart
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
