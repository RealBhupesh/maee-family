"use client"

import React from 'react';
import Header from '@/components/sections/header';
import Footer from '@/components/sections/footer';
import { useWishlist } from '@/hooks/use-wishlist';
import { useCart } from '@/hooks/use-cart';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, Trash2, Heart } from 'lucide-react';
import { toast } from 'sonner';
import { WhatsAppButton } from '@/components/ui/whatsapp-button';

export default function WishlistPage() {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = (item: any) => {
    addToCart({
      ...item,
      quantity: 1
    });
    removeFromWishlist(item.id);
    toast.success(`${item.name} moved to your bag`);
  };

  return (
    <main className="min-h-screen bg-[#F9F6F1]">
      <Header />
      
      <div className="container mx-auto px-6 py-12 lg:py-20">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h1 className="text-5xl font-display text-[#600000]">My Wishlist</h1>
            <p className="text-[#737373] italic">Treasures you've set aside</p>
          </div>

          {wishlist.length === 0 ? (
            <div className="text-center py-20 space-y-8 bg-white border border-[#E0D7CC]">
              <Heart size={64} className="mx-auto text-[#E0D7CC]" />
              <div className="space-y-2">
                <p className="text-2xl font-display text-[#600000]">Your wishlist is empty</p>
                <p className="text-[#737373]">Save your favorite handwoven pieces here.</p>
              </div>
              <Link href="/shop" className="inline-block bg-[#600000] text-white px-10 py-4 font-sans font-bold uppercase tracking-widest hover:bg-[#3C2A21] transition-colors">
                Explore Collections
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {wishlist.map((item) => (
                <div key={item.id} className="bg-white border border-[#E0D7CC] group overflow-hidden flex flex-col">
                  <Link href={`/product/${item.slug}`} className="relative aspect-[4/5] block overflow-hidden">
                    <Image 
                      src={item.image} 
                      alt={item.name} 
                      fill 
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </Link>
                  <div className="p-8 space-y-4 flex-1 flex flex-col">
                    <div className="space-y-1">
                      <h3 className="text-xl font-display text-[#600000]">{item.name}</h3>
                      <p className="text-[#4A4A4A] font-sans">₹{item.price.toLocaleString()}</p>
                    </div>
                    
                    <div className="pt-4 flex flex-col gap-3 mt-auto">
                      <button 
                        onClick={() => handleMoveToCart(item)}
                        className="w-full bg-[#600000] text-white py-4 font-sans font-bold uppercase tracking-widest text-[12px] hover:bg-[#3C2A21] transition-colors flex items-center justify-center space-x-2"
                      >
                        <ShoppingBag size={16} />
                        <span>Add to Bag</span>
                      </button>
                      <button 
                        onClick={() => removeFromWishlist(item.id)}
                        className="w-full border border-[#E0D7CC] text-[#737373] py-4 font-sans font-bold uppercase tracking-widest text-[12px] hover:bg-[#F9F6F1] hover:text-[#600000] transition-colors flex items-center justify-center space-x-2"
                      >
                        <Trash2 size={16} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
