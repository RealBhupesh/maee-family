"use client"

import React, { useState } from 'react';
import Header from '@/components/sections/header';
import Footer from '@/components/sections/footer';
import { Search, Truck, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';
import { WhatsAppButton } from '@/components/ui/whatsapp-button';
import { getDeliveryTimeline } from '@/lib/api';

export default function TrackingPage() {
  const [orderId, setOrderId] = useState('');
  const [trackingData, setTrackingData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [trackingError, setTrackingError] = useState('');

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const id = new URL(window.location.href).searchParams.get('order') || '';
    setOrderId(id);
  }, []);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim()) return;
    setLoading(true);
    setTrackingError('');

    getDeliveryTimeline(orderId.trim())
      .then((response) => {
        const timeline = response.data.timeline || [];
        setTrackingData({
          id: orderId.trim(),
          status: response.data.currentStatus || 'PROCESSING',
          estimatedDelivery: new Date(response.data.estimatedDelivery).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          }),
          steps: timeline.map((item) => ({
            status: item.status.replace(/_/g, ' '),
            date: new Date(item.time).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
            completed: true,
          })),
        });
      })
      .catch(() => {
        setTrackingData(null);
        setTrackingError('Unable to fetch tracking details for this order. Please verify the Order ID.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <main className="min-h-screen bg-ivory">
      <Header />
      
      {/* Hero Section */}
      <section className="relative py-24 md:py-32 bg-maroon overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20rem] font-display text-white italic whitespace-nowrap">Journey</div>
        </div>
        <div className="container mx-auto px-4 md:px-8 relative z-10 text-center">
          <span className="text-gold text-[11px] uppercase tracking-[0.6em] font-sans font-black mb-6 block">
            Real-time Logistics
          </span>
          <h1 className="text-5xl md:text-7xl font-display text-white mb-8 tracking-tighter">
            Trace Your <span className="italic text-gold">Order</span>
          </h1>
          <div className="w-20 h-px bg-gold/30 mx-auto" />
        </div>
      </section>

      <div className="container mx-auto px-4 md:px-8 py-24 max-w-4xl">
        <div className="bg-white border border-gold/10 p-10 md:p-16 rounded-[3rem] shadow-sm space-y-12">
          <div className="text-center space-y-4">
            <p className="text-charcoal/60 font-sans text-lg font-light leading-relaxed">
              Enter your unique Order ID to follow the journey of your handwoven masterpiece from our heritage loom to your doorstep.
            </p>
          </div>

          <form onSubmit={handleTrack} className="flex flex-col md:flex-row gap-6">
            <div className="flex-1 relative">
              <input 
                type="text" 
                placeholder="Order ID (e.g. MAI-XXXXX)" 
                className="w-full bg-ivory/50 border border-gold/10 p-6 pl-14 font-sans text-maroon rounded-2xl outline-none focus:border-maroon transition-all duration-500 placeholder:text-charcoal/30"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                required
              />
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gold" size={20} />
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="bg-maroon text-white px-12 py-6 rounded-2xl font-sans font-bold uppercase tracking-widest text-[12px] hover:bg-charcoal transition-all duration-500 shadow-xl disabled:opacity-50"
            >
              {loading ? 'Locating...' : 'Trace Order'}
            </button>
          </form>

          {trackingError ? (
            <p className="text-center text-sm text-red-600">{trackingError}</p>
          ) : null}

          {trackingData ? (
            <div className="pt-12 border-t border-gold/10 space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-ivory/30 p-8 rounded-3xl border border-gold/5">
                <div className="space-y-2">
                  <p className="text-[10px] uppercase tracking-[0.3em] font-black text-gold">Current Status</p>
                  <p className="text-3xl font-display text-maroon flex items-center gap-3">
                    <Truck size={24} />
                    {trackingData.status}
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] uppercase tracking-[0.3em] font-black text-gold">Anticipated Delivery</p>
                  <p className="text-3xl font-display text-maroon">{trackingData.estimatedDelivery}</p>
                </div>
              </div>

              <div className="relative space-y-10 pl-10 before:absolute before:left-[19px] before:top-3 before:bottom-3 before:w-px before:bg-gold/20">
                {trackingData.steps.map((step: any, idx: number) => (
                  <div key={idx} className="relative group">
                    <div className={`absolute -left-[32px] w-5 h-5 rounded-full border-4 border-white shadow-sm ${step.completed ? 'bg-maroon' : 'bg-gold/20'} z-10 transition-colors duration-500`} />
                    <div className="flex justify-between items-center group-hover:translate-x-2 transition-transform duration-500">
                      <div>
                        <p className={`font-sans font-black uppercase tracking-widest text-[13px] mb-1 ${step.completed ? 'text-maroon' : 'text-charcoal/30'}`}>
                          {step.status}
                        </p>
                        <p className="text-[11px] font-sans text-charcoal/40 uppercase tracking-wider">{step.date}</p>
                      </div>
                      {step.completed && <CheckCircle2 size={18} className="text-gold" />}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
             <div className="pt-12 border-t border-gold/5 text-center">
                <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-gold/5 border border-gold/10">
                   <ShieldCheck size={16} className="text-gold" />
                   <span className="text-[11px] font-sans font-bold uppercase tracking-widest text-maroon">Insured Global Logistics</span>
                </div>
             </div>
          )}
        </div>

        {/* Assistance Note */}
        <div className="mt-20 text-center">
           <p className="text-charcoal/50 font-sans text-[15px] mb-6 font-light">Having trouble with your tracking?</p>
           <a 
            href="/contact" 
            className="inline-flex items-center gap-4 text-maroon font-sans font-bold uppercase tracking-[0.4em] text-[11px] hover:text-gold transition-colors"
          >
            Contact Logistics Support
            <ArrowRight size={16} />
          </a>
        </div>
      </div>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
