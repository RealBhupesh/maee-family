import type { Metadata } from "next";
import "./globals.css";
import Script from "next/script";
import { Toaster } from 'sonner';

import { CartProvider } from "@/hooks/use-cart";
import { AuthProvider } from "@/hooks/use-auth";
import { WishlistProvider } from "@/hooks/use-wishlist";

export const metadata: Metadata = {
  title: "Maiee | Exquisite Handlooms & Timeless Heritage",
  description: "Premium Indian saree brand inspired by high-end handloom craftsmanship.",
  icons: {
    icon: "https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/project-uploads/18c5347a-f401-459f-8d3d-ff459f4a5682/image-removebg-preview-1767345502302.png?width=64&height=64&resize=contain",
    shortcut: "https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/project-uploads/18c5347a-f401-459f-8d3d-ff459f4a5682/image-removebg-preview-1767345502302.png?width=64&height=64&resize=contain",
    apple: "https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/project-uploads/18c5347a-f401-459f-8d3d-ff459f4a5682/image-removebg-preview-1767345502302.png?width=180&height=180&resize=contain",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased font-body">
        <Script
          id="orchids-browser-logs"
          src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/scripts/orchids-browser-logs.js"
          strategy="afterInteractive"
          data-orchids-project-id="18c5347a-f401-459f-8d3d-ff459f4a5682"
        />
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              {children}
              <Toaster position="top-center" richColors />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
