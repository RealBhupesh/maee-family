import Header from '@/components/sections/header';
import Footer from '@/components/sections/footer';
import { Truck, Clock, Globe, Package, Phone, Sparkles } from 'lucide-react';
import { WhatsAppButton } from '@/components/ui/whatsapp-button';
import { WHATSAPP_URL } from '@/lib/store-config';

export default function ShippingPage() {
  return (
    <main className="min-h-screen bg-ivory">
      <Header />
      
      {/* Hero Section */}
      <section className="relative py-24 md:py-32 bg-maroon overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20rem] font-display text-white italic whitespace-nowrap">Concierge</div>
        </div>
        <div className="container mx-auto px-4 md:px-8 relative z-10 text-center">
          <span className="text-gold text-[11px] uppercase tracking-[0.6em] font-sans font-black mb-6 block">
            The Maiee Service
          </span>
          <h1 className="text-5xl md:text-7xl font-display text-white mb-8 tracking-tighter">
            Concierge & <span className="italic text-gold">Shipping</span>
          </h1>
          <div className="w-20 h-px bg-gold/30 mx-auto" />
        </div>
      </section>

      <div className="container mx-auto px-4 md:px-8 py-20 max-w-6xl">
        {/* Concierge Section */}
        <section className="mb-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-3 text-gold">
                <Sparkles size={20} />
                <span className="text-[12px] font-sans font-bold uppercase tracking-[0.3em]">Bespoke Service</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-display text-maroon leading-tight">
                Maiee Personal <br /><span className="italic">Concierge</span>
              </h2>
              <p className="text-charcoal/70 font-sans text-lg leading-relaxed font-light">
                Our specialists are available to assist you with personalized styling, 
                gifting advice, and order customization. Experience the warmth of 
                traditional hospitality through our digital concierge.
              </p>
              <div className="pt-6">
                <a 
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-4 bg-maroon text-white px-10 py-5 rounded-full font-sans font-bold uppercase tracking-widest text-[12px] hover:bg-charcoal transition-all duration-500 shadow-xl"
                >
                  <Phone size={18} />
                  Speak with a Specialist
                </a>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6">
              {[
                { title: "Virtual Styling", desc: "Expert advice via video call" },
                { title: "Gift Wrapping", desc: "Signature Maiee packaging" },
                { title: "Custom Blouses", desc: "Tailored to your perfection" },
                { title: "Global Sourcing", desc: "Find specific weave patterns" }
              ].map((item, i) => (
                <div key={i} className="bg-white p-8 border border-gold/10 hover:border-gold/30 transition-colors shadow-sm rounded-2xl">
                  <h3 className="text-maroon font-display text-xl mb-2">{item.title}</h3>
                  <p className="text-charcoal/50 text-sm font-sans">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Shipping Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-24">
          {[
            { icon: <Truck size={28} />, title: 'Complimentary', desc: 'On orders above ₹5,000' },
            { icon: <Clock size={28} />, title: 'Expedited', desc: '3-7 Days across India' },
            { icon: <Globe size={28} />, title: 'Worldwide', desc: 'Curated global delivery' },
            { icon: <Package size={28} />, title: 'Insured', desc: 'Safe & secure handling' }
          ].map((item, index) => (
            <div key={index} className="group text-center p-10 bg-white border border-gold/10 rounded-3xl hover:shadow-premium transition-all duration-700">
              <div className="text-gold mb-6 flex justify-center group-hover:scale-110 transition-transform duration-500">{item.icon}</div>
              <h3 className="text-[14px] font-sans font-black uppercase tracking-widest text-maroon mb-2">{item.title}</h3>
              <p className="text-[12px] font-sans text-charcoal/60 uppercase tracking-wider">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <section className="bg-white p-10 md:p-16 border border-gold/10 rounded-[3rem]">
            <h2 className="text-3xl font-display text-maroon mb-8">Domestic Deliveries</h2>
            <div className="space-y-6">
              <div className="flex justify-between py-4 border-b border-gold/10">
                <span className="font-sans text-[13px] uppercase tracking-widest text-charcoal/60">Order Value</span>
                <span className="font-sans text-[13px] uppercase tracking-widest text-charcoal/60">Shipping Fee</span>
              </div>
              <div className="flex justify-between py-4 border-b border-gold/10">
                <span className="font-display text-xl text-maroon">Above ₹5,000</span>
                <span className="font-sans text-[12px] font-black uppercase tracking-widest text-gold bg-gold/5 px-4 py-1 rounded-full">Complimentary</span>
              </div>
              <div className="flex justify-between py-4">
                <span className="font-display text-xl text-maroon">Standard Orders</span>
                <span className="font-display text-xl text-charcoal/70">₹150</span>
              </div>
              <p className="text-[14px] font-sans text-charcoal/50 leading-relaxed pt-6 italic">
                Our logistics partners ensure that your handwoven treasure reaches you within 3 to 7 business days. 
                Express delivery is available for metropolitan areas upon request.
              </p>
            </div>
          </section>

          <section className="bg-charcoal p-10 md:p-16 rounded-[3rem] text-white">
            <h2 className="text-3xl font-display text-gold mb-8">Global Reach</h2>
            <div className="space-y-8">
              <p className="font-sans text-[16px] text-white/70 leading-relaxed font-light">
                We take pride in sharing Indian heritage with the world. International shipping is calculated 
                at checkout based on destination and weight.
              </p>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <h4 className="text-gold text-[10px] font-black uppercase tracking-[0.3em] mb-3">Western Regions</h4>
                  <p className="text-white/60 text-sm font-sans">USA, UK, Canada <br />7-14 Business Days</p>
                </div>
                <div>
                  <h4 className="text-gold text-[10px] font-black uppercase tracking-[0.3em] mb-3">Asia Pacific</h4>
                  <p className="text-white/60 text-sm font-sans">UAE, Singapore, AU <br />5-10 Business Days</p>
                </div>
              </div>
              <div className="pt-8 border-t border-white/10">
                <p className="text-[13px] font-sans text-white/40 italic">
                  * Customs duties and taxes, if applicable, are to be borne by the recipient at the time of delivery.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
