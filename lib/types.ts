export interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  compare_at_price: number | null
  category_id: string | null
  image_url: string | null
  images: string[] | null
  inventory_quantity: number
  is_active: boolean
  created_at: string
  updated_at: string
  category?: Category
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  created_at: string
}

export interface CartItem {
  id: string
  user_id: string
  product_id: string
  quantity: number
  created_at: string
  updated_at: string
  product?: Product
}

export interface Address {
  firstName: string
  lastName: string
  address: string
  city: string
  state: string
  zipCode: string
  country: string
}

export interface PaymentMethod {
  cardNumber: string
  nameOnCard: string
  expiryDate: string
  cvv: string
  billingZip: string
}

export interface CheckoutData {
  shippingAddress?: Address
  billingAddress?: Address
  paymentMethod?: PaymentMethod
}

export interface ShippingStepData {
  shippingAddress: Address
  billingAddress?: Address | null
}

export interface BillingStepData {
  billingAddress: Address
}

export interface PaymentStepData {
  paymentMethod: PaymentMethod
}

export interface Order {
  id: string
  user_id: string
  status: string
  total_amount: number
  shipping_address: Address
  billing_address: Address
  created_at: string
  updated_at: string
  order_items?: OrderItem[]
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  quantity: number
  price: number
  created_at: string
  product?: Product
}

export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}
