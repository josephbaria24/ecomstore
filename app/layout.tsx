import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import "./globals.css"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: {
    default: "Modern Ecommerce - Shop the Latest Products",
    template: "%s | Modern Ecommerce",
  },
  description:
    "Discover amazing products at great prices. Shop electronics, fashion, home goods and more with free shipping on orders over $50.",
  keywords: ["ecommerce", "shopping", "electronics", "fashion", "home goods", "online store"],
  authors: [{ name: "Modern Ecommerce" }],
  creator: "Modern Ecommerce",
  publisher: "Modern Ecommerce",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "Modern Ecommerce - Shop the Latest Products",
    description: "Discover amazing products at great prices. Shop electronics, fashion, home goods and more.",
    siteName: "Modern Ecommerce",
  },
  twitter: {
    card: "summary_large_image",
    title: "Modern Ecommerce - Shop the Latest Products",
    description: "Discover amazing products at great prices. Shop electronics, fashion, home goods and more.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
    generator: 'v0.app'
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} antialiased`}>
        <Suspense fallback={null}>
          {children}
          <Analytics />
          <SpeedInsights />
        </Suspense>
      </body>
    </html>
  )
}
