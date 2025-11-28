import { ChefHat } from "lucide-react"

export default function KitchenLoading() {
  return (
    <div className="flex h-screen items-center justify-center bg-gradient-to-br from-background to-muted">
      <div className="flex items-center gap-3">
        <ChefHat className="h-8 w-8 animate-pulse text-primary" />
        <p className="text-xl text-muted-foreground">Loading kitchen display...</p>
      </div>
    </div>
  )
}
