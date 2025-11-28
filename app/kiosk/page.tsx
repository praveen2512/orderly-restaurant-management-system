"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ShoppingBag, Store, Package } from "lucide-react"
import { useRouter } from "next/navigation"

export default function KioskStartPage() {
  const router = useRouter()
  const [selectedType, setSelectedType] = useState<"dine_in" | "takeaway" | null>(null)

  const handleStart = () => {
    if (selectedType) {
      router.push(`/kiosk/menu?type=${selectedType}`)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-accent/10 flex items-center justify-center p-8">
      <div className="max-w-4xl w-full space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-6xl font-bold text-primary tracking-tight">Welcome to Orderly</h1>
          <p className="text-2xl text-muted-foreground">Choose your order type to get started</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card
            className={`cursor-pointer transition-all hover:scale-105 ${
              selectedType === "dine_in" ? "ring-4 ring-primary shadow-xl" : "hover:shadow-lg"
            }`}
            onClick={() => setSelectedType("dine_in")}
          >
            <CardContent className="flex flex-col items-center justify-center p-12 space-y-6">
              <div className="rounded-full bg-primary/10 p-8">
                <Store className="h-20 w-20 text-primary" />
              </div>
              <h2 className="text-3xl font-bold">Dine In</h2>
              <p className="text-center text-muted-foreground text-lg">Enjoy your meal in our restaurant</p>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-all hover:scale-105 ${
              selectedType === "takeaway" ? "ring-4 ring-accent shadow-xl" : "hover:shadow-lg"
            }`}
            onClick={() => setSelectedType("takeaway")}
          >
            <CardContent className="flex flex-col items-center justify-center p-12 space-y-6">
              <div className="rounded-full bg-accent/10 p-8">
                <Package className="h-20 w-20 text-accent" />
              </div>
              <h2 className="text-3xl font-bold">Takeaway</h2>
              <p className="text-center text-muted-foreground text-lg">Order for pickup and take it with you</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-center">
          <Button size="lg" className="text-xl px-12 py-8 rounded-2xl" disabled={!selectedType} onClick={handleStart}>
            <ShoppingBag className="mr-3 h-6 w-6" />
            Start Ordering
          </Button>
        </div>
      </div>
    </div>
  )
}
