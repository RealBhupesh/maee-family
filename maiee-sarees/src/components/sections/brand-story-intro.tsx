import React from 'react';
import Link from 'next/link';

const BrandStoryIntro = () => {
  return (
    <section className="py-24 md:py-32 bg-white relative overflow-hidden">
      {/* Decorative background text */}
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none select-none">
        <span className="text-[30vw] font-display italic whitespace-nowrap">Heritage</span>
      </div>

      <div className="container px-4 md:px-8 mx-auto relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          <span className="text-gold text-[11px] uppercase tracking-[0.7em] font-sans font-black mb-8 block">
            The Maiee Philosophy
          </span>
            <h2 className="font-display text-5xl md:text-8xl text-maroon mb-10 tracking-tighter leading-[0.85]">
              Drapes that <br />
              <span className="italic pl-12 md:pl-32">Celebrate You</span>
            </h2>
            <div className="w-24 h-px bg-gold/20 mx-auto mb-12" />
            <p className="font-sans text-[18px] md:text-[22px] text-charcoal/70 leading-relaxed mb-14 font-light max-w-4xl mx-auto italic">
              &ldquo;At Maiee, we believe every saree is a vessel for memory. Our collections bridge 
              the gap between ancient loom traditions and modern grace, ensuring that the soul 
              of Indian craftsmanship continues to shine through you.&rdquo;
            </p>
            <Link 
              href="/about" 
              className="group inline-flex flex-col items-center gap-3"
            >
              <span className="text-[11px] font-sans font-black uppercase tracking-[0.5em] text-maroon group-hover:text-gold transition-colors duration-500">
                Discover Our Craft
              </span>
              <div className="w-16 h-px bg-maroon/30 group-hover:w-28 group-hover:bg-gold transition-all duration-700" />
            </Link>
        </div>
      </div>
    </section>
  );
};

export default BrandStoryIntro;
