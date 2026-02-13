import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fetchCatalogProducts, getFeaturedHeritageProducts } from "@/lib/catalog";

export default async function FeaturedCollection() {
  const products = await fetchCatalogProducts();
  const heritageProducts = getFeaturedHeritageProducts(products, 4);

  return (
    <section className="relative bg-white py-24 md:py-32">
      <div className="container mx-auto px-4 md:px-8">
        <div className="mb-16 flex flex-col items-start justify-between gap-8 md:mb-20 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="mb-6 block text-[10px] font-black uppercase tracking-[0.5em] text-gold">
              Curated Selection
            </span>
            <h2 className="mb-6 text-5xl font-display tracking-tighter text-maroon md:text-7xl">
              The Heritage <span className="italic">Edit</span>
            </h2>
            <p className="max-w-xl text-[17px] font-light leading-relaxed text-charcoal/70">
              Banarasi and Kanjivaram heirlooms, selected for timeless drapes and wedding-season elegance.
            </p>
          </div>

          <Link
            href="/collections"
            className="group inline-flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.3em] text-maroon transition-colors hover:text-gold"
          >
            <span>View All Creations</span>
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-2" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 md:gap-10">
          {heritageProducts.map((product) => (
            <Link key={product.id} href={`/product/${product.slug}`} className="group block">
              <div className="relative mb-6 aspect-[3/4.5] overflow-hidden rounded-[2rem] bg-[#FDFBF9] shadow-premium transition-all duration-700 group-hover:shadow-premium-hover">
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                />
                <div className="absolute left-5 top-5 rounded-full border border-gold/30 bg-maroon/90 px-4 py-2 text-[9px] font-black uppercase tracking-[0.2em] text-white">
                  {product.fabric}
                </div>
              </div>

              <div className="text-center">
                <h3 className="mb-2 text-xl font-display text-charcoal transition-colors duration-500 group-hover:text-maroon">
                  {product.name}
                </h3>
                <p className="text-[15px] font-black text-maroon">
                  ₹{Number(product.price).toLocaleString("en-IN")}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
