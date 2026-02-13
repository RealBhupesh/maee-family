"use client"

import React from 'react';
import Header from '@/components/sections/header';
import Footer from '@/components/sections/footer';
import Image from 'next/image';
import { WhatsAppButton } from '@/components/ui/whatsapp-button';

const stories = [
  {
    title: 'The Weavers of Varanasi',
    excerpt: 'Deep in the winding lanes of Banaras, we met the families who have kept the art of silk weaving alive for five generations.',
    date: 'Oct 12, 2023',
    image: 'https://images.unsplash.com/photo-1610030469915-9a88edc1c29a?q=80&w=1200'
  },
  {
    title: 'A Morning in Chanderi',
    excerpt: 'The mist over the Betwa river slowly clears, revealing the rhythmic movement of looms in every household of this historic town.',
    date: 'Sep 28, 2023',
    image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=1200'
  }
];

export default function StoriesPage() {
  return (
    <main className="min-h-screen bg-[#F9F6F1]">
      <Header />
      
      <div className="container mx-auto px-6 py-20">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center space-y-4">
            <h1 className="text-6xl font-display text-[#600000]">Maiee Stories</h1>
            <p className="text-[#737373] italic text-lg">Journeys behind the loom</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
            {stories.map((story, idx) => (
              <div key={idx} className="group space-y-8">
                <div className="relative aspect-[16/9] overflow-hidden border border-[#E0D7CC]">
                  <Image src={story.image} alt={story.title} fill className="object-cover transition-transform duration-1000 group-hover:scale-105" />
                </div>
                <div className="space-y-4">
                  <p className="text-[12px] uppercase tracking-[0.2em] text-[#737373]">{story.date}</p>
                  <h2 className="text-3xl font-display text-[#600000] group-hover:text-[#D4AF37] transition-colors">{story.title}</h2>
                  <p className="text-[#4A4A4A] font-body leading-relaxed">{story.excerpt}</p>
                  <button className="text-[#600000] font-sans font-bold uppercase tracking-widest text-[12px] border-b border-[#600000] pb-1">Keep Reading</button>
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
