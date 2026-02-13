"use client";

import Header from "@/components/sections/header";
import Footer from "@/components/sections/footer";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

const collections = [
  {
    title: "Pure Silk Sarees",
    description: "Rich silk drapes crafted for heirloom wardrobes.",
    image: "/images/categories/silk-sarees.jpg",
    href: "/collections/pure-silk",
    className: "md:col-span-2 md:row-span-2",
  },
  {
    title: "Banarasi",
    description: "Traditional Banarasi zari with modern finishing.",
    image: "/images/categories/banarasi.jpg",
    href: "/collections/banarasi",
    className: "md:col-span-1 md:row-span-2",
  },
  {
    title: "Office Essentials",
    description: "Everyday sarees for polished professional styling.",
    image: "/images/categories/office-essentials.jpg",
    href: "/collections/office-sarees",
    className: "md:col-span-1 md:row-span-1",
  },
  {
    title: "Kanjivaram Sarees",
    description: "Temple borders and wedding-ready silks.",
    image: "/images/categories/kanjivaram.jpg",
    href: "/collections/kanjivaram",
    className: "md:col-span-1 md:row-span-1",
  },
  {
    title: "Party Favourites",
    description: "Statement drapes for celebrations and evenings.",
    image: "/images/categories/party-favourites.jpg",
    href: "/collections/party-sarees",
    className: "md:col-span-4 md:row-span-1",
  },
];

export default function CollectionsPage() {
  return (
    <main className="min-h-screen bg-ivory">
      <Header />

      <section className="border-b border-border bg-white/70 py-14">
        <div className="container mx-auto px-4 text-center md:px-8">
          <span className="mb-5 block text-[10px] font-black uppercase tracking-[0.4em] text-maroon/70">
            Curated Categories
          </span>
          <h1 className="text-4xl font-display text-maroon md:text-5xl">All Collections</h1>
          <p className="mx-auto mt-4 max-w-2xl text-[15px] text-charcoal/65">
            Discover sarees by weaving tradition, fabric richness, and styling purpose.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 gap-6 auto-rows-[260px] md:grid-cols-4 md:auto-rows-[230px]">
            {collections.map((collection) => (
              <Link
                key={collection.title}
                href={collection.href}
                className={`${collection.className} group relative overflow-hidden rounded-3xl border border-border/20 shadow-premium transition-all duration-700 hover:shadow-premium-hover`}
              >
                <Image
                  src={collection.image}
                  alt={collection.title}
                  fill
                  className="object-cover transition-transform duration-[1400ms] group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-8">
                  <h2 className="mb-2 text-2xl font-display text-white md:text-3xl">{collection.title}</h2>
                  <div className="flex items-center justify-between gap-6">
                    <p className="max-w-sm text-[13px] leading-relaxed text-white/80">{collection.description}</p>
                    <ArrowRight
                      size={18}
                      className="shrink-0 text-white transition-transform duration-500 group-hover:translate-x-1"
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
