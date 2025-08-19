import type React from "react"
import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "AquaTech Survey Pro - Modern Fisheries Technology",
  description:
    "Advanced electrofishing depletion survey platform. Streamline aquatic research with precision data collection, real-time analysis, and professional reporting tools.",
  generator: "v0.app",
  manifest: "/manifest.json",
  themeColor: "#0891b2",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "AquaTech Survey Pro",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="antialiased">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="AquaTech Survey Pro" />
      </head>
      <body className="min-h-screen flex flex-col">
        <main className="flex-1">{children}</main>
        <footer className="bg-card/50 backdrop-blur-sm border-t border-border/50 py-6 px-6 mt-auto">
          <div className="max-w-7xl mx-auto text-center">
            <p className="text-sm text-muted-foreground font-medium">Created by Michael Stocklin 2025</p>
          </div>
        </footer>
      </body>
    </html>
  )
}
