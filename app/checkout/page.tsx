"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ShippingForm } from "@/components/checkout/shipping-form"
import { BillingForm } from "@/components/checkout/billing-form"
import { PaymentForm } from "@/components/checkout/payment-form"
import { OrderSummary } from "@/components/checkout/order-summary"
import { useCart } from "@/hooks/use-cart"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { createOrder } from "@/lib/orders"
import { CheckCircle, Loader2 } from "lucide-react"
import type { CheckoutData, ShippingStepData, BillingStepData, PaymentStepData } from "@/lib/types"

type CheckoutStep = "shipping" | "billing" | "payment" | "review"

interface StepConfig {
  id: CheckoutStep
  label: string
  completed: boolean
}

export default function CheckoutPage() {
  const [currentStep, setCurrentStep] = useState<CheckoutStep>("shipping")
  const [checkoutData, setCheckoutData] = useState<CheckoutData>({})
  const [isProcessing, setIsProcessing] = useState(false)

  const { items, totalPrice, clearCart } = useCart()
  const { isAuthenticated } = useAuth()
  const { toast } = useToast()
  const router = useRouter()

  if (!isAuthenticated) {
    router.push("/auth/login?redirectTo=/checkout")
    return null
  }

  if (items.length === 0) {
    router.push("/cart")
    return null
  }

  const steps: StepConfig[] = [
    { id: "shipping", label: "Shipping", completed: !!checkoutData.shippingAddress },
    { id: "billing", label: "Billing", completed: !!checkoutData.billingAddress },
    { id: "payment", label: "Payment", completed: !!checkoutData.paymentMethod },
    { id: "review", label: "Review", completed: false },
  ]

  const handleShippingComplete = (stepData: ShippingStepData) => {
    setCheckoutData((prev) => ({ ...prev, ...stepData }))

    if (stepData.billingAddress) {
      // Same as shipping, skip billing
      setCurrentStep("payment")
    } else {
      setCurrentStep("billing")
    }
  }

  const handleBillingComplete = (stepData: BillingStepData) => {
    setCheckoutData((prev) => ({ ...prev, ...stepData }))
    setCurrentStep("payment")
  }

  const handlePaymentComplete = (stepData: PaymentStepData) => {
    setCheckoutData((prev) => ({ ...prev, ...stepData }))
    setCurrentStep("review")
  }

  const handlePlaceOrder = async () => {
    setIsProcessing(true)

    try {
      const order = await createOrder(checkoutData)

      toast({
        title: "Order placed successfully!",
        description: `Your order #${order.id.slice(0, 8)} has been placed.`,
      })

      await clearCart()
      router.push(`/account/orders/${order.id}`)
    } catch (error) {
      toast({
        title: "Order failed",
        description: error instanceof Error ? error.message : "Failed to place order. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const tax = totalPrice * 0.08
  const total = totalPrice + tax

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Checkout</h1>

          {/* Progress Steps */}
          <div className="flex items-center gap-4 mb-8">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
                    step.completed
                      ? "bg-primary border-primary text-primary-foreground"
                      : currentStep === step.id
                        ? "border-primary text-primary"
                        : "border-muted-foreground text-muted-foreground"
                  }`}
                >
                  {step.completed ? <CheckCircle className="h-4 w-4" /> : index + 1}
                </div>
                <span
                  className={`ml-2 text-sm ${
                    step.completed || currentStep === step.id ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {step.label}
                </span>
                {index < steps.length - 1 && <div className="w-8 h-px bg-border mx-4" />}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Forms */}
          <div className="lg:col-span-2">
            {currentStep === "shipping" && (
              <ShippingForm onNext={handleShippingComplete} initialData={checkoutData.shippingAddress} />
            )}

            {currentStep === "billing" && (
              <BillingForm
                onNext={handleBillingComplete}
                onBack={() => setCurrentStep("shipping")}
                initialData={checkoutData.billingAddress}
              />
            )}

            {currentStep === "payment" && (
              <PaymentForm
                onNext={handlePaymentComplete}
                onBack={() => setCurrentStep(checkoutData.billingAddress ? "billing" : "shipping")}
                initialData={checkoutData.paymentMethod}
              />
            )}

            {currentStep === "review" &&
              checkoutData.shippingAddress &&
              checkoutData.billingAddress &&
              checkoutData.paymentMethod && (
                <Card>
                  <CardHeader>
                    <CardTitle>Review Your Order</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Shipping Address */}
                    <div>
                      <h3 className="font-semibold mb-2">Shipping Address</h3>
                      <div className="text-sm text-muted-foreground">
                        <p>
                          {checkoutData.shippingAddress.firstName} {checkoutData.shippingAddress.lastName}
                        </p>
                        <p>{checkoutData.shippingAddress.address}</p>
                        <p>
                          {checkoutData.shippingAddress.city}, {checkoutData.shippingAddress.state}{" "}
                          {checkoutData.shippingAddress.zipCode}
                        </p>
                      </div>
                    </div>

                    {/* Billing Address */}
                    <div>
                      <h3 className="font-semibold mb-2">Billing Address</h3>
                      <div className="text-sm text-muted-foreground">
                        <p>
                          {checkoutData.billingAddress.firstName} {checkoutData.billingAddress.lastName}
                        </p>
                        <p>{checkoutData.billingAddress.address}</p>
                        <p>
                          {checkoutData.billingAddress.city}, {checkoutData.billingAddress.state}{" "}
                          {checkoutData.billingAddress.zipCode}
                        </p>
                      </div>
                    </div>

                    {/* Payment Method */}
                    <div>
                      <h3 className="font-semibold mb-2">Payment Method</h3>
                      <div className="text-sm text-muted-foreground">
                        <p>**** **** **** {checkoutData.paymentMethod.cardNumber?.slice(-4)}</p>
                        <p>{checkoutData.paymentMethod.nameOnCard}</p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <Button variant="outline" onClick={() => setCurrentStep("payment")} className="flex-1">
                        Back
                      </Button>
                      <Button onClick={handlePlaceOrder} disabled={isProcessing} className="flex-1">
                        {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Place Order (${total.toFixed(2)})
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <OrderSummary />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
