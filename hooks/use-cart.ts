"use client"

import { useState, useEffect } from "react"
import { CartManager } from "@/lib/cart"
import { createClient } from "@/lib/supabase-client"
import type { Product } from "@/lib/types"

interface CartItem {
  productId: string
  quantity: number
  product?: Product
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  const supabase = createClient()

  // Load cart items on mount
  useEffect(() => {
    loadCart()

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user || null)
      loadCart()
    })

    return () => subscription.unsubscribe()
  }, [])

  const loadCart = async () => {
    setIsLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)

      if (user) {
        // Load from database for authenticated users
        const { data } = await supabase
          .from("cart_items")
          .select(`
            *,
            product:products(*)
          `)
          .eq("user_id", user.id)

        if (data) {
          setItems(
            data.map((item) => ({
              productId: item.product_id,
              quantity: item.quantity,
              product: item.product,
            })),
          )
        }
      } else {
        // Load from localStorage for guest users
        const localCart = CartManager.getLocalCart()

        if (localCart.length > 0) {
          // Fetch product details for local cart items
          const productIds = localCart.map((item) => item.productId)
          const { data: products } = await supabase.from("products").select("*").in("id", productIds)

          if (products) {
            setItems(
              localCart.map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
                product: products.find((p) => p.id === item.productId),
              })),
            )
          }
        }
      }
    } catch (error) {
      console.error("Failed to load cart:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const addItem = async (productId: string, quantity = 1) => {
    try {
      if (user) {
        // Add to database for authenticated users
        await supabase.from("cart_items").upsert(
          {
            user_id: user.id,
            product_id: productId,
            quantity,
          },
          {
            onConflict: "user_id,product_id",
            ignoreDuplicates: false,
          },
        )
      } else {
        // Add to localStorage for guest users
        CartManager.addToLocalCart(productId, quantity)
      }

      await loadCart()
    } catch (error) {
      console.error("Failed to add item to cart:", error)
      throw error
    }
  }

  const updateItem = async (productId: string, quantity: number) => {
    try {
      if (user) {
        if (quantity <= 0) {
          await supabase.from("cart_items").delete().eq("user_id", user.id).eq("product_id", productId)
        } else {
          await supabase.from("cart_items").update({ quantity }).eq("user_id", user.id).eq("product_id", productId)
        }
      } else {
        CartManager.updateLocalCartItem(productId, quantity)
      }

      await loadCart()
    } catch (error) {
      console.error("Failed to update cart item:", error)
      throw error
    }
  }

  const removeItem = async (productId: string) => {
    try {
      if (user) {
        await supabase.from("cart_items").delete().eq("user_id", user.id).eq("product_id", productId)
      } else {
        CartManager.removeFromLocalCart(productId)
      }

      await loadCart()
    } catch (error) {
      console.error("Failed to remove item from cart:", error)
      throw error
    }
  }

  const clearCart = async () => {
    try {
      if (user) {
        await supabase.from("cart_items").delete().eq("user_id", user.id)
      } else {
        CartManager.clearLocalCart()
      }

      await loadCart()
    } catch (error) {
      console.error("Failed to clear cart:", error)
      throw error
    }
  }

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = items.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity
  }, 0)

  return {
    items,
    totalItems,
    totalPrice,
    isLoading,
    addItem,
    updateItem,
    removeItem,
    clearCart,
    refreshCart: loadCart,
  }
}
