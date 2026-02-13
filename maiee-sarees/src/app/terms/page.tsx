import Header from '@/components/sections/header';
import Footer from '@/components/sections/footer';
import { WhatsAppButton } from '@/components/ui/whatsapp-button';
import { Gavel, Scale, FileText, AlertCircle } from 'lucide-react';

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-ivory">
      <Header />
      
      {/* Hero Section */}
      <section className="relative py-24 md:py-32 bg-charcoal overflow-hidden text-white">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20rem] font-display text-white italic whitespace-nowrap">Governance</div>
        </div>
        <div className="container mx-auto px-4 md:px-8 relative z-10 text-center">
          <span className="text-gold text-[11px] uppercase tracking-[0.6em] font-sans font-black mb-6 block">
            Usage Agreement
          </span>
          <h1 className="text-5xl md:text-7xl font-display text-white mb-8 tracking-tighter">
            Terms & <span className="italic text-gold">Conditions</span>
          </h1>
          <div className="w-20 h-px bg-gold/30 mx-auto" />
        </div>
      </section>

      <div className="container mx-auto px-4 md:px-8 py-24 max-w-4xl">
        <div className="prose prose-stone prose-lg max-w-none space-y-16">
          <section className="space-y-6">
            <div className="flex items-center gap-4 text-maroon mb-2">
              <Scale size={24} className="text-gold" />
              <h2 className="text-3xl font-display m-0">Introduction</h2>
            </div>
            <p className="font-sans text-charcoal/70 leading-relaxed">
              Welcome to the digital boutique of Maiee. By accessing our website and 
              engaging with our services, you agree to comply with the following terms 
              and conditions. These terms govern the relationship between you and 
              Maiee regarding the purchase of our handwoven ensembles.
            </p>
          </section>

          <section className="space-y-10">
            <div className="grid grid-cols-1 gap-8">
              {[
                { 
                  icon: <FileText className="text-gold" />, 
                  title: "Product Authenticity", 
                  content: "Every Maiee product is handcrafted by skilled artisans. Subtle variations in weave, texture, and color are inherent to handloom products and should not be considered defects. We strive for visual accuracy, but screen resolutions may affect color perception." 
                },
                { 
                  icon: <Gavel className="text-gold" />, 
                  title: "Intellectual Property", 
                  content: "All content on this website, including designs, imagery, and text, is the exclusive property of Maiee. Unauthorized reproduction or use of our artisanal designs is strictly prohibited and protected under international copyright laws." 
                },
                { 
                  icon: <AlertCircle className="text-gold" />, 
                  title: "Order Acceptance", 
                  content: "We reserve the right to refuse or cancel any order for reasons including but not limited to product availability, errors in pricing, or suspected fraudulent activity. In such cases, any payment made will be fully refunded." 
                }
              ].map((item, idx) => (
                <div key={idx} className="bg-white p-10 border border-gold/10 rounded-[2rem] flex flex-col md:flex-row gap-8 items-start">
                  <div className="p-4 rounded-2xl bg-gold/5 flex-shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-display text-maroon mb-4">{item.title}</h3>
                    <p className="font-sans text-[16px] text-charcoal/60 leading-relaxed m-0">{item.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-6">
            <div className="space-y-10">
              <div>
                <h4 className="text-[12px] font-sans font-black uppercase tracking-widest text-gold mb-3">1. Pricing & Payment</h4>
                <p className="font-sans text-[16px] text-charcoal/70 leading-relaxed">
                  All prices are listed in INR (₹) and are inclusive of applicable taxes unless stated otherwise. 
                  Payment must be made in full at the time of ordering through our secure payment gateways.
                </p>
              </div>
              <div>
                <h4 className="text-[12px] font-sans font-black uppercase tracking-widest text-gold mb-3">2. Limitation of Liability</h4>
                <p className="font-sans text-[16px] text-charcoal/70 leading-relaxed">
                  Maiee shall not be liable for any indirect, incidental, or consequential damages 
                  arising from the use of our products or website. Our liability is limited to 
                  the purchase price of the specific item in question.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-ivory border border-gold/20 p-10 rounded-[3rem] text-center">
            <p className="text-charcoal/50 font-sans text-[14px] italic">
              These terms are governed by the laws of India. Any disputes shall be subject 
              to the exclusive jurisdiction of the courts in Varanasi, Uttar Pradesh.
            </p>
          </section>
        </div>
      </div>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
