import React from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * WomenswearSlider Component
 * 
 * A pixel-perfect clone of the womenswear section featuring:
 * - Airy lifestyle photography on the left
 * - Minimalist text card with "Explore" button on the right
 * - Responsive layout with specific padding and typography from design system
 */
const WomenswearSlider = () => {
  return (
    <section className="relative w-full overflow-hidden bg-[#F9F6F1] py-20 lg:py-32">
      <div className="container mx-auto px-[30px] max-w-[1440px]">
        <div className="relative flex flex-col lg:flex-row items-center justify-between">
          
          {/* Main Visual Content Area */}
          <div className="relative w-full lg:w-[100%] flex flex-col lg:flex-row items-center">
            
            {/* Image Section - Left oriented with large-scale lifestyle photography */}
            <div className="relative w-full lg:w-[65%] aspect-[3/4] lg:aspect-[16/10] overflow-hidden">
              <Image
                src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/test-clones/18c5347a-f401-459f-8d3d-ff459f4a5682-tilfi-com/assets/images/Womenswear-Banner_1600x-12.jpg"
                alt="Elegant Womenswear Collection"
                fill
                className="object-cover transition-transform duration-700 ease-out hover:scale-105"
                priority
              />
            </div>

            {/* Content Card - Minimalist overlay/side card */}
            <div className="mt-8 lg:mt-0 lg:absolute lg:right-[10%] lg:z-10 bg-white/0 lg:bg-transparent text-center lg:text-left max-w-sm">
              <div className="space-y-4 lg:space-y-6">
                <div>
                  <h2 className="font-display text-[32px] lg:text-[42px] leading-[1.2] text-[#600000] mb-2 font-medium tracking-wide">
                    Womenswear
                  </h2>
                  <p className="font-body text-[18px] text-[#4A4A4A] leading-[1.6] italic">
                    Elegant silhouettes and timeless textiles
                  </p>
                </div>
                
                <div className="pt-2">
                  <a 
                    href="/collections/womenswear" 
                    className="inline-block w-full lg:w-auto bg-[#D4AF37] hover:bg-[#600000] text-white px-16 py-4 transition-colors duration-300 uppercase tracking-[0.2em] text-[12px] font-sans font-medium"
                  >
                    Explore
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Slider Pagination Dots - Functional visual placeholder */}
          <div className="absolute bottom-[-40px] left-1/2 -translate-x-1/2 flex space-x-3">
            <button 
              className="w-2.5 h-2.5 rounded-full bg-[#600000]" 
              aria-label="Go to slide 1"
            />
            <button 
              className="w-2.5 h-2.5 rounded-full bg-[#E0D7CC]" 
              aria-label="Go to slide 2"
            />
          </div>

          {/* Navigation Arrows */}
          <button 
            className="hidden lg:flex absolute left-[-60px] top-1/2 -translate-y-1/2 w-12 h-12 items-center justify-center rounded-full border border-[#E0D7CC] text-[#737373] hover:text-[#600000] hover:border-[#600000] transition-all"
            aria-label="Previous slide"
          >
            <ChevronLeft size={20} strokeWidth={1.5} />
          </button>
          <button 
            className="hidden lg:flex absolute right-[-60px] top-1/2 -translate-y-1/2 w-12 h-12 items-center justify-center rounded-full border border-[#E0D7CC] text-[#737373] hover:text-[#600000] hover:border-[#600000] transition-all"
            aria-label="Next slide"
          >
            <ChevronRight size={20} strokeWidth={1.5} />
          </button>

        </div>
      </div>

      {/* Subtle bottom border to separate from next storytelling section */}
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-[#E0D7CC]/30" />
    </section>
  );
};

export default WomenswearSlider;