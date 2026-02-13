"use client";

import { useEffect, useMemo, useState } from "react";
import type { Dispatch, FormEvent, SetStateAction } from "react";
import Header from "@/components/sections/header";
import Footer from "@/components/sections/footer";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import {
  fetchCatalogProducts,
  filterProducts,
  getFilterOptions,
  sortProducts,
  type CatalogProduct,
} from "@/lib/catalog";
import { ArrowRight, Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { STORE_CONTACT, WHATSAPP_URL } from "@/lib/store-config";

type SortOption = "featured" | "price-low" | "price-high" | "newest";

export default function SearchPage() {
  const router = useRouter();

  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedFabrics, setSelectedFabrics] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [priceRange, setPriceRange] = useState({ min: 0, max: 100000 });
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    let ignore = false;
    async function loadProducts() {
      setLoading(true);
      const items = await fetchCatalogProducts();
      if (!ignore) {
        setProducts(items);
        const options = getFilterOptions(items);
        setPriceRange({ min: options.minPrice, max: options.maxPrice });
        setLoading(false);
      }
    }
    loadProducts();
    return () => { ignore = true; };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const q = new URL(window.location.href).searchParams.get("q") || "";
    setQuery(q);
  }, []);

  const filterOptions = useMemo(() => getFilterOptions(products), [products]);

  const results = useMemo(() => {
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
    setter(current.includes(value) ? current.filter((i) => i !== value) : [...current, value]);
  };

  const activeFilterCount =
    selectedColors.length + selectedFabrics.length + selectedTypes.length +
    (priceRange.min > filterOptions.minPrice || priceRange.max < filterOptions.maxPrice ? 1 : 0);

  const resetFilters = () => {
    setSelectedColors([]);
    setSelectedFabrics([]);
    setSelectedTypes([]);
    setPriceRange({ min: filterOptions.minPrice, max: filterOptions.maxPrice });
    setSortBy("featured");
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    router.replace(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  /* ---------- filter sidebar content (shared desktop & mobile) ---------- */
  const filterContent = (
    <>
      <div className="space-y-6">
        {filterOptions.colors.length > 0 && (
          <div>
            <h4 className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/50">Color</h4>
            <div className="flex flex-wrap gap-2">
              {filterOptions.colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => toggleSelection(color, selectedColors, setSelectedColors)}
                  className={`rounded-full border px-3 py-1.5 text-[12px] font-medium capitalize transition-colors ${
                    selectedColors.includes(color)
                      ? "border-maroon bg-maroon text-white"
                      : "border-border/70 bg-white text-charcoal/70 hover:border-maroon hover:text-maroon"
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>
        )}

        {filterOptions.fabrics.length > 0 && (
          <div>
            <h4 className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/50">Fabric</h4>
            <div className="space-y-2">
              {filterOptions.fabrics.map((fabric) => (
                <label key={fabric} className="flex items-center gap-2.5 text-[13px] text-charcoal/75 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedFabrics.includes(fabric)}
                    onChange={() => toggleSelection(fabric, selectedFabrics, setSelectedFabrics)}
                    className="size-4 rounded border-border/50 text-maroon accent-maroon"
                  />
                  <span className="capitalize">{fabric}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {filterOptions.types.length > 0 && (
          <div>
            <h4 className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/50">Type</h4>
            <div className="space-y-2">
              {filterOptions.types.map((type) => (
                <label key={type} className="flex items-center gap-2.5 text-[13px] text-charcoal/75 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedTypes.includes(type)}
                    onChange={() => toggleSelection(type, selectedTypes, setSelectedTypes)}
                    className="size-4 rounded border-border/50 text-maroon accent-maroon"
                  />
                  <span className="capitalize">{type}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div>
          <h4 className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/50">Price Range</h4>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              value={priceRange.min}
              min={filterOptions.minPrice}
              max={priceRange.max}
              onChange={(e) => setPriceRange((prev) => ({ ...prev, min: Number(e.target.value) || prev.min }))}
              className="h-10 rounded-xl border border-border/60 px-3 text-[13px] outline-none focus:border-maroon"
              placeholder="Min"
            />
            <input
              type="number"
              value={priceRange.max}
              min={priceRange.min}
              max={filterOptions.maxPrice}
              onChange={(e) => setPriceRange((prev) => ({ ...prev, max: Number(e.target.value) || prev.max }))}
              className="h-10 rounded-xl border border-border/60 px-3 text-[13px] outline-none focus:border-maroon"
              placeholder="Max"
            />
          </div>
        </div>
      </div>
    </>
  );

  return (
    <main className="min-h-screen bg-ivory">
      <Header />

      {/* Search hero */}
      <section className="border-b border-border bg-white/80 py-14">
        <div className="container mx-auto px-4 md:px-8">
          <h1 className="mb-8 text-center text-4xl font-display text-maroon md:text-5xl">Search Sarees</h1>
          <form onSubmit={handleSearch} className="mx-auto max-w-2xl">
            <div className="relative">
              <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-charcoal/45" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by product name, color, fabric, or type"
                className="h-14 w-full rounded-full border border-border/70 bg-white pl-12 pr-6 text-[15px] outline-none focus:border-maroon"
              />
            </div>
          </form>
        </div>
      </section>

      {/* Main content */}
      <div className="container mx-auto px-4 py-12 md:px-8 md:py-16">
        <div className="flex flex-col gap-12 lg:flex-row lg:gap-16">

          {/* Desktop filter sidebar */}
          <aside className="hidden space-y-8 lg:block lg:w-[280px]">
            <div className="rounded-2xl border border-border/60 bg-white p-6 shadow-premium">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2 text-maroon">
                  <SlidersHorizontal size={16} />
                  <h3 className="text-[12px] font-bold uppercase tracking-[0.2em]">Filters</h3>
                </div>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/45 hover:text-maroon"
                  >
                    Reset ({activeFilterCount})
                  </button>
                )}
              </div>
              {filterContent}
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

          {/* Product area */}
          <div className="min-w-0 flex-1">
            {/* Toolbar row */}
            <div className="mb-8 flex flex-col gap-4 border-b border-border/40 pb-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                {/* mobile filter toggle */}
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-white px-4 py-2 text-[12px] font-bold uppercase tracking-[0.15em] text-charcoal lg:hidden"
                  onClick={() => setShowMobileFilters(true)}
                >
                  <SlidersHorizontal size={14} />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="inline-flex size-5 items-center justify-center rounded-full bg-maroon text-[10px] text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
                <p className="text-[13px] text-charcoal/55">
                  {loading ? "Loading..." : `${results.length} result${results.length !== 1 ? "s" : ""}`}
                </p>
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-full border border-border/60 bg-white px-5 py-2 text-[13px] outline-none focus:border-maroon"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="newest">Newest First</option>
              </select>
            </div>

            {/* Active filter pills */}
            {activeFilterCount > 0 && (
              <div className="mb-6 flex flex-wrap gap-2">
                {selectedColors.map((c) => (
                  <button
                    key={`c-${c}`}
                    type="button"
                    onClick={() => toggleSelection(c, selectedColors, setSelectedColors)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-maroon/10 px-3 py-1 text-[11px] font-semibold capitalize text-maroon"
                  >
                    {c} <X size={12} />
                  </button>
                ))}
                {selectedFabrics.map((f) => (
                  <button
                    key={`f-${f}`}
                    type="button"
                    onClick={() => toggleSelection(f, selectedFabrics, setSelectedFabrics)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gold/10 px-3 py-1 text-[11px] font-semibold capitalize text-charcoal"
                  >
                    {f} <X size={12} />
                  </button>
                ))}
                {selectedTypes.map((t) => (
                  <button
                    key={`t-${t}`}
                    type="button"
                    onClick={() => toggleSelection(t, selectedTypes, setSelectedTypes)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-teal/10 px-3 py-1 text-[11px] font-semibold capitalize text-teal"
                  >
                    {t} <X size={12} />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[11px] font-bold uppercase tracking-[0.15em] text-charcoal/45 hover:text-maroon"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Results grid */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 size={36} className="animate-spin text-maroon" />
                <p className="mt-3 text-charcoal/60">Searching collection...</p>
              </div>
            ) : results.length === 0 ? (
              <div className="rounded-2xl border border-border/60 bg-white p-10 text-center text-charcoal/65">
                No matching sarees found. Try adjusting your filters or search term.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-6 md:grid-cols-3 md:gap-8">
                {results.map((product) => (
                  <Link key={product.id} href={`/product/${product.slug}`} className="group">
                    <div className="relative mb-4 aspect-[3/4] overflow-hidden rounded-2xl bg-muted shadow-premium transition-all duration-700 group-hover:shadow-premium-hover">
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 50vw, 33vw"
                        className="object-cover transition-transform duration-1000 group-hover:scale-105"
                      />
                      <div className="absolute left-3 top-3 rounded-full border border-white/50 bg-white/90 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-maroon">
                        {product.fabric}
                      </div>
                      {product.stock <= 0 && (
                        <div className="absolute inset-0 flex items-center justify-center bg-charcoal/40 backdrop-blur-[2px]">
                          <span className="rounded-full bg-white/95 px-5 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-maroon">
                            Sold Out
                          </span>
                        </div>
                      )}
                    </div>
                    <h2 className="text-[15px] font-display leading-tight text-charcoal transition-colors group-hover:text-maroon">
                      {product.name}
                    </h2>
                    <p className="mt-1 text-[14px] font-semibold text-charcoal/80">
                      ₹{product.price.toLocaleString("en-IN")}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <div className="absolute inset-0 bg-charcoal/50" onClick={() => setShowMobileFilters(false)} />
          <div className="absolute inset-y-0 right-0 w-[340px] max-w-full overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2 text-maroon">
                <SlidersHorizontal size={16} />
                <h3 className="text-[13px] font-bold uppercase tracking-[0.2em]">Filters</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowMobileFilters(false)}
                className="inline-flex size-8 items-center justify-center rounded-full text-charcoal hover:bg-muted"
              >
                <X size={18} />
              </button>
            </div>
            {filterContent}
            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="flex-1 rounded-full border border-border/70 py-3 text-[12px] font-bold uppercase tracking-[0.15em] text-charcoal"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setShowMobileFilters(false)}
                className="flex-1 rounded-full bg-maroon py-3 text-[12px] font-bold uppercase tracking-[0.15em] text-white"
              >
                Apply ({results.length})
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
