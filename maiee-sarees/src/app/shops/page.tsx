"use client"

import React from 'react';
import Header from '@/components/sections/header';
import Footer from '@/components/sections/footer';
import Image from 'next/image';
import { MapPin, Phone, Clock, Navigation, ExternalLink } from 'lucide-react';
import { WhatsAppButton } from '@/components/ui/whatsapp-button';
import { STORE_CONTACT } from '@/lib/store-config';

const shops = [
    {
      city: 'Thane',
      name: 'Maiee Silks Flagship Store',
      address: STORE_CONTACT.address,
      phone: STORE_CONTACT.phoneDisplay,
      hours: '10:30 AM - 8:30 PM',
      image: '/images/banners/contact-banner.jpg',
      mapLink: 'https://maps.google.com/?q=20A%20Lodha%20Boulevard%20Majiwada%20Thane%20Maharashtra%20400601'
    }
];

export default function ShopsPage() {
  return (
    <main className="min-h-screen bg-ivory">
      <Header />
      
      {/* Hero Section */}
      <section className="relative py-24 md:py-32 bg-maroon overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20rem] font-display text-white italic whitespace-nowrap">Presence</div>
        </div>
        <div className="container mx-auto px-4 md:px-8 relative z-10 text-center">
          <span className="text-gold text-[11px] uppercase tracking-[0.6em] font-sans font-black mb-6 block">
            The Maiee Experience
          </span>
          <h1 className="text-5xl md:text-7xl font-display text-white mb-8 tracking-tighter">
            Visit Our <span className="italic text-gold">Stores</span>
          </h1>
          <div className="w-20 h-px bg-gold/30 mx-auto" />
        </div>
      </section>

      <div className="container mx-auto px-4 md:px-8 py-24 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {shops.map((shop, idx) => (
            <div key={idx} className="bg-white border border-gold/10 group overflow-hidden rounded-[2rem] shadow-sm hover:shadow-premium transition-all duration-700">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image 
                  src={shop.image} 
                  alt={shop.name} 
                  fill 
                  className="object-cover transition-transform duration-[2s] group-hover:scale-110"
                />
                <div className="absolute top-6 left-6 bg-maroon text-white px-5 py-2 font-sans font-black uppercase tracking-widest text-[10px] rounded-full shadow-xl border border-gold/20">
                  {shop.city}
                </div>
              </div>
              <div className="p-10 space-y-8">
                <div className="space-y-6">
                  <h2 className="text-3xl font-display text-maroon leading-tight">{shop.name}</h2>
                  <div className="space-y-4">
                    <div className="flex items-start gap-4 text-charcoal/70">
                      <MapPin size={18} className="text-gold flex-shrink-0 mt-1" />
                      <p className="font-sans text-[15px] leading-relaxed">{shop.address}</p>
                    </div>
                    <div className="flex items-center gap-4 text-charcoal/70">
                      <Phone size={18} className="text-gold flex-shrink-0" />
                      <p className="font-sans text-[15px]">{shop.phone}</p>
                    </div>
                    <div className="flex items-center gap-4 text-charcoal/70">
                      <Clock size={18} className="text-gold flex-shrink-0" />
                      <p className="font-sans text-[15px]">{shop.hours}</p>
                    </div>
                  </div>
                </div>
                <div className="pt-6 border-t border-gold/5">
                  <a 
                    href={shop.mapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-3 w-full border border-maroon text-maroon py-5 font-sans font-bold uppercase tracking-widest text-[11px] hover:bg-maroon hover:text-white transition-all duration-500 rounded-full group/btn"
                  >
                    <Navigation size={16} className="group-hover/btn:-translate-y-1 group-hover/btn:translate-x-1 transition-transform" />
                    Get Directions
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Studio Visit Note */}
        <section className="mt-32 max-w-4xl mx-auto bg-charcoal p-12 md:p-20 rounded-[4rem] text-center text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <span className="text-gold text-[10px] uppercase tracking-[0.5em] font-sans font-black mb-6 block relative z-10">
            Personal Shopping
          </span>
          <h2 className="text-4xl md:text-5xl font-display mb-8 relative z-10">Private <span className="italic">Viewing</span></h2>
          <p className="text-white/60 font-sans text-lg leading-relaxed font-light mb-12 relative z-10">
            To ensure a dedicated experience, we invite you to book a private viewing session at any of our studios. 
            Our stylists will curate a collection based on your preferences.
          </p>
          <a 
            href="/contact"
            className="inline-flex items-center gap-4 bg-gold text-charcoal px-12 py-6 rounded-full font-sans font-bold uppercase tracking-widest text-[12px] hover:bg-white transition-all duration-500 shadow-2xl relative z-10"
          >
            Schedule a Visit
            <ExternalLink size={18} />
          </a>
        </section>
      </div>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
