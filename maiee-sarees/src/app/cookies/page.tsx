import Header from '@/components/sections/header';
import Footer from '@/components/sections/footer';
import { WhatsAppButton } from '@/components/ui/whatsapp-button';
import { Cookie, Info, Settings, ShieldCheck } from 'lucide-react';

export default function CookiesPage() {
  return (
    <main className="min-h-screen bg-ivory">
      <Header />
      
      {/* Hero Section */}
      <section className="relative py-24 md:py-32 bg-charcoal overflow-hidden text-white">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20rem] font-display text-white italic whitespace-nowrap">Preferences</div>
        </div>
        <div className="container mx-auto px-4 md:px-8 relative z-10 text-center">
          <span className="text-gold text-[11px] uppercase tracking-[0.6em] font-sans font-black mb-6 block">
            Digital Experience
          </span>
          <h1 className="text-5xl md:text-7xl font-display text-white mb-8 tracking-tighter">
            Cookie <span className="italic text-gold">Policy</span>
          </h1>
          <div className="w-20 h-px bg-gold/30 mx-auto" />
        </div>
      </section>

      <div className="container mx-auto px-4 md:px-8 py-24 max-w-4xl">
        <div className="prose prose-stone prose-lg max-w-none space-y-16">
          <section className="space-y-6">
            <div className="flex items-center gap-4 text-maroon mb-2">
              <Cookie size={24} className="text-gold" />
              <h2 className="text-3xl font-display m-0">About Cookies</h2>
            </div>
            <p className="font-sans text-charcoal/70 leading-relaxed">
              To enhance your journey through our digital boutique, Maiee uses cookies and 
              similar technologies. These small data files allow us to remember your 
              preferences, secure your account, and provide a seamless shopping experience 
              tailored to your unique style.
            </p>
          </section>

          <section className="space-y-10">
            <div className="grid grid-cols-1 gap-8">
              {[
                { 
                  icon: <ShieldCheck className="text-gold" />, 
                  title: "Essential Cookies", 
                  content: "These are necessary for the website to function correctly. They enable core features like the shopping bag, account login, and secure checkout. The boutique cannot operate optimally without these." 
                },
                { 
                  icon: <Settings className="text-gold" />, 
                  title: "Preference Cookies", 
                  content: "These cookies allow our boutique to remember choices you make, such as your preferred language or region, providing a more personalized and elegant experience during your return visits." 
                },
                { 
                  icon: <Info className="text-gold" />, 
                  title: "Analytics Cookies", 
                  content: "We use these to understand how visitors interact with our boutique. This anonymous data helps us refine our collections and improve the way we present our handwoven heritage." 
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
                <h4 className="text-[12px] font-sans font-black uppercase tracking-widest text-gold mb-3">1. Managing Your Choices</h4>
                <p className="font-sans text-[16px] text-charcoal/70 leading-relaxed">
                  Most web browsers allow you to control cookies through their settings. You can 
                  choose to block or delete cookies, though this may impact your ability to 
                  experience the full range of features in our digital boutique.
                </p>
              </div>
              <div>
                <h4 className="text-[12px] font-sans font-black uppercase tracking-widest text-gold mb-3">2. Third-Party Analytics</h4>
                <p className="font-sans text-[16px] text-charcoal/70 leading-relaxed">
                  We may use third-party service providers, such as Google Analytics, to help 
                  us analyze website traffic. These providers use cookies to collect 
                  standard internet log information in an anonymous form.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-ivory border border-gold/20 p-10 rounded-[3rem] text-center">
            <p className="text-charcoal/50 font-sans text-[14px] italic">
              By continuing to browse the Maiee boutique, you consent to our use of cookies 
              as described in this policy. Last Updated: January 11, 2026.
            </p>
          </section>
        </div>
      </div>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
