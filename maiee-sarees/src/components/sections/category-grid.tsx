import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const CategoryGrid = () => {
  const categories = [
    {
      title: 'New Arrivals',
      subtitle: 'The latest in handcrafted elegance',
      image: '/images/categories/new-arrivals.jpg',
      link: '/collections/new-arrivals',
      className: 'col-span-2 row-span-1 md:row-span-2',
      badge: 'New Season'
    },
    {
      title: 'Silk Sarees',
      subtitle: 'Lustrous textures and pure grace',
      image: '/images/categories/silk-sarees.jpg',
      link: '/collections/pure-silk',
      className: 'col-span-1 row-span-1 md:col-span-2 md:row-span-1',
    },
    {
      title: 'Kanjivaram Sarees',
      subtitle: 'The queen of silks from the South',
      image: '/images/categories/kanjivaram.jpg',
      link: '/collections/kanjivaram',
      className: 'col-span-1 row-span-2 md:col-span-1 md:row-span-2',
    },
    {
      title: 'Banarasi Sarees',
      subtitle: 'Heritage weaves from Varanasi',
      image: '/images/categories/banarasi.jpg',
      link: '/collections/banarasi',
      className: 'col-span-1 row-span-1 md:col-span-1 md:row-span-2',
      badge: 'Classic'
    },
    {

      title: 'Office Essentials',
      subtitle: 'Sophisticated drapes',
      image: '/images/categories/office-essentials.jpg',
      link: '/collections/office-sarees',
      className: 'col-span-1 row-span-1',
    },
    {
      title: 'Party Favourites',
      subtitle: 'Glimmer and glow',
      image: '/images/categories/party-favourites.jpg',
      link: '/collections/party-sarees',
      className: 'col-span-1 row-span-1',
    },
  ];

  return (
    <section className="py-24 md:py-32 bg-ivory relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8">
          <div className="max-w-2xl">
            <span className="text-gold text-[10px] uppercase tracking-[0.5em] font-sans font-black mb-6 block">
              Curated Collections
            </span>
            <h2 className="text-5xl md:text-8xl font-display text-maroon mb-10 tracking-tighter leading-[0.85]">
              The Art of <br />
              <span className="italic pl-16 md:pl-28">Timeless Weaving</span>
            </h2>
            <div className="w-24 h-px bg-gold/40 mb-10" />
            <p className="text-charcoal/70 font-sans text-[16px] md:text-[18px] leading-relaxed max-w-xl font-light italic">
              Each drape in our collection is a testament to the enduring legacy of Indian craftsmanship, carefully selected for the modern connoisseur.
            </p>
          </div>
          <Link
            href="/shop"
            className="group relative inline-flex items-center gap-6 text-[11px] font-sans font-black uppercase tracking-[0.4em] text-maroon hover:text-gold transition-colors duration-500"
          >
            <span className="relative z-10">Explore All Collections</span>
            <div className="w-12 h-12 rounded-full border border-maroon/20 flex items-center justify-center group-hover:bg-gold group-hover:border-gold transition-all duration-500">
              <ArrowUpRight size={18} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
            </div>
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10 auto-rows-[280px] md:auto-rows-[400px]">
          {categories.map((category, index) => (
            <Link
              key={index}
              href={category.link}
              className={cn(
                "group relative overflow-hidden bg-white rounded-3xl transition-all duration-1000",
                category.className,
                "shadow-premium hover:shadow-premium-hover border border-border/10"
              )}
            >
              {/* Image with Parallax-like effect */}
              <div className="absolute inset-0 z-0">
                <Image
                  src={category.image}
                  alt={category.title}
                  fill
                  className="object-cover transition-transform duration-[2.5s] ease-out group-hover:scale-110"
                  priority={index < 2}
                />
                {/* Complex Overlays for depth */}
                <div className="absolute inset-0 bg-gradient-to-b from-charcoal/30 via-transparent to-charcoal/95 opacity-70 group-hover:opacity-85 transition-opacity duration-1000" />
                <div className="absolute inset-0 bg-maroon/5 mix-blend-multiply opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
              </div>

              {/* Badge Styling */}
              {category.badge && (
                <div className="absolute top-8 left-8 z-20">
                  <div className="px-6 py-3 rounded-full bg-maroon/95 border border-gold/40 text-white text-[10px] font-sans font-bold uppercase tracking-[0.2em] shadow-2xl">
                    {category.badge}
                  </div>
                </div>
              )}

              {/* Content with elegant typography */}
              <div className="absolute inset-0 p-10 md:p-14 flex flex-col justify-end z-10">
                <div className="transform transition-all duration-1000 translate-y-8 group-hover:translate-y-0">
                  <span className="text-gold text-[10px] font-sans font-black uppercase tracking-[0.5em] mb-4 block opacity-0 group-hover:opacity-100 transition-all duration-700 delay-100">
                    Heritage Piece
                  </span>
                  <h3 className="text-white text-4xl md:text-5xl font-display mb-4 tracking-tighter leading-tight">
                    {category.title}
                  </h3>
                  <p className="text-white/80 text-[15px] font-sans max-w-[280px] opacity-0 group-hover:opacity-100 transition-all duration-1000 delay-200 font-light leading-relaxed">
                    {category.subtitle}
                  </p>
                </div>
              </div>

              {/* Sophisticated Hover Glow */}
              <div className="absolute inset-0 rounded-3xl border-2 border-white/0 group-hover:border-white/10 transition-all duration-1000 z-30 pointer-events-none" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryGrid;
