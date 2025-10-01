"use client"

import { redirect } from "next/navigation"
import { createAdminClient, createProduct } from "@/lib/admin"
import { ProductForm } from "@/components/admin/product-form"

async function getCategories() {
  const supabase = await createAdminClient()
  const { data } = await supabase.from("categories").select("*").order("name")
  return data || []
}

export default async function NewProduct() {
  const categories = await getCategories()

  async function handleSubmit(data: any) {
    "use server"
    await createProduct(data)
    redirect("/admin/products")
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Create Product</h2>
        <p className="text-muted-foreground">Add a new product to your catalog</p>
      </div>

      <ProductForm categories={categories} onSubmit={handleSubmit} />
    </div>
  )
}
