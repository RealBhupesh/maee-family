"use client";

import NextImage from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Search, Heart, ShoppingBag, Menu, X, ChevronDown } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { cn } from "@/lib/utils";
import { COLLECTION_LINKS } from "@/lib/store-config";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function HeaderIcon({
  href,
  label,
  children,
  count,
}: {
  href: string;
  label: string;
  children: ReactNode;
  count?: number;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="relative inline-flex size-10 items-center justify-center rounded-full text-charcoal transition-colors hover:bg-maroon/5 hover:text-maroon"
    >
      {children}
      {!!count && count > 0 && (
        <span className="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-maroon px-1 text-[9px] font-bold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { totalItems } = useCart();
  const { wishlist } = useWishlist();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isCollectionActive = pathname.startsWith("/collections") || pathname.startsWith("/shop");

  return (
    <header className="sticky top-0 z-50 w-full">
      {!scrolled && (
        <div className="bg-maroon px-4 py-2 text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-ivory md:text-[11px]">
            Free Shipping Pan India | Worldwide Delivery Available
          </p>
        </div>
      )}

      <div
        className={cn(
          "border-b transition-all duration-300",
          scrolled ? "border-border/50 bg-white/90 backdrop-blur-xl py-3" : "border-border bg-ivory py-4",
        )}
      >
        <div className="container mx-auto flex items-center justify-between gap-4 px-4 md:px-8">
          <Link href="/" className="flex items-center">
            <NextImage
              src="/images/brand/logo.png"
              alt="Maiee"
              width={150}
              height={56}
              className="h-10 w-auto object-contain md:h-12"
              priority
            />
          </Link>

          <div className="hidden items-center gap-3 md:flex">
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  "flex items-center rounded-full px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.2em] transition-colors",
                  isCollectionActive ? "bg-maroon/5 text-maroon" : "text-charcoal hover:bg-maroon/5 hover:text-maroon",
                )}
              >
                Collections
                <ChevronDown size={14} className="ml-1" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="min-w-[230px] rounded-xl border-border/60 py-2">
                <DropdownMenuItem asChild>
                  <Link
                    href="/collections"
                    className="px-4 py-2 text-[12px] font-medium uppercase tracking-[0.15em]"
                  >
                    All Collections
                  </Link>
                </DropdownMenuItem>
                {COLLECTION_LINKS.map((item) => (
                  <DropdownMenuItem key={item.slug} asChild>
                    <Link
                      href={item.href}
                      className="px-4 py-2 text-[12px] font-medium uppercase tracking-[0.15em]"
                    >
                      {item.label}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Link
              href="/about"
              className={cn(
                "rounded-full px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.2em] transition-colors",
                pathname === "/about" ? "bg-maroon/5 text-maroon" : "text-charcoal hover:bg-maroon/5 hover:text-maroon",
              )}
            >
              About
            </Link>
            <Link
              href="/contact"
              className={cn(
                "rounded-full px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.2em] transition-colors",
                pathname === "/contact"
                  ? "bg-maroon/5 text-maroon"
                  : "text-charcoal hover:bg-maroon/5 hover:text-maroon",
              )}
            >
              Contact
            </Link>
            <Link
              href="/admin"
              className={cn(
                "rounded-full px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.2em] transition-colors",
                pathname === "/admin"
                  ? "bg-maroon/5 text-maroon"
                  : "text-charcoal hover:bg-maroon/5 hover:text-maroon",
              )}
            >
              Admin
            </Link>

            <div className="ml-2 flex items-center border-l border-border/60 pl-3">
              <HeaderIcon href="/search" label="Search products">
                <Search size={18} strokeWidth={1.8} />
              </HeaderIcon>
              <HeaderIcon href="/wishlist" label="Wishlist" count={wishlist.length}>
                <Heart size={18} strokeWidth={1.8} />
              </HeaderIcon>
              <HeaderIcon href="/cart" label="Cart" count={totalItems}>
                <ShoppingBag size={18} strokeWidth={1.8} />
              </HeaderIcon>
            </div>
          </div>

          <div className="flex items-center md:hidden">
            <HeaderIcon href="/search" label="Search products">
              <Search size={20} strokeWidth={1.8} />
            </HeaderIcon>
            <HeaderIcon href="/wishlist" label="Wishlist" count={wishlist.length}>
              <Heart size={20} strokeWidth={1.8} />
            </HeaderIcon>
            <HeaderIcon href="/cart" label="Cart" count={totalItems}>
              <ShoppingBag size={20} strokeWidth={1.8} />
            </HeaderIcon>
            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-full text-charcoal transition-colors hover:bg-maroon/5 hover:text-maroon"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="border-b border-border bg-white shadow-xl md:hidden">
          <nav className="container mx-auto space-y-5 px-4 py-6">
            <div className="space-y-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-charcoal/50">Collections</p>
              <Link
                href="/collections"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block text-[14px] font-medium uppercase tracking-[0.15em] text-charcoal hover:text-maroon"
              >
                All Collections
              </Link>
              {COLLECTION_LINKS.map((item) => (
                <Link
                  key={item.slug}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block text-[14px] font-medium uppercase tracking-[0.15em] text-charcoal hover:text-maroon"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="h-px w-full bg-border/70" />

            <Link
              href="/about"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-[14px] font-semibold uppercase tracking-[0.15em] text-charcoal hover:text-maroon"
            >
              About
            </Link>
            <Link
              href="/contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-[14px] font-semibold uppercase tracking-[0.15em] text-charcoal hover:text-maroon"
            >
              Contact
            </Link>
            <Link
              href="/admin"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-[14px] font-semibold uppercase tracking-[0.15em] text-charcoal hover:text-maroon"
            >
              Admin
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
