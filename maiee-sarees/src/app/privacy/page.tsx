import Header from '@/components/sections/header';
import Footer from '@/components/sections/footer';
import { WhatsAppButton } from '@/components/ui/whatsapp-button';
import { Shield, Lock, Eye, ScrollText } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-ivory">
      <Header />
      
      {/* Hero Section */}
      <section className="relative py-24 md:py-32 bg-charcoal overflow-hidden text-white">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20rem] font-display text-white italic whitespace-nowrap">Security</div>
        </div>
        <div className="container mx-auto px-4 md:px-8 relative z-10 text-center">
          <span className="text-gold text-[11px] uppercase tracking-[0.6em] font-sans font-black mb-6 block">
            Data Protection
          </span>
          <h1 className="text-5xl md:text-7xl font-display text-white mb-8 tracking-tighter">
            Privacy <span className="italic text-gold">Policy</span>
          </h1>
          <div className="w-20 h-px bg-gold/30 mx-auto" />
        </div>
      </section>

      <div className="container mx-auto px-4 md:px-8 py-24 max-w-4xl">
        <div className="prose prose-stone prose-lg max-w-none space-y-16">
          <section className="space-y-6">
            <div className="flex items-center gap-4 text-maroon mb-2">
              <Shield size={24} className="text-gold" />
              <h2 className="text-3xl font-display m-0">Our Commitment</h2>
            </div>
            <p className="font-sans text-charcoal/70 leading-relaxed">
              At Maiee, we honor the trust you place in us when sharing your personal information. 
              Much like the integrity of our weaves, the integrity of your data is paramount. 
              This policy outlines how we collect, use, and safeguard your information across 
              our boutique and digital platforms.
            </p>
          </section>

          <section className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="bg-white p-8 border border-gold/10 rounded-3xl">
                <Lock size={32} className="text-gold mb-6" />
                <h3 className="text-xl font-display text-maroon mb-4">Information We Collect</h3>
                <ul className="space-y-3 text-[15px] font-sans text-charcoal/60 list-disc pl-5">
                  <li>Personal identifiers (Name, Email, Phone)</li>
                  <li>Delivery addresses for heritage ensembles</li>
                  <li>Transaction details and preferences</li>
                  <li>Technical data from your boutique visit</li>
                </ul>
              </div>
              <div className="bg-white p-8 border border-gold/10 rounded-3xl">
                <Eye size={32} className="text-gold mb-6" />
                <h3 className="text-xl font-display text-maroon mb-4">How We Use Data</h3>
                <ul className="space-y-3 text-[15px] font-sans text-charcoal/60 list-disc pl-5">
                  <li>Processing your curated orders</li>
                  <li>Personalizing your styling experience</li>
                  <li>Sending invitations to exclusive edits</li>
                  <li>Improving our digital boutique interface</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-4 text-maroon mb-2">
              <ScrollText size={24} className="text-gold" />
              <h2 className="text-3xl font-display m-0">Detailed Clauses</h2>
            </div>
            <div className="space-y-10">
              <div>
                <h4 className="text-[12px] font-sans font-black uppercase tracking-widest text-gold mb-3">1. Third-Party Sharing</h4>
                <p className="font-sans text-[16px] text-charcoal/70 leading-relaxed">
                  We do not sell your personal data to any third parties. We only share necessary 
                  information with trusted partners who assist in operating our website, 
                  conducting our business, or servicing you (such as logistics partners).
                </p>
              </div>
              <div>
                <h4 className="text-[12px] font-sans font-black uppercase tracking-widest text-gold mb-3">2. Data Security</h4>
                <p className="font-sans text-[16px] text-charcoal/70 leading-relaxed">
                  We implement a variety of security measures to maintain the safety of your 
                  personal information. Your sensitive information is transmitted via 
                  Secure Socket Layer (SSL) technology and encrypted into our databases.
                </p>
              </div>
              <div>
                <h4 className="text-[12px] font-sans font-black uppercase tracking-widest text-gold mb-3">3. Your Rights</h4>
                <p className="font-sans text-[16px] text-charcoal/70 leading-relaxed">
                  You have the right to access, correct, or request the deletion of your 
                  personal information at any time. Please contact our concierge team for 
                  any data-related inquiries.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-ivory border border-gold/20 p-10 rounded-[3rem] text-center">
            <p className="text-charcoal/50 font-sans text-[14px] italic">
              Last Updated: January 11, 2026. <br />
              Maiee reserves the right to update this policy as our boutique evolves.
            </p>
          </section>
        </div>
      </div>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
