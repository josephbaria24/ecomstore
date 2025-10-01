import { Suspense } from "react"
import { getProducts, getCategories } from "@/lib/products"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductGrid } from "@/components/product-grid"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Filter, SlidersHorizontal } from "lucide-react"
import Link from "next/link"

interface ProductsPageProps {
  searchParams: Promise<{
    category?: string
    search?: string
    page?: string
  }>
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  // ✅ Await searchParams here
  const params = await searchParams

  const page = Number.parseInt(params.page || "1")
  const limit = 12
  const offset = (page - 1) * limit

  const [products, categories] = await Promise.all([
    getProducts({
      category: params.category ?? undefined,
      search: params.search ?? undefined,
      limit,
      offset,
    }),
    getCategories(),
  ])

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">
            {params.category ? `${params.category} Products` : "All Products"}
          </h1>
          {params.search && <p className="text-muted-foreground">Search results for "{params.search}"</p>}
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:w-64 shrink-0">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <SlidersHorizontal className="h-5 w-5" />
                  <h2 className="font-semibold">Filters</h2>
                </div>

                {/* Categories Filter */}
                <div className="space-y-3">
                  <h3 className="font-medium text-sm">Categories</h3>
                  <div className="space-y-2">
                    <Link href="/products">
                      <Badge
                        variant={!params.category ? "default" : "outline"}
                        className="w-full justify-start cursor-pointer hover:bg-primary hover:text-primary-foreground"
                      >
                        All Products
                      </Badge>
                    </Link>
                    {categories.map((category) => (
                      <Link key={category.id} href={`/products?category=${category.slug}`}>
                        <Badge
                          variant={params.category === category.slug ? "default" : "outline"}
                          className="w-full justify-start cursor-pointer hover:bg-primary hover:text-primary-foreground"
                        >
                          {category.name}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <p className="text-muted-foreground">Showing {products.length} products</p>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Sort by
                </Button>
              </div>
            </div>

            <Suspense fallback={<div>Loading products...</div>}>
              <ProductGrid products={products} />
            </Suspense>

            {/* Pagination */}
            {products.length === limit && (
              <div className="flex justify-center mt-8">
                <Button variant="outline" asChild>
                  <Link
                    href={`/products?page=${page + 1}${params.category ? `&category=${params.category}` : ""}${params.search ? `&search=${params.search}` : ""}`}
                  >
                    Load More
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
