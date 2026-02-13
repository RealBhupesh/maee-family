import Header from "@/components/sections/header";
import Footer from "@/components/sections/footer";
import { notFound } from "next/navigation";
import { RefreshCcw, ShieldCheck, Truck } from "lucide-react";
import ProductActions from "@/components/sections/product-actions";
import ProductGallery from "@/components/sections/product-gallery";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { fetchCatalogProducts, getProductBySlug } from "@/lib/catalog";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const products = await fetchCatalogProducts();
  const product = getProductBySlug(products, slug);

  if (!product) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-ivory">
      <Header />

      <div className="container mx-auto max-w-[1440px] px-4 py-12 md:px-8 lg:py-20">
        <div className="flex flex-col gap-12 lg:flex-row lg:gap-16">
          <div className="lg:w-[58%]">
            <ProductGallery images={product.images} name={product.name} />
          </div>

          <div className="space-y-10 lg:w-[42%] lg:sticky lg:top-28 lg:h-fit">
            <div className="space-y-4">
              <span className="block text-[12px] font-bold uppercase tracking-[0.25em] text-gold">Maiee Handloom</span>
              <h1 className="text-4xl font-display italic leading-tight text-maroon md:text-5xl">{product.name}</h1>
              <div className="flex flex-wrap items-center gap-4">
                <p className="text-3xl text-maroon">₹{product.price.toLocaleString("en-IN")}</p>
                <span className="text-[13px] italic text-charcoal/55">Price inclusive of all taxes</span>
              </div>
              <p className="text-[14px] leading-relaxed text-charcoal/75">{product.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-border/60 bg-white p-4">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/45">Fabric</p>
                <p className="text-[14px] font-semibold text-charcoal">{product.fabric}</p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-white p-4">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/45">Type</p>
                <p className="text-[14px] font-semibold text-charcoal">{product.type}</p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-white p-4">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/45">Availability</p>
                <p className="text-[14px] font-semibold text-charcoal">
                  {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                </p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-white p-4">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/45">Delivery</p>
                <p className="text-[14px] font-semibold text-charcoal">Check by pincode below</p>
              </div>
            </div>

            <ProductActions product={product} />

            <div className="space-y-5 border-t border-border pt-6">
              <div className="flex items-start gap-4">
                <div className="rounded-full bg-white p-3 text-maroon shadow-sm">
                  <Truck size={18} />
                </div>
                <div>
                  <h4 className="text-[12px] font-bold uppercase tracking-[0.18em] text-charcoal">Shipping</h4>
                  <p className="mt-1 text-[14px] text-charcoal/65">
                    Dispatch in 2-4 business days. Complimentary shipping above ₹5,000.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="rounded-full bg-white p-3 text-maroon shadow-sm">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <h4 className="text-[12px] font-bold uppercase tracking-[0.18em] text-charcoal">Authenticity</h4>
                  <p className="mt-1 text-[14px] text-charcoal/65">Handloom quality checks completed before dispatch.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="rounded-full bg-white p-3 text-maroon shadow-sm">
                  <RefreshCcw size={18} />
                </div>
                <div>
                  <h4 className="text-[12px] font-bold uppercase tracking-[0.18em] text-charcoal">Care</h4>
                  <p className="mt-1 text-[14px] text-charcoal/65">
                    Dry clean recommended. Store folded in muslin away from moisture.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
