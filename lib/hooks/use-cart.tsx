"use client"

import { create } from "zustand"
import type { CartItem, Product, Addon } from "@/lib/types"

interface CartStore {
  items: CartItem[]
  addItem: (product: Product, quantity?: number, addons?: Addon[], instructions?: string) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  getTotalItems: () => number
  getSubtotal: () => number
  getTax: () => number
  getTotal: () => number
}

export const useCart = create<CartStore>((set, get) => ({
  items: [],

  addItem: (product, quantity = 1, addons = [], instructions) => {
    set((state) => {
      const existingItem = state.items.find(
        (item) => item.product.id === product.id && JSON.stringify(item.addons) === JSON.stringify(addons),
      )

      if (existingItem) {
        return {
          items: state.items.map((item) =>
            item.product.id === product.id && JSON.stringify(item.addons) === JSON.stringify(addons)
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          ),
        }
      }

      return {
        items: [...state.items, { product, quantity, addons, special_instructions: instructions }],
      }
    })
  },

  removeItem: (productId) => {
    set((state) => ({
      items: state.items.filter((item) => item.product.id !== productId),
    }))
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId)
      return
    }

    set((state) => ({
      items: state.items.map((item) => (item.product.id === productId ? { ...item, quantity } : item)),
    }))
  },

  clearCart: () => set({ items: [] }),

  getTotalItems: () => {
    return get().items.reduce((total, item) => total + item.quantity, 0)
  },

  getSubtotal: () => {
    return get().items.reduce((total, item) => {
      const itemPrice = item.product.base_price
      const addonsPrice = item.addons.reduce((sum, addon) => sum + addon.price, 0)
      return total + (itemPrice + addonsPrice) * item.quantity
    }, 0)
  },

  getTax: () => {
    const subtotal = get().getSubtotal()
    return subtotal * 0.05 // 5% GST
  },

  getTotal: () => {
    return get().getSubtotal() + get().getTax()
  },
}))
