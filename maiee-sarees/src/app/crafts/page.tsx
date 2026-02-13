"use client"

import React from 'react';
import Header from '@/components/sections/header';
import Footer from '@/components/sections/footer';
import Image from 'next/image';
import { WhatsAppButton } from '@/components/ui/whatsapp-button';

const crafts = [
  {
    title: 'The Art of Zari',
    description: 'Our weavers use pure gold and silver threads to create intricate motifs that have adorned royalty for centuries.',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=1200'
  },
  {
    title: 'Hand-Painted Kalamkari',
    description: 'Each piece tells a story through hand-painted mythological motifs using natural dyes and bamboo pens.',
    image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=1200'
  },
  {
    title: 'Block Printing Heritage',
    description: 'The rhythmic sound of wooden blocks meeting fabric echoes our commitment to traditional hand-printing techniques.',
    image: 'https://images.unsplash.com/photo-1563200022-79010373c242?q=80&w=1200'
  }
];

export default function CraftsPage() {
  return (
    <main className="min-h-screen bg-[#F9F6F1]">
      <Header />
      
      <div className="container mx-auto px-6 py-20">
        <div className="max-w-6xl mx-auto space-y-24">
          <div className="text-center space-y-6">
            <h1 className="text-6xl font-display text-[#600000]">The Crafts</h1>
            <p className="text-[#737373] italic text-xl max-w-2xl mx-auto">Honoring the patient hands that weave history into every thread</p>
          </div>

          <div className="space-y-32">
            {crafts.map((craft, idx) => (
              <div key={idx} className={`flex flex-col ${idx % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} items-center gap-16`}>
                <div className="md:w-1/2 relative aspect-[4/5] w-full border border-[#E0D7CC]">
                  <Image src={craft.image} alt={craft.title} fill className="object-cover" />
                </div>
                <div className="md:w-1/2 space-y-8 text-center md:text-left">
                  <h2 className="text-4xl font-display text-[#600000]">{craft.title}</h2>
                  <p className="text-[#4A4A4A] text-lg font-body leading-relaxed">{craft.description}</p>
                  <div className="pt-4">
                    <button className="text-[#600000] font-sans font-bold uppercase tracking-widest text-[12px] border-b border-[#600000] pb-1">Read the full story</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
