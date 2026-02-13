"use client"

import Header from '@/components/sections/header';
import Footer from '@/components/sections/footer';
import { useCart } from '@/hooks/use-cart';
import Image from 'next/image';
import Link from 'next/link';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { WhatsAppButton } from '@/components/ui/whatsapp-button';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();

  if (totalItems === 0) {
    return (
      <main className="min-h-screen bg-[#F9F6F1]">
        <Header />
        <div className="container mx-auto px-6 py-32 text-center">
          <div className="max-w-md mx-auto space-y-8">
            <div className="bg-white p-12 border border-[#E0D7CC] space-y-6">
              <ShoppingBag size={64} className="mx-auto text-[#E0D7CC]" />
              <h1 className="text-3xl font-display text-[#600000]">Your bag is empty</h1>
              <p className="text-[#737373]">It seems you haven't added any handwoven treasures yet.</p>
              <Link href="/shop" className="inline-block bg-[#600000] text-white px-10 py-4 font-sans font-bold uppercase tracking-widest hover:bg-[#3C2A21] transition-colors">
                Explore Collections
              </Link>
            </div>
          </div>
        </div>
        <Footer />
        <WhatsAppButton />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F9F6F1]">
      <Header />
      
      <div className="container mx-auto px-6 py-12 lg:py-20">
        <h1 className="text-4xl md:text-5xl font-display text-[#600000] mb-12">Shopping Bag</h1>
        
        <div className="flex flex-col lg:flex-row gap-16">
          {/* Cart Items */}
          <div className="lg:w-2/3 space-y-8">
            {cart.map((item) => (
              <div key={item.id} className="flex flex-col sm:flex-row gap-6 p-6 bg-white border border-[#E0D7CC] relative group">
                <div className="relative w-full sm:w-40 aspect-[4/5] bg-[#F9F6F1] flex-shrink-0">
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                </div>
                
                <div className="flex-grow space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-2xl font-display text-[#600000] pr-8">{item.name}</h3>
                      {item.color && item.color !== 'Default' && (
                        <p className="text-[13px] text-[#737373] mt-1">Color: {item.color}</p>
                      )}
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="text-[#737373] hover:text-[#600000] transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                  
                  <p className="text-lg font-sans text-[#4A4A4A]">₹{item.price.toLocaleString()}</p>
                  
                  <div className="flex items-center space-x-4 pt-4">
                    <div className="flex items-center border border-[#E0D7CC]">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-2 hover:bg-[#F9F6F1] transition-colors"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="w-12 text-center font-sans font-medium">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-2 hover:bg-[#F9F6F1] transition-colors"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:w-1/3">
            <div className="bg-white border border-[#E0D7CC] p-8 space-y-8 sticky top-32">
              <h2 className="text-2xl font-display text-[#600000] border-b border-[#E0D7CC] pb-4 uppercase tracking-widest text-[14px] font-bold">Order Summary</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between text-[#737373]">
                  <span>Subtotal</span>
                  <span>₹{totalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[#737373]">
                  <span>Shipping</span>
                  <span className="text-green-600">Free</span>
                </div>
                <div className="border-t border-[#E0D7CC] pt-4 flex justify-between text-xl font-display text-[#600000]">
                  <span>Total</span>
                  <span>₹{totalPrice.toLocaleString()}</span>
                </div>
              </div>

              <div className="space-y-4">
                <Link 
                  href="/checkout" 
                  className="w-full bg-[#600000] text-white py-5 px-8 font-sans font-bold uppercase tracking-[0.2em] hover:bg-[#3C2A21] transition-colors flex items-center justify-center space-x-3"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight size={18} />
                </Link>
                <p className="text-[12px] text-[#737373] text-center italic">Payment gateway step is currently a placeholder.</p>
              </div>

              <div className="p-4 bg-[#F9F6F1] border border-[#E0D7CC]">
                <p className="text-[13px] text-[#600000] font-sans">
                  <strong>Maiee Promise:</strong> Each piece is meticulously hand-checked and packed with care in a premium muslin bag for heritage preservation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
