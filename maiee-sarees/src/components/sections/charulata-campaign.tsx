import React from 'react';
import Image from 'next/image';

const CharulataCampaign = () => {
  // Asset path from the provided assets list
  const campaignImage = "https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/test-clones/18c5347a-f401-459f-8d3d-ff459f4a5682-tilfi-com/assets/images/Website-2000px-squarecharulata_1600x-15.jpg";

  return (
    <section className="bg-[#F9F6F1] py-[80px] md:py-[100px] overflow-hidden">
      <div className="container mx-auto px-[30px] max-w-[1440px]">
        <div className="flex flex-col md:flex-row items-center justify-between gap-12 md:gap-0">
          
          {/* Left Column: Descriptive Narrative Text */}
          <div className="w-full md:w-[45%] flex flex-col items-center md:items-start text-center md:text-left">
            <h2 className="font-display text-[32px] md:text-[36px] text-[#600000] mb-6 leading-[1.2]">
              Charulata
            </h2>
            
            <div className="max-w-[480px]">
              <p className="font-body text-[18px] text-[#4A4A4A] leading-[1.8] mb-8">
                Satyajit Ray&apos;s Charulata is an exquisite story of a woman finding her voice. 
                Captivated by the visual elegance and fluidity of Ray&apos;s cinema, this season, 
                Charu&apos;s home is our mise-en-scène. Charu wears our heritage classics - 
                many pieces in this collection have been recreated from vintage, heirloom sarees.
              </p>
            </div>

            <div className="flex flex-col items-center md:items-start">
              <a 
                href="/collections/charulata" 
                className="font-sans text-[12px] tracking-[0.2em] uppercase text-[#4A4A4A] border-b border-[#4A4A4A] pb-1 hover:text-[#600000] hover:border-[#600000] transition-colors duration-300 mb-8"
              >
                Discover
              </a>
              
              {/* Pagination Dots Indicator */}
              <div className="flex gap-3 justify-center md:justify-start">
                <span className="w-2 h-2 rounded-full bg-[#E0D7CC]"></span>
                <span className="w-2 h-2 rounded-full bg-[#4A4A4A]"></span>
              </div>
            </div>
          </div>

          {/* Right Column: Captivating Portrait */}
          <div className="w-full md:w-[50%] relative">
            <div className="aspect-[4/5] md:aspect-[3/4] relative overflow-hidden group">
              <Image
                src={campaignImage}
                alt="Charulata campaign highlighting vintage saree aesthetics"
                fill
                priority
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
};

export default CharulataCampaign;