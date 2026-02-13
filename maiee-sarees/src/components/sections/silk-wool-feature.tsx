import React from 'react';
import Image from 'next/image';

const SilkWoolFeature = () => {
  return (
    <section className="bg-[#F9F6F1] py-[80px] md:py-[100px] overflow-hidden">
      <div className="container px-[30px] mx-auto max-w-[1440px]">
        {/* Editorial Heading Section */}
        <div className="text-center mb-[60px]">
          <h2 className="font-display italic text-[24px] md:text-[28px] text-[#4A4A4A] leading-[1.4] mb-[15px] font-normal">
            &quot;Handwoven stories written in eternal Banaras&quot;
          </h2>
          <p className="font-display text-[14px] md:text-[16px] text-[#737373] tracking-[0.05em] font-light italic">
            Each Tilfi piece has been made by the hands of a dedicated, trained artisan, with skills passed down through generations.
          </p>
        </div>

        {/* Three-Column Image Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-[20px] mb-[60px]">
          <div className="aspect-[4/5] relative overflow-hidden">
            <Image
              src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/test-clones/18c5347a-f401-459f-8d3d-ff459f4a5682-tilfi-com/assets/images/5silknwool-3square_1600x-6.jpg"
              alt="Silk and Wool Collection Detail 1"
              fill
              className="object-cover transition-transform duration-700 ease-out hover:scale-105"
            />
          </div>
          <div className="aspect-[4/5] relative overflow-hidden">
            <Image
              src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/test-clones/18c5347a-f401-459f-8d3d-ff459f4a5682-tilfi-com/assets/images/4silknwool-3square_1600x-7.jpg"
              alt="Silk and Wool Collection Detail 2"
              fill
              className="object-cover transition-transform duration-700 ease-out hover:scale-105"
            />
          </div>
          <div className="aspect-[4/5] relative overflow-hidden">
            <Image
              src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/test-clones/18c5347a-f401-459f-8d3d-ff459f4a5682-tilfi-com/assets/images/3silknwool-3square_1600x-8.jpg"
              alt="Silk and Wool Collection Detail 3"
              fill
              className="object-cover transition-transform duration-700 ease-out hover:scale-105"
            />
          </div>
        </div>

        {/* Collection Story */}
        <div className="max-w-[800px] mx-auto text-center mb-[60px]">
          <h2 className="font-display text-[32px] md:text-[40px] text-[#600000] mb-[20px] font-medium tracking-[0.02em]">
            Silk & Wool
          </h2>
          <p className="font-body text-[16px] md:text-[18px] text-[#4A4A4A] leading-[1.6] mb-[25px]">
            A new material language emerges as Silk’s clarity and Pashmina’s warmth are interlaced through deliberate design.
          </p>
          <a
            href="/collections/silk-wool"
            className="inline-block font-sans text-[12px] tracking-[0.2em] uppercase text-[#600000] border-b border-[#600000] pb-[2px] transition-colors hover:text-[#D4AF37] hover:border-[#D4AF37]"
          >
            DISCOVER
          </a>
        </div>

        {/* Video Feature */}
        <div className="max-w-[640px] mx-auto">
          <div className="relative aspect-video bg-black/5">
            <video
              className="w-full h-full object-cover"
              controls
              muted
              playsInline
              preload="metadata"
            >
              <source
                src="https://cdn.shopify.com/videos/c/o/v/2e2f1a204f544ec3914b59a040af10fd.mp4"
                type="video/mp4"
              />
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SilkWoolFeature;