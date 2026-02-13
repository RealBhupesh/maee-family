import React from 'react';
import Image from 'next/image';

/**
 * StoreHighlight Component
 * 
 * Clones the flagship Mumbai Store feature section with a wide-angle interior photograph 
 * and sophisticated serif typography description.
 */
export default function StoreHighlight() {
  const storeImage = "https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/test-clones/18c5347a-f401-459f-8d3d-ff459f4a5682-tilfi-com/assets/images/Mumbai-Store_1600x-11.jpg";

  return (
    <section className="bg-[#F9F6F1] py-[80px] md:py-[100px] overflow-hidden">
      <div className="container mx-auto px-[30px] max-w-[1440px]">
        {/* Wide-angle Store Image */}
        <div className="relative w-full aspect-[16/9] md:aspect-[21/9] lg:aspect-[2.4/1] mb-[40px] md:mb-[50px]">
          <Image
            src={storeImage}
            alt="Tilfi's Mumbai Store Interior"
            fill
            className="object-cover"
            sizes="100vw"
            priority
          />
        </div>

        {/* Sophisticated Description Area */}
        <div className="max-w-[800px] mx-auto text-center">
          <h2 className="font-display text-[28px] md:text-[32px] text-[#600000] mb-[20px] font-normal tracking-wide">
            Tilfi's Mumbai Store
          </h2>
          
          <p className="font-body text-[16px] md:text-[18px] leading-[1.6] text-[#4A4A4A] font-light max-w-[720px] mx-auto">
            Nestled in the heart of Ballard Estate, Tilfi's flagship store in Mumbai offers a tactile journey 
            into the finest Banarasi weaves, embodying the spirit of Indian artistry at its most elevated.
          </p>

          {/* Optional: Subtle divider or spacing element consistency */}
          <div className="mt-[40px] flex justify-center">
            <a 
              href="#" 
              className="font-label text-[#600000] border-b border-[#600000] pb-1 hover:text-[#D4AF37] hover:border-[#D4AF37] transition-colors duration-300 tracking-[0.1em]"
            >
              VISIT US
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}