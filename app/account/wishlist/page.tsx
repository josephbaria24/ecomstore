"use client"

import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Heart } from "lucide-react"

export default function AccountWishlist() {
  // In a real app, you'd fetch the user's wishlist from the database
  const wishlistItems: any[] = []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Wishlist</h1>
        <p className="text-muted-foreground">Items you've saved for later</p>
      </div>

      {wishlistItems.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">Your wishlist is empty.</p>
            <p className="text-sm text-muted-foreground mb-6">
              Save items you love to your wishlist and come back to them later.
            </p>
            <Button asChild>
              <Link href="/products">Browse Products</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">{/* Wishlist items would be rendered here */}</div>
      )}
    </div>
  )
}
