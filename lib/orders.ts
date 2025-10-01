import { createServerSupabaseClient } from "@/lib/supabase-server"
import { createClient } from "@/lib/supabase-client"

import type { Order } from "./types"

export interface CheckoutData {
  shippingAddress: {
    firstName: string
    lastName: string
    address: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  billingAddress: {
    firstName: string
    lastName: string
    address: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  paymentMethod: {
    type: string
    cardNumber?: string
    expiryDate?: string
    cvv?: string
    nameOnCard?: string
  }
}

export async function createOrder(checkoutData: CheckoutData) {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get cart items
  const { data: cartItems, error: cartError } = await supabase
    .from("cart_items")
    .select(`
      *,
      product:products(*)
    `)
    .eq("user_id", user.id)

  if (cartError) {
    throw new Error(`Failed to fetch cart items: ${cartError.message}`)
  }

  if (!cartItems || cartItems.length === 0) {
    throw new Error("Cart is empty")
  }

  // Calculate total
  const totalAmount = cartItems.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity
  }, 0)

  // Add tax (8%)
  const finalTotal = totalAmount * 1.08

  // Create order
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      status: "pending",
      total_amount: finalTotal,
      shipping_address: checkoutData.shippingAddress,
      billing_address: checkoutData.billingAddress,
    })
    .select()
    .single()

  if (orderError) {
    throw new Error(`Failed to create order: ${orderError.message}`)
  }

  // Create order items
  const orderItems = cartItems.map((item) => ({
    order_id: order.id,
    product_id: item.product_id,
    quantity: item.quantity,
    price: item.product?.price || 0,
  }))

  const { error: orderItemsError } = await supabase.from("order_items").insert(orderItems)

  if (orderItemsError) {
    throw new Error(`Failed to create order items: ${orderItemsError.message}`)
  }

  // Clear cart
  const { error: clearCartError } = await supabase.from("cart_items").delete().eq("user_id", user.id)

  if (clearCartError) {
    console.error("Failed to clear cart:", clearCartError)
    // Don't throw error here as order was created successfully
  }

  return order
}

export async function getOrder(orderId: string) {
  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from("orders")
    .select(`
      *,
      order_items:order_items(
        *,
        product:products(*)
      )
    `)
    .eq("id", orderId)
    .single()

  if (error) {
    console.error("Error fetching order:", error)
    return null
  }

  return data as Order
}

export async function getUserOrders(userId: string) {
  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from("orders")
    .select(`
      *,
      order_items:order_items(
        *,
        product:products(*)
      )
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching user orders:", error)
    return []
  }

  return data as Order[]
}

export async function updateOrderStatus(orderId: string, status: string) {
  const supabase = createClient()

  const { data, error } = await supabase.from("orders").update({ status }).eq("id", orderId).select().single()

  if (error) {
    throw new Error(`Failed to update order status: ${error.message}`)
  }

  return data
}
