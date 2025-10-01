import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getOrders } from "@/lib/admin"
import { Eye } from "lucide-react"
import Link from "next/link"

export default async function AdminOrders() {
  const orders = await getOrders()

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "default"
      case "processing":
        return "secondary"
      case "shipped":
        return "outline"
      case "cancelled":
        return "destructive"
      default:
        return "secondary"
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Orders</h2>
        <p className="text-muted-foreground">Manage customer orders</p>
      </div>

      <div className="grid gap-4">
        {orders.map((order) => (
          <Card key={order.id}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="flex items-center space-x-4">
                    <h3 className="text-lg font-semibold">Order #{order.id.slice(0, 8)}</h3>
                    <Badge variant={getStatusColor(order.status)}>{order.status}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <p>Customer: {order.profiles?.full_name || "Guest"}</p>
                    <p>Email: {order.profiles?.email}</p>
                    <p>Date: {new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right space-y-2">
                  <div className="text-2xl font-bold">${Number(order.total_amount).toFixed(2)}</div>
                  <div className="text-sm text-muted-foreground">{order.order_items?.length || 0} items</div>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/admin/orders/${order.id}`}>
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
