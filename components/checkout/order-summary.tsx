"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/hooks/use-cart"

export function OrderSummary() {
  const { items, totalPrice } = useCart()

  const tax = totalPrice * 0.08
  const shipping = 0 // Free shipping
  const total = totalPrice + tax + shipping

  return (
    <Card className="sticky top-4">
      <CardHeader>
        <CardTitle>Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Items */}
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.productId} className="flex items-center gap-3">
              <div className="w-12 h-12 relative overflow-hidden rounded border">
                <img
                  src={item.product?.image_url || "/placeholder.svg?height=48&width=48"}
                  alt={item.product?.name || "Product"}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{item.product?.name}</p>
                <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
              </div>
              <div className="text-right">
                <p className="font-medium text-sm">${((item.product?.price || 0) * item.quantity).toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>

        <Separator />

        {/* Totals */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Subtotal</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Shipping</span>
            <span className="text-green-600">Free</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Tax</span>
            <span>${tax.toFixed(2)}</span>
          </div>
          <Separator />
          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>

        {/* Benefits */}
        <div className="space-y-2 pt-4">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              Free Shipping
            </Badge>
            <span className="text-xs text-muted-foreground">On all orders</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              30-Day Returns
            </Badge>
            <span className="text-xs text-muted-foreground">Easy returns</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
