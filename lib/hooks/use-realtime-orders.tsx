"use client"

import { createBrowserClient } from "@/lib/supabase/client"
import type { Order } from "@/lib/types"
import { useEffect, useState } from "react"

export function useRealtimeOrders(storeId: string) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createBrowserClient()

  useEffect(() => {
    // Initial fetch
    const fetchOrders = async () => {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          order_items (
            *,
            product:products (*)
          ),
          customer:customers (*)
        `)
        .eq("store_id", storeId)
        .in("status", ["pending", "preparing", "ready"])
        .order("created_at", { ascending: true })

      if (error) {
        console.error("[v0] Error fetching orders:", error)
      } else {
        setOrders(data || [])
      }
      setLoading(false)
    }

    fetchOrders()

    // Subscribe to real-time changes
    const channel = supabase
      .channel("kitchen-orders")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `store_id=eq.${storeId}`,
        },
        async (payload) => {
          console.log("[v0] Order change:", payload)

          if (payload.eventType === "INSERT") {
            // Fetch full order with relations
            const { data } = await supabase
              .from("orders")
              .select(`
                *,
                order_items (
                  *,
                  product:products (*)
                ),
                customer:customers (*)
              `)
              .eq("id", payload.new.id)
              .single()

            if (data) {
              setOrders((prev) => [...prev, data])
              // Play notification sound
              try {
                const audio = new Audio("/notification.mp3")
                audio.play().catch(() => {
                  // Fallback to beep if audio file not found
                  const beep = new Audio(
                    "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUKnk77RgGwU7k9n0yXkqBSR2yO/ekkALFF+16OyrWBUIR6Hh8r1sIQUrgc7y2Ik2CBtpvfDknE4MDlCp5O+0YBsFO5PZ9Ml5KgUkdsjv3pJACxRftejsq1gVCEeh4fK9bCEFK4HO8tmJNggbab3w5JxODA5QqeTvtGAbBTuT2fTJeSoFJHbI796SQAsUX7Xo7KtYFQhHoeHyvWwhBSuBzvLZiTYIG2m98OScTgwOUKnk77RgGwU7k9n0yXkqBSR2yO/ekkALFF+16OyrWBUIR6Hh8r1sIQUrgc7y2Yk2CBtpvfDknE4MDlCp5O+0YBsFO5PZ9Ml5KgUkdsjv3pJACxRftejsq1gVCEeh4fK9bCEFK4HO8tmJNggbab3w5JxODA5QqeTvtGAbBTuT2fTJeSoFJHbI796SQAsUX7Xo7KtYFQhHoeHyvWwhBSuBzvLZiTYIG2m98OScTgwOUKnk77RgGwU7k9n0yXkqBSR2yO/ekkALFF+16OyrWBUIR6Hh8r1sIQUrgc7y2Yk2CBtpvfDknE4MDlCp5O+0YBsFO5PZ9Ml5KgUkdsjv3pJACxRftejsq1gVCEeh4fK9bCEFK4HO8tmJNggbab3w5JxODA5QqeTvtGAbBTuT2fTJeSoFJHbI796SQAsUX7Xo7KtYFQhHoeHyvWwhBSuBzvLZiTYIG2m98OScTgwOUKnk77RgGwU7k9n0yXkqBSR2yO/ekkALFF+16OyrWBUIR6Hh8r1sIQUrgc7y2Yk2CBtpvfDknE4MDlCp5O+0YBsFO5PZ9Ml5KgUkdsjv3pJACxRftejsq1gVCEeh4fK9bCEFK4HO8tmJNggbab3w5JxODA5QqeTvtGAbBQ==",
                  )
                  beep.play()
                })
              } catch (e) {
                console.log("[v0] Audio notification failed")
              }
            }
          } else if (payload.eventType === "UPDATE") {
            setOrders((prev) =>
              prev.map((order) => (order.id === payload.new.id ? { ...order, ...payload.new } : order)),
            )

            // Remove if status changed to completed/cancelled
            if (["completed", "cancelled"].includes(payload.new.status)) {
              setOrders((prev) => prev.filter((order) => order.id !== payload.new.id))
            }
          } else if (payload.eventType === "DELETE") {
            setOrders((prev) => prev.filter((order) => order.id !== payload.old.id))
          }
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [storeId, supabase])

  return { orders, loading }
}
