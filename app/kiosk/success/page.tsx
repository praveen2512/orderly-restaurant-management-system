"use client"

import { Suspense, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, Home } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import confetti from "canvas-confetti"

function SuccessContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderNumber = searchParams.get("order")

  useEffect(() => {
    // Trigger confetti animation
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    })
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-accent/10 flex items-center justify-center p-6">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <CardTitle className="text-3xl">Order Placed Successfully!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 text-center">
          <div className="space-y-2">
            <p className="text-lg font-semibold">Order Number</p>
            <p className="text-3xl font-bold text-primary">{orderNumber}</p>
          </div>

          <div className="rounded-lg bg-muted p-4 space-y-2">
            <p className="font-semibold">What's Next?</p>
            <p className="text-sm text-muted-foreground">
              Your order has been sent to the kitchen. You'll be notified when it's ready!
            </p>
          </div>

          <div className="space-y-3">
            <Button size="lg" className="w-full" onClick={() => router.push("/kiosk")}>
              <Home className="mr-2 h-5 w-5" />
              Start New Order
            </Button>
          </div>

          <p className="text-sm text-muted-foreground">Thank you for your order. Enjoy your meal!</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading...</div>}>
      <SuccessContent />
    </Suspense>
  )
}
