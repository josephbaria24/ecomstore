import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import type { Product, Order, Profile } from "./types"

export async function createAdminClient() {
  const cookieStore = await cookies()

  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value
      },
    },
  })
}

export async function getProducts(): Promise<Product[]> {
  const supabase = await createAdminClient()

  const { data, error } = await supabase
    .from("products")
    .select(`
      *,
      categories (
        id,
        name,
        slug
      )
    `)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export async function getOrders(): Promise<Order[]> {
  const supabase = await createAdminClient()

  const { data, error } = await supabase
    .from("orders")
    .select(`
      *,
      profiles (
        id,
        full_name,
        email
      ),
      order_items (
        id,
        quantity,
        price,
        products (
          id,
          name,
          image_url
        )
      )
    `)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export async function getUsers(): Promise<Profile[]> {
  const supabase = await createAdminClient()

  const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export async function updateOrderStatus(orderId: string, status: string) {
  const supabase = await createAdminClient()

  const { error } = await supabase
    .from("orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", orderId)

  if (error) throw error
}

export async function createProduct(product: Omit<Product, "id" | "created_at" | "updated_at">) {
  const supabase = await createAdminClient()

  const { data, error } = await supabase.from("products").insert([product]).select().single()

  if (error) throw error
  return data
}

export async function updateProduct(id: string, updates: Partial<Product>) {
  const supabase = await createAdminClient()

  const { data, error } = await supabase
    .from("products")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteProduct(id: string) {
  const supabase = await createAdminClient()

  const { error } = await supabase.from("products").delete().eq("id", id)

  if (error) throw error
}
