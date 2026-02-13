import React from 'react';
import Link from 'next/link';
import { WHATSAPP_URL } from '@/lib/store-config';

const StoreVisitCard = () => {
  const backgroundImage = "https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/project-uploads/18c5347a-f401-459f-8d3d-ff459f4a5682/IMG_20260103_131503-resized-1768033612080.jpg?width=8000&height=8000&resize=contain";

  return (
    <section 
      className="relative w-full h-[600px] md:h-[700px] overflow-hidden flex items-center justify-center text-center"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <div className="container relative z-10 px-4 md:px-0">
        <div className="max-w-2xl mx-auto flex flex-col items-center">
          <span className="text-gold text-[11px] uppercase tracking-[0.5em] font-sans font-black mb-6 block">
            The Maiee Experience
          </span>
          <h2 className="text-white text-4xl md:text-5xl font-display mb-6 tracking-tight">
            Visit Our <span className="italic text-gold">Stores</span>
          </h2>
          <p className="text-white/80 mb-12 max-w-lg leading-relaxed font-sans text-lg font-light">
            Book your appointment to experience Maiee&apos;s exquisite handwoven art in an intimate boutique setting.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 w-full justify-center items-stretch">
            <Link 
              href="/shops"
              className="bg-white text-charcoal px-12 py-4 uppercase tracking-[0.15em] font-sans text-[13px] font-bold transition-all duration-300 hover:bg-gold hover:text-white flex items-center justify-center min-w-[220px] rounded-full shadow-xl"
            >
              View All Stores
            </Link>
            <a 
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-transparent border-2 border-white text-white px-12 py-4 uppercase tracking-[0.15em] font-sans text-[13px] font-bold transition-all duration-300 hover:bg-white hover:text-charcoal flex items-center justify-center min-w-[220px] rounded-full"
            >
              Book on WhatsApp
            </a>
          </div>
        </div>
      </div>

      <div className="absolute inset-0 bg-black/10 z-0"></div>
    </section>
  );
};

export default StoreVisitCard;
