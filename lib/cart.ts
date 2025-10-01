
import { createClient } from "./supabase-client";
import type { CartItem } from "./types"

// Client-side cart functions for both guest and authenticated users
export class CartManager {
  private static STORAGE_KEY = "ecom_cart"

  // Get cart items from localStorage (for guest users)
  static getLocalCart(): Array<{ productId: string; quantity: number }> {
    if (typeof window === "undefined") return []

    try {
      const cart = localStorage.getItem(this.STORAGE_KEY)
      return cart ? JSON.parse(cart) : []
    } catch {
      return []
    }
  }

  // Save cart to localStorage
  static saveLocalCart(items: Array<{ productId: string; quantity: number }>) {
    if (typeof window === "undefined") return

    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items))
    } catch (error) {
      console.error("Failed to save cart to localStorage:", error)
    }
  }

  // Add item to local cart
  static addToLocalCart(productId: string, quantity = 1) {
    const cart = this.getLocalCart()
    const existingItem = cart.find((item) => item.productId === productId)

    if (existingItem) {
      existingItem.quantity += quantity
    } else {
      cart.push({ productId, quantity })
    }

    this.saveLocalCart(cart)
    return cart
  }

  // Update item quantity in local cart
  static updateLocalCartItem(productId: string, quantity: number) {
    const cart = this.getLocalCart()
    const itemIndex = cart.findIndex((item) => item.productId === productId)

    if (itemIndex >= 0) {
      if (quantity <= 0) {
        cart.splice(itemIndex, 1)
      } else {
        cart[itemIndex]!.quantity = quantity
      }
    }

    this.saveLocalCart(cart)
    return cart
  }

  // Remove item from local cart
  static removeFromLocalCart(productId: string) {
    const cart = this.getLocalCart().filter((item) => item.productId !== productId)
    this.saveLocalCart(cart)
    return cart
  }

  // Clear local cart
  static clearLocalCart() {
    if (typeof window !== "undefined") {
      localStorage.removeItem(this.STORAGE_KEY)
    }
  }

  // Get cart total count
  static getCartCount(): number {
    return this.getLocalCart().reduce((total, item) => total + item.quantity, 0)
  }
}

// Server actions for authenticated users
export async function addToCart(productId: string, quantity = 1) {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    throw new Error("User not authenticated")
  }

  const { data, error } = await supabase
    .from("cart_items")
    .upsert(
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
    .select()

  if (error) {
    throw new Error(`Failed to add to cart: ${error.message}`)
  }

  return data
}

export async function updateCartItem(productId: string, quantity: number) {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    throw new Error("User not authenticated")
  }

  if (quantity <= 0) {
    return removeFromCart(productId)
  }

  const { data, error } = await supabase
    .from("cart_items")
    .update({ quantity })
    .eq("user_id", user.id)
    .eq("product_id", productId)
    .select()

  if (error) {
    throw new Error(`Failed to update cart: ${error.message}`)
  }

  return data
}

export async function removeFromCart(productId: string) {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    throw new Error("User not authenticated")
  }

  const { error } = await supabase.from("cart_items").delete().eq("user_id", user.id).eq("product_id", productId)

  if (error) {
    throw new Error(`Failed to remove from cart: ${error.message}`)
  }
}

export async function getCartItems(): Promise<CartItem[]> {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return []
  }

  const { data, error } = await supabase
    .from("cart_items")
    .select(`
      *,
      product:products(*)
    `)
    .eq("user_id", user.id)

  if (error) {
    console.error("Failed to fetch cart items:", error)
    return []
  }

  return data as CartItem[]
}

export async function clearCart() {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    throw new Error("User not authenticated")
  }

  const { error } = await supabase.from("cart_items").delete().eq("user_id", user.id)

  if (error) {
    throw new Error(`Failed to clear cart: ${error.message}`)
  }
}
