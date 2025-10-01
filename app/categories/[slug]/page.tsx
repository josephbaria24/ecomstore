import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { getCategory, getProducts } from "@/lib/products"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductGrid } from "@/components/product-grid"
import Link from "next/link"
import Image from "next/image"

interface CategoryPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string }>
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params   // ✅ await it
  const category = await getCategory(slug)

  if (!category) {
    return {
      title: "Category Not Found",
      description: "The requested category could not be found.",
    }
  }

  return {
    title: `${category.name} - Shop ${category.name} Products`,
    description:
      category.description ||
      `Shop the best ${category.name.toLowerCase()} products at great prices. Free shipping on orders over $50.`,
    keywords: [category.name, "shop", "buy online", "ecommerce", "products"],
    openGraph: {
      title: `${category.name} - Shop ${category.name} Products`,
      description:
        category.description || `Shop the best ${category.name.toLowerCase()} products at great prices.`,
      images: category.image_url
        ? [
            {
              url: category.image_url,
              width: 800,
              height: 600,
              alt: category.name,
            },
          ]
        : [],
      type: "website",
    },
  }
}


export async function generateStaticParams() {
  // In a real app, you'd fetch categories from your database
  const categories = [{ slug: "electronics" }, { slug: "clothing" }, { slug: "home-garden" }, { slug: "sports" }]

  return categories.map((category) => ({
    slug: category.slug,
  }))
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params   // ✅
  const { page } = await searchParams  // ✅ if you need pagination later

  const [category, products] = await Promise.all([
    getCategory(slug),
    getProducts({ category: slug }),
  ])

  if (!category) {
    notFound()
  }

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.name,
    description: category.description,
    url: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/categories/${category.slug}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.map((product, index) => ({
        "@type": "Product",
        position: index + 1,
        name: product.name,
        url: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/products/${product.slug}`,
        image: product.image_url,
        offers: {
          "@type": "Offer",
          price: product.price,
          priceCurrency: "USD",
        },
      })),
    },
  }

  return (
    <div className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-8" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <span>/</span>
          <Link href="/categories" className="hover:text-foreground">
            Categories
          </Link>
          <span>/</span>
          <span className="text-foreground">{category.name}</span>
        </nav>

        {/* Category Header */}
        <div className="text-center mb-12">
          {category.image_url && (
            <div className="w-32 h-32 mx-auto mb-6 rounded-full overflow-hidden">
              <Image
                src={category.image_url || "/placeholder.svg"}
                alt={category.name}
                width={128}
                height={128}
                className="w-full h-full object-cover"
                priority  // ✅ now valid
              />
            </div>
          )}
          <h1 className="text-4xl font-bold mb-4">{category.name}</h1>
          {category.description && (
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">{category.description}</p>
          )}
        </div>

        {/* Products */}
        <div className="mb-6">
          <p className="text-muted-foreground">
            Showing {products.length} products in {category.name}
          </p>
        </div>

        <ProductGrid products={products} />
      </main>

      <Footer />
    </div>
  )
}
