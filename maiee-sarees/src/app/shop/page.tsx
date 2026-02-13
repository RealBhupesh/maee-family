"use client";

import { useEffect, useMemo, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import Header from "@/components/sections/header";
import Footer from "@/components/sections/footer";
import Image from "next/image";
import Link from "next/link";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import {
  fetchCatalogProducts,
  filterProducts,
  getFilterOptions,
  sortProducts,
  type CatalogProduct,
} from "@/lib/catalog";
import { ArrowRight, ChevronRight, Loader2, Search, SlidersHorizontal } from "lucide-react";
import { CORE_COLLECTION_LINKS, STORE_CONTACT, WHATSAPP_URL } from "@/lib/store-config";

type SortOption = "featured" | "price-low" | "price-high" | "newest";

const shopBento = [
  {
    href: "/collections/pure-silk",
    title: "Pure Silk Sarees",
    image: "/images/categories/silk-sarees.jpg",
    className: "md:col-span-2 md:row-span-2",
  },
  {
    href: "/collections/banarasi",
    title: "Banarasi",
    image: "/images/categories/banarasi.jpg",
    className: "md:col-span-1 md:row-span-2",
  },
  {
    href: "/collections/office-sarees",
    title: "Office Sarees",
    image: "/images/categories/office-essentials.jpg",
    className: "md:col-span-1 md:row-span-1",
  },
  {
    href: "/collections/kanjivaram",
    title: "Kanjivaram",
    image: "/images/categories/kanjivaram.jpg",
    className: "md:col-span-1 md:row-span-1",
  },
  {
    href: "/collections/party-sarees",
    title: "Party Sarees",
    image: "/images/categories/party-favourites.jpg",
    className: "md:col-span-4 md:row-span-1",
  },
];

export default function ShopPage() {
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedFabrics, setSelectedFabrics] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [priceRange, setPriceRange] = useState({ min: 0, max: 100000 });

  useEffect(() => {
    let ignore = false;

    async function loadProducts() {
      try {
        setLoading(true);
        setError(null);
        const items = await fetchCatalogProducts();
        if (!ignore) {
          setProducts(items);
          const options = getFilterOptions(items);
          setPriceRange({ min: options.minPrice, max: options.maxPrice });
        }
      } catch {
        if (!ignore) {
          setError("Unable to load products right now. Please refresh and try again.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const q = new URL(window.location.href).searchParams.get("q") || "";
    setQuery(q);
  }, []);

  const filterOptions = useMemo(() => getFilterOptions(products), [products]);

  const filteredProducts = useMemo(() => {
    const filtered = filterProducts(products, {
      query,
      colors: selectedColors,
      fabrics: selectedFabrics,
      types: selectedTypes,
      minPrice: priceRange.min,
      maxPrice: priceRange.max,
    });
    return sortProducts(filtered, sortBy);
  }, [products, query, selectedColors, selectedFabrics, selectedTypes, priceRange, sortBy]);

  const toggleSelection = (
    value: string,
    current: string[],
    setter: Dispatch<SetStateAction<string[]>>,
  ) => {
    setter(current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  };

  const resetFilters = () => {
    setQuery("");
    setSelectedColors([]);
    setSelectedFabrics([]);
    setSelectedTypes([]);
    setPriceRange({ min: filterOptions.minPrice, max: filterOptions.maxPrice });
    setSortBy("featured");
  };

  return (
    <main className="min-h-screen bg-ivory">
      <Header />

      <section className="bg-muted/20 py-12 md:py-20">
        <div className="container mx-auto px-4 md:px-8">
          <div className="mb-10 flex items-center gap-3 overflow-x-auto pb-2">
            <Link
              href="/"
              className="text-[12px] uppercase tracking-widest text-charcoal/40 transition-colors hover:text-maroon"
            >
              Home
            </Link>
            <ChevronRight size={14} className="text-charcoal/20" />
            <span className="text-[12px] font-bold uppercase tracking-widest text-maroon">Shop</span>
          </div>

          <div className="grid grid-cols-1 gap-4 auto-rows-[200px] md:grid-cols-4 md:auto-rows-[240px]">
            {shopBento.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className={`${item.className} group relative overflow-hidden rounded-2xl shadow-premium transition-all duration-500 hover:shadow-premium-hover`}
              >
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover transition-transform duration-1000 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7">
                  <h3 className="text-2xl font-display text-white">{item.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12 md:px-8 md:py-20">
        <div className="flex flex-col gap-12 lg:flex-row lg:gap-16">
          <aside className="space-y-8 lg:w-[280px]">
            <div className="rounded-2xl border border-border/60 bg-white p-6 shadow-premium">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2 text-maroon">
                  <SlidersHorizontal size={16} />
                  <h3 className="text-[12px] font-bold uppercase tracking-[0.2em]">Filters</h3>
                </div>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/45 hover:text-maroon"
                >
                  Reset
                </button>
              </div>

              <div className="mb-6 space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/50">Search</label>
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/45" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search by saree name, color, fabric, or type"
                    className="h-10 w-full rounded-full border border-border/60 pl-9 pr-4 text-[14px] outline-none transition-colors focus:border-maroon"
                  />
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/50">Color</h4>
                  <div className="flex flex-wrap gap-2">
                    {filterOptions.colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        aria-pressed={selectedColors.includes(color)}
                        onClick={() => toggleSelection(color, selectedColors, setSelectedColors)}
                        className={`rounded-full border px-3 py-1.5 text-[12px] font-medium capitalize transition-colors ${
                          selectedColors.includes(color)
                            ? "border-maroon bg-maroon text-white"
                            : "border-border/70 text-charcoal/75 hover:border-maroon/50 hover:text-maroon"
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/50">Fabric</h4>
                  <div className="space-y-2">
                    {filterOptions.fabrics.map((fabric) => (
                      <label key={fabric} className="flex items-center gap-2 text-[13px] text-charcoal/75">
                        <input
                          type="checkbox"
                          checked={selectedFabrics.includes(fabric)}
                          onChange={() => toggleSelection(fabric, selectedFabrics, setSelectedFabrics)}
                        />
                        <span>{fabric}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/50">Type</h4>
                  <div className="space-y-2">
                    {filterOptions.types.map((type) => (
                      <label key={type} className="flex items-center gap-2 text-[13px] text-charcoal/75">
                        <input
                          type="checkbox"
                          checked={selectedTypes.includes(type)}
                          onChange={() => toggleSelection(type, selectedTypes, setSelectedTypes)}
                        />
                        <span>{type}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/50">
                    Price Range
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      value={priceRange.min}
                      min={filterOptions.minPrice}
                      max={priceRange.max}
                      onChange={(event) =>
                        setPriceRange((prev) => ({ ...prev, min: Number(event.target.value) || prev.min }))
                      }
                      className="h-10 rounded-xl border border-border/60 px-3 text-[13px] outline-none focus:border-maroon"
                    />
                    <input
                      type="number"
                      value={priceRange.max}
                      min={priceRange.min}
                      max={filterOptions.maxPrice}
                      onChange={(event) =>
                        setPriceRange((prev) => ({ ...prev, max: Number(event.target.value) || prev.max }))
                      }
                      className="h-10 rounded-xl border border-border/60 px-3 text-[13px] outline-none focus:border-maroon"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-maroon p-6 text-ivory shadow-premium">
              <h4 className="mb-3 text-xl font-display">Need Styling Help?</h4>
              <p className="mb-5 text-[14px] leading-relaxed text-ivory/75">
                Chat with our team for personalized recommendations and store availability.
              </p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em]"
              >
                WhatsApp {STORE_CONTACT.phoneDisplay}
                <ArrowRight size={14} />
              </a>
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            <div className="mb-10 flex flex-col gap-4 border-b border-border/40 pb-5 md:flex-row md:items-center md:justify-between">
              <p className="text-[13px] text-charcoal/55">
                {loading ? "Loading products..." : `Showing ${filteredProducts.length} products`}
              </p>
              <div className="flex items-center gap-4">
                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value as SortOption)}
                  className="rounded-full border border-border/60 bg-white px-5 py-2 text-[13px] outline-none focus:border-maroon"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="newest">Newest First</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="mb-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
            )}

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 size={36} className="animate-spin text-maroon" />
                <p className="mt-3 text-charcoal/60">Loading handwoven collection...</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="rounded-2xl border border-border/60 bg-white p-10 text-center text-charcoal/65">
                No products match your current filters.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-6 md:grid-cols-3 md:gap-8">
                {filteredProducts.map((product) => (
                  <Link key={product.id} href={`/product/${product.slug}`} className="group">
                    <div className="relative mb-4 aspect-[3/4.2] overflow-hidden rounded-2xl bg-muted shadow-premium transition-all duration-700 group-hover:shadow-premium-hover">
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 50vw, 33vw"
                        className="object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                      />
                      <div className="absolute left-3 top-3 rounded-full border border-white/50 bg-white/90 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-maroon">
                        {product.fabric}
                      </div>
                    </div>

                    <h3 className="text-[15px] font-display leading-tight text-charcoal transition-colors group-hover:text-maroon md:text-[17px]">
                      {product.name}
                    </h3>
                    <p className="mt-2 text-[14px] font-semibold text-charcoal/85">
                      ₹{product.price.toLocaleString("en-IN")}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <section className="border-t border-border/40 py-10">
        <div className="container mx-auto flex flex-wrap gap-3 px-4 md:px-8">
          {CORE_COLLECTION_LINKS.map((item) => (
            <Link
              key={item.slug}
              href={item.href}
              className="rounded-full border border-border/60 bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.17em] text-charcoal transition-colors hover:border-maroon hover:text-maroon"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
