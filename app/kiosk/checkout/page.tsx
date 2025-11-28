"use client"

import { useState, Suspense } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { CreditCard, Smartphone, Banknote, ArrowLeft, QrCode } from "lucide-react"
import { useCart } from "@/lib/hooks/use-cart"
import { useRouter, useSearchParams } from "next/navigation"

type PaymentMethod = "card" | "upi" | "cash"

function CheckoutContent() {
  const [customerName, setCustomerName] = useState("")
  const [customerPhone, setCustomerPhone] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi")
  const [tableNumber, setTableNumber] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [showUpiQr, setShowUpiQr] = useState(false)

  const cart = useCart()
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderType = searchParams.get("type") || "dine_in"

  const handlePlaceOrder = async () => {
    setIsProcessing(true)

    try {
      const supabase = createClient()

      // Get demo store ID (in production, this would come from kiosk config)
      const storeId = "b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"

      // Calculate totals
      const subtotal = cart.getSubtotal()
      const tax = cart.getTax()
      const total = cart.getTotal()

      // Create order
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          store_id: storeId,
          customer_name: customerName || null,
          customer_phone: customerPhone || null,
          order_type: orderType,
          status: "pending",
          subtotal: subtotal,
          tax_amount: tax,
          discount_amount: 0,
          tip_amount: 0,
          total_amount: total,
          payment_status: paymentMethod === "cash" ? "pending" : "paid",
        })
        .select()
        .single()

      if (orderError) throw orderError

      // Create order items
      for (const item of cart.items) {
        const itemSubtotal =
          (item.product.base_price + item.addons.reduce((sum, addon) => sum + addon.price, 0)) * item.quantity

        const { data: orderItem, error: itemError } = await supabase
          .from("order_items")
          .insert({
            order_id: order.id,
            product_id: item.product.id,
            quantity: item.quantity,
            unit_price: item.product.base_price,
            subtotal: itemSubtotal,
            special_instructions: item.special_instructions,
          })
          .select()
          .single()

        if (itemError) throw itemError

        // Add order item addons
        for (const addon of item.addons) {
          await supabase.from("order_item_addons").insert({
            order_item_id: orderItem.id,
            addon_id: addon.id,
            quantity: 1,
            price: addon.price,
          })
        }
      }

      // Create payment record
      await supabase.from("payments").insert({
        order_id: order.id,
        payment_method: paymentMethod,
        amount: total,
        status: paymentMethod === "cash" ? "pending" : "success",
        payment_details: paymentMethod === "upi" ? { upi_ref: "MOCK_REF_" + Date.now() } : {},
        processed_at: paymentMethod === "cash" ? null : new Date().toISOString(),
      })

      // Update order status to confirmed (skip pending for demo)
      await supabase.from("orders").update({ status: "confirmed" }).eq("id", order.id)

      // Clear cart
      cart.clearCart()

      // Redirect to success page
      router.push(`/kiosk/success?order=${order.order_number}`)
    } catch (error) {
      console.error("[v0] Error placing order:", error)
      alert("Failed to place order. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  if (showUpiQr && paymentMethod === "upi") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="text-center text-2xl">Scan QR Code</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center">
              <div className="w-64 h-64 bg-muted rounded-xl flex items-center justify-center">
                <QrCode className="h-32 w-32 text-muted-foreground" />
              </div>
            </div>
            <div className="text-center space-y-2">
              <p className="font-semibold text-lg">Amount: ₹{cart.getTotal().toFixed(2)}</p>
              <p className="text-sm text-muted-foreground">Scan with any UPI app to pay</p>
            </div>
            <Button size="lg" className="w-full" onClick={handlePlaceOrder}>
              {isProcessing ? "Processing..." : "I've Paid"}
            </Button>
            <Button variant="outline" size="lg" className="w-full bg-transparent" onClick={() => setShowUpiQr(false)}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </CardContent>
        </Card>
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
          <h1 className="text-2xl font-bold">Checkout</h1>
        </div>
      </header>

      <main className="container mx-auto p-6">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Customer Details (Optional)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    placeholder="Enter your name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+91-9876543210"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
                {orderType === "dine_in" && (
                  <div className="space-y-2">
                    <Label htmlFor="table">Table Number</Label>
                    <Input
                      id="table"
                      placeholder="e.g., T1, T2"
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={paymentMethod}
                  onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}
                  className="space-y-3"
                >
                  <div className="flex items-center space-x-3 rounded-lg border p-4 cursor-pointer hover:bg-muted/50">
                    <RadioGroupItem value="upi" id="upi" />
                    <Label htmlFor="upi" className="flex-1 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <Smartphone className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-semibold">UPI Payment</p>
                          <p className="text-sm text-muted-foreground">Pay using any UPI app</p>
                        </div>
                      </div>
                    </Label>
                  </div>

                  <div className="flex items-center space-x-3 rounded-lg border p-4 cursor-pointer hover:bg-muted/50">
                    <RadioGroupItem value="card" id="card" />
                    <Label htmlFor="card" className="flex-1 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <CreditCard className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-semibold">Card Payment</p>
                          <p className="text-sm text-muted-foreground">Credit or Debit Card</p>
                        </div>
                      </div>
                    </Label>
                  </div>

                  <div className="flex items-center space-x-3 rounded-lg border p-4 cursor-pointer hover:bg-muted/50">
                    <RadioGroupItem value="cash" id="cash" />
                    <Label htmlFor="cash" className="flex-1 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <Banknote className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-semibold">Cash Payment</p>
                          <p className="text-sm text-muted-foreground">Pay at the counter</p>
                        </div>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-6">
              <CardContent className="p-6 space-y-4">
                <h2 className="text-xl font-bold">Order Summary</h2>
                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Items</span>
                    <span>{cart.getTotalItems()}</span>
                  </div>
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
                  onClick={() => {
                    if (paymentMethod === "upi") {
                      setShowUpiQr(true)
                    } else {
                      handlePlaceOrder()
                    }
                  }}
                  disabled={isProcessing}
                >
                  {isProcessing ? "Processing..." : `Pay ₹${cart.getTotal().toFixed(2)}`}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  )
}
