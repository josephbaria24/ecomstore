import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { getProduct, getProducts } from "@/lib/products"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { ProductGrid } from "@/components/product-grid"
import { AddToCartButton } from "@/components/add-to-cart-button"
import { Star, Heart, Share2, Truck, Shield, RotateCcw, Minus, Plus } from "lucide-react"
import Link from "next/link"

interface ProductPageProps {
  params: {
    slug: string
  }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = await getProduct(params.slug)

  if (!product) {
    return {
      title: "Product Not Found",
      description: "The requested product could not be found.",
    }
  }

  const discountPercentage = product.compare_at_price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0

  return {
    title: product.name,
    description:
      product.description ||
      `Shop ${product.name} at the best price. ${discountPercentage > 0 ? `Save ${discountPercentage}%!` : ""} Free shipping on orders over $50.`,
    keywords: [product.name, product.category?.name, "buy online", "ecommerce", "shopping"].filter(Boolean),
    openGraph: {
      title: product.name,
      description: product.description || `Shop ${product.name} at the best price.`,
      images: product.image_url
        ? [
            {
              url: product.image_url,
              width: 800,
              height: 600,
              alt: product.name,
            },
          ]
        : [],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description: product.description || `Shop ${product.name} at the best price.`,
      images: product.image_url ? [product.image_url] : [],
    },
  }
}

export async function generateStaticParams() {
  const products = await getProducts({ limit: 100 })

  return products.map((product) => ({
    slug: product.slug,
  }))
}

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await getProduct(params.slug)

  if (!product) {
    notFound()
  }

  // Get related products from the same category
  const relatedProducts = await getProducts({
    category: product.category?.slug,
    limit: 4,
  }).then((products) => products.filter((p) => p.id !== product.id))

  const discountPercentage = product.compare_at_price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.image_url,
    sku: product.id,
    brand: {
      "@type": "Brand",
      name: "Modern Ecommerce",
    },
    category: product.category?.name,
    offers: {
      "@type": "Offer",
      url: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/products/${product.slug}`,
      priceCurrency: "USD",
      price: product.price,
      availability: product.inventory_quantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "Modern Ecommerce",
      },
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.8",
      reviewCount: "127",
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
          <Link href="/products" className="hover:text-foreground">
            Products
          </Link>
          {product.category && (
            <>
              <span>/</span>
              <Link href={`/categories/${product.category.slug}`} className="hover:text-foreground">
                {product.category.name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square relative overflow-hidden rounded-lg border">
              <img
                src={product.image_url || "/placeholder.svg?height=600&width=600"}
                alt={product.name}
                className="w-full h-full object-cover"
                priority
                width={600}
                height={600}
              />
              {discountPercentage > 0 && (
                <Badge className="absolute top-4 left-4" variant="destructive">
                  -{discountPercentage}%
                </Badge>
              )}
            </div>

            {/* Thumbnail Gallery */}
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image, index) => (
                  <div
                    key={index}
                    className="aspect-square relative overflow-hidden rounded border cursor-pointer hover:border-primary"
                  >
                    <img
                      src={image || "/placeholder.svg?height=150&width=150"}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                      width={150}
                      height={150}
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {product.category && (
              <Link href={`/categories/${product.category.slug}`}>
                <Badge variant="outline" className="mb-2 hover:bg-primary hover:text-primary-foreground">
                  {product.category.name}
                </Badge>
              </Link>
            )}
            <h1 className="text-3xl font-bold text-balance mb-4">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center" aria-label="Product rating">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ))}
                <span className="ml-2 text-sm">4.8</span>
              </div>
              <span className="text-sm text-muted-foreground">(127 reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-3xl font-bold">${product.price.toFixed(2)}</span>
              {product.compare_at_price && (
                <span className="text-xl text-muted-foreground line-through">
                  ${product.compare_at_price.toFixed(2)}
                </span>
              )}
              {discountPercentage > 0 && <Badge variant="destructive">Save {discountPercentage}%</Badge>}
            </div>

            {/* Stock Status */}
            <div className="flex items-center gap-2">
              {product.inventory_quantity > 0 ? (
                <>
                  <div className="w-2 h-2 bg-green-500 rounded-full" aria-hidden="true"></div>
                  <span className="text-sm text-green-600">
                    {product.inventory_quantity > 10 ? "In Stock" : `Only ${product.inventory_quantity} left`}
                  </span>
                </>
              ) : (
                <>
                  <div className="w-2 h-2 bg-red-500 rounded-full" aria-hidden="true"></div>
                  <span className="text-sm text-red-600">Out of Stock</span>
                </>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Quantity Selector */}
            <div className="flex items-center gap-4">
              <div className="flex items-center border rounded-lg">
                <Button variant="ghost" size="icon" className="h-10 w-10" aria-label="Decrease quantity">
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="px-4 py-2 min-w-[3rem] text-center">1</span>
                <Button variant="ghost" size="icon" className="h-10 w-10" aria-label="Increase quantity">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <AddToCartButton
                productId={product.id}
                productName={product.name}
                disabled={product.inventory_quantity === 0}
                size="lg"
                className="flex-1"
              />
              <Button variant="outline" size="lg" aria-label="Add to wishlist">
                <Heart className="h-5 w-5 mr-2" />
                Wishlist
              </Button>
              <Button variant="outline" size="lg" aria-label="Share product">
                <Share2 className="h-5 w-5 mr-2" />
                Share
              </Button>
            </div>

            {/* Features */}
            <Card>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="flex items-center gap-3">
                    <Truck className="h-5 w-5 text-primary" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-sm">Free Shipping</p>
                      <p className="text-xs text-muted-foreground">On orders over $50</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <RotateCcw className="h-5 w-5 text-primary" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-sm">Easy Returns</p>
                      <p className="text-xs text-muted-foreground">30-day return policy</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-primary" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-sm">Secure Payment</p>
                      <p className="text-xs text-muted-foreground">SSL encrypted</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section aria-labelledby="related-products-heading">
            <div className="flex items-center justify-between mb-8">
              <h2 id="related-products-heading" className="text-2xl font-bold">
                Related Products
              </h2>
              {product.category && (
                <Button variant="outline" asChild>
                  <Link href={`/categories/${product.category.slug}`}>View All {product.category.name}</Link>
                </Button>
              )}
            </div>
            <ProductGrid products={relatedProducts} />
          </section>
        )}
      </main>

      <Footer />
    </div>
  )
}
