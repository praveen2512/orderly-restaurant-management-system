"use client"

import { Suspense } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Trash2, Plus, Minus, ShoppingCart } from "lucide-react"
import { useCart } from "@/lib/hooks/use-cart"
import { useRouter, useSearchParams } from "next/navigation"
import Image from "next/image"

function CartContent() {
  const cart = useCart()
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderType = searchParams.get("type") || "dine_in"

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="mx-auto w-24 h-24 rounded-full bg-muted flex items-center justify-center">
            <ShoppingCart className="h-12 w-12 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Your cart is empty</h2>
            <p className="text-muted-foreground">Add items from the menu to get started</p>
          </div>
          <Button size="lg" onClick={() => router.push(`/kiosk/menu?type=${orderType}`)}>
            Browse Menu
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card p-4 shadow-sm">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.push(`/kiosk/menu?type=${orderType}`)}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-2xl font-bold">Your Cart</h1>
          </div>
          <Button variant="ghost" onClick={() => cart.clearCart()} className="text-destructive hover:text-destructive">
            <Trash2 className="mr-2 h-4 w-4" />
            Clear Cart
          </Button>
        </div>
      </header>

      <main className="container mx-auto p-6">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item) => (
              <Card key={item.product.id}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg">
                      <Image
                        src={
                          item.product.image_url ||
                          `/placeholder.svg?height=96&width=96&query=${encodeURIComponent(item.product.name)}`
                        }
                        alt={item.product.name}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1 space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold">{item.product.name}</h3>
                          <p className="text-sm text-muted-foreground">₹{item.product.base_price.toFixed(2)}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => cart.removeItem(item.product.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      {item.addons.length > 0 && (
                        <div className="text-sm">
                          <span className="text-muted-foreground">Add-ons: </span>
                          {item.addons.map((addon, i) => (
                            <span key={addon.id}>
                              {addon.name}
                              {addon.price > 0 && ` (+₹${addon.price.toFixed(2)})`}
                              {i < item.addons.length - 1 && ", "}
                            </span>
                          ))}
                        </div>
                      )}

                      {item.special_instructions && (
                        <p className="text-sm text-muted-foreground italic">Note: {item.special_instructions}</p>
                      )}

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 bg-transparent"
                            onClick={() => cart.updateQuantity(item.product.id, item.quantity - 1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center font-semibold">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 bg-transparent"
                            onClick={() => cart.updateQuantity(item.product.id, item.quantity + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>

                        <span className="font-bold text-lg">
                          ₹
                          {(
                            (item.product.base_price + item.addons.reduce((sum, addon) => sum + addon.price, 0)) *
                            item.quantity
                          ).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-6">
              <CardContent className="p-6 space-y-4">
                <h2 className="text-xl font-bold">Order Summary</h2>
                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>₹{cart.getSubtotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax (5% GST)</span>
                    <span>₹{cart.getTax().toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-primary">₹{cart.getTotal().toFixed(2)}</span>
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full text-lg py-6"
                  onClick={() => router.push(`/kiosk/checkout?type=${orderType}`)}
                >
                  Proceed to Checkout
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  className="w-full bg-transparent"
                  onClick={() => router.push(`/kiosk/menu?type=${orderType}`)}
                >
                  Add More Items
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function CartPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading cart...</div>}>
      <CartContent />
    </Suspense>
  )
}
