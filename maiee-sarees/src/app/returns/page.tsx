import Header from '@/components/sections/header';
import Footer from '@/components/sections/footer';
import { RefreshCcw, CheckCircle2, XCircle, AlertCircle, ShieldCheck, ArrowRight } from 'lucide-react';
import { WhatsAppButton } from '@/components/ui/whatsapp-button';

export default function ReturnsPage() {
  return (
    <main className="min-h-screen bg-ivory">
      <Header />
      
      {/* Hero Section */}
      <section className="relative py-24 md:py-32 bg-maroon overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20rem] font-display text-white italic whitespace-nowrap">Exchanges</div>
        </div>
        <div className="container mx-auto px-4 md:px-8 relative z-10 text-center">
          <span className="text-gold text-[11px] uppercase tracking-[0.6em] font-sans font-black mb-6 block">
            Customer Assurance
          </span>
          <h1 className="text-5xl md:text-7xl font-display text-white mb-8 tracking-tighter">
            Returns & <span className="italic text-gold">Exchange</span>
          </h1>
          <div className="w-20 h-px bg-gold/30 mx-auto" />
        </div>
      </section>

      <div className="container mx-auto px-4 md:px-8 py-20 max-w-6xl">
        {/* Policy Overview */}
        <section className="mb-24">
          <div className="bg-white p-12 md:p-20 border border-gold/10 rounded-[3rem] text-center max-w-4xl mx-auto shadow-sm">
            <div className="inline-flex p-5 rounded-full bg-gold/5 text-gold mb-8">
              <RefreshCcw size={40} />
            </div>
            <h2 className="text-3xl md:text-4xl font-display text-maroon mb-6">Our Harmony Guarantee</h2>
            <p className="text-charcoal/70 font-sans text-lg leading-relaxed font-light mb-10">
              At Maiee, we understand that finding the perfect drape is a personal journey. 
              If your selection doesn&apos;t resonate with you, we offer a seamless 7-day 
              return and exchange policy to ensure your complete peace of mind.
            </p>
            <div className="flex flex-wrap justify-center gap-6">
              <div className="flex items-center gap-3 text-maroon font-sans font-bold uppercase tracking-widest text-[12px]">
                <ShieldCheck size={18} className="text-gold" />
                7-Day Returns
              </div>
              <div className="h-4 w-px bg-gold/20 hidden md:block" />
              <div className="flex items-center gap-3 text-maroon font-sans font-bold uppercase tracking-widest text-[12px]">
                <ShieldCheck size={18} className="text-gold" />
                Easy Exchanges
              </div>
              <div className="h-4 w-px bg-gold/20 hidden md:block" />
              <div className="flex items-center gap-3 text-maroon font-sans font-bold uppercase tracking-widest text-[12px]">
                <ShieldCheck size={18} className="text-gold" />
                Secure Refunds
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-24">
          {/* Eligibility */}
          <section className="space-y-10">
            <div>
              <h3 className="text-2xl font-display text-maroon mb-2">Eligibility Criteria</h3>
              <p className="text-charcoal/50 font-sans text-sm uppercase tracking-widest">Requirements for a valid return</p>
            </div>
            <div className="space-y-4">
              {[
                'Unworn, unwashed, and in pristine original condition',
                'All designer tags and security seals remain intact',
                'Returned in original Maiee signature packaging',
                'Request initiated within 7 days of delivery'
              ].map((item, index) => (
                <div key={index} className="flex items-start gap-4 p-6 bg-white border border-gold/10 rounded-2xl group hover:border-gold/30 transition-colors">
                  <CheckCircle2 size={20} className="text-gold mt-1" />
                  <span className="font-sans text-[15px] text-charcoal/80 leading-relaxed">{item}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Non-returnable */}
          <section className="space-y-10">
            <div>
              <h3 className="text-2xl font-display text-maroon mb-2">Exclusions</h3>
              <p className="text-charcoal/50 font-sans text-sm uppercase tracking-widest">Items not eligible for return</p>
            </div>
            <div className="space-y-4">
              {[
                'Custom-tailored blouses or altered sarees',
                'Products showing any signs of wear or damage',
                'Items purchased during archive or clearance sales',
                'Special commissioned bridal ensembles'
              ].map((item, index) => (
                <div key={index} className="flex items-start gap-4 p-6 bg-maroon/[0.02] border border-maroon/5 rounded-2xl group">
                  <XCircle size={20} className="text-maroon/40 mt-1" />
                  <span className="font-sans text-[15px] text-charcoal/60 leading-relaxed">{item}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Process */}
        <section className="mb-24">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-display text-maroon mb-4">The Return Journey</h2>
            <div className="w-12 h-px bg-gold/30 mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: '01', title: 'Request', desc: 'Contact our concierge via WhatsApp with order ID' },
              { step: '02', title: 'Review', desc: 'Our team verifies the eligibility within 24 hours' },
              { step: '03', title: 'Pickup', desc: 'We arrange a secure pickup from your doorstep' },
              { step: '04', title: 'Refund', desc: 'Processed to original mode within 5-7 days' }
            ].map((step, i) => (
              <div key={i} className="relative p-8 bg-white border border-gold/10 rounded-3xl text-center group hover:bg-maroon transition-all duration-500">
                <span className="text-gold text-4xl font-display mb-6 block group-hover:text-white/20 transition-colors">{step.step}</span>
                <h4 className="text-maroon font-sans font-black uppercase tracking-widest text-[13px] mb-3 group-hover:text-gold transition-colors">{step.title}</h4>
                <p className="text-charcoal/50 text-sm font-sans leading-relaxed group-hover:text-white/70 transition-colors">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Important Note */}
        <section className="bg-charcoal p-10 md:p-16 rounded-[3rem] text-white">
          <div className="flex flex-col md:flex-row gap-10 items-center">
            <div className="p-6 rounded-full bg-white/5 text-gold border border-white/10">
              <AlertCircle size={40} />
            </div>
            <div className="space-y-4 flex-1">
              <h3 className="text-2xl font-display text-gold">A Gentle Reminder</h3>
              <p className="text-white/60 font-sans text-lg leading-relaxed font-light">
                Handwoven textiles often feature slight variations in weave and color. 
                These are not defects but the beautiful signatures of human craftsmanship. 
                We encourage you to cherish these unique characteristics.
              </p>
            </div>
            <a 
              href="/contact" 
              className="group flex items-center gap-4 text-gold font-sans font-bold uppercase tracking-[0.3em] text-[12px] whitespace-nowrap"
            >
              Contact Support
              <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
            </a>
          </div>
        </section>
      </div>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
