import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star } from "lucide-react"
import { AddToCartButton } from "./add-to-cart-button"
import type { Product } from "@/lib/types"

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const discountPercentage = product.compare_at_price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden">
      <CardContent className="p-0">
        <Link href={`/products/${product.slug}`}>
          <div className="aspect-square relative overflow-hidden">
            <img
              src={product.image_url || "/placeholder.svg?height=400&width=400"}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            {discountPercentage > 0 && (
              <Badge className="absolute top-2 left-2" variant="destructive">
                -{discountPercentage}%
              </Badge>
            )}
            {product.inventory_quantity <= 5 && product.inventory_quantity > 0 && (
              <Badge className="absolute top-2 right-2" variant="secondary">
                Only {product.inventory_quantity} left
              </Badge>
            )}
            {product.inventory_quantity === 0 && (
              <Badge className="absolute top-2 right-2" variant="outline">
                Out of Stock
              </Badge>
            )}
          </div>
        </Link>

        <div className="p-4">
          <Link href={`/products/${product.slug}`}>
            <h3 className="font-semibold text-lg mb-2 hover:text-primary transition-colors line-clamp-2">
              {product.name}
            </h3>
          </Link>

          {product.category && (
            <Link href={`/categories/${product.category.slug}`}>
              <Badge
                variant="outline"
                className="mb-2 text-xs hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                {product.category.name}
              </Badge>
            </Link>
          )}

          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm ml-1">4.5</span>
            </div>
            <span className="text-sm text-muted-foreground">(24 reviews)</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold">${product.price.toFixed(2)}</span>
              {product.compare_at_price && (
                <span className="text-sm text-muted-foreground line-through">
                  ${product.compare_at_price.toFixed(2)}
                </span>
              )}
            </div>

            <AddToCartButton
              productId={product.id}
              productName={product.name}
              disabled={product.inventory_quantity === 0}
              size="sm"
              className="shrink-0"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
