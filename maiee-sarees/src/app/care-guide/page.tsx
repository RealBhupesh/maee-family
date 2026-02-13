import Header from '@/components/sections/header';
import Footer from '@/components/sections/footer';
import { Droplet, Wind, Sun, Shirt, AlertTriangle, Sparkles, Sprout } from 'lucide-react';
import { WhatsAppButton } from '@/components/ui/whatsapp-button';

export default function CareGuidePage() {
  return (
    <main className="min-h-screen bg-ivory">
      <Header />
      
      {/* Hero Section */}
      <section className="relative py-24 md:py-32 bg-maroon overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20rem] font-display text-white italic whitespace-nowrap">Heritage</div>
        </div>
        <div className="container mx-auto px-4 md:px-8 relative z-10 text-center">
          <span className="text-gold text-[11px] uppercase tracking-[0.6em] font-sans font-black mb-6 block">
            Longevity & Care
          </span>
          <h1 className="text-5xl md:text-7xl font-display text-white mb-8 tracking-tighter">
            Fabric Care <span className="italic text-gold">Guide</span>
          </h1>
          <div className="w-20 h-px bg-gold/30 mx-auto" />
        </div>
      </section>

      <div className="container mx-auto px-4 md:px-8 py-20 max-w-6xl">
        {/* Intro */}
        <section className="max-w-3xl mx-auto text-center mb-24">
          <p className="text-charcoal/70 font-sans text-xl leading-relaxed font-light italic">
            &ldquo;A handwoven saree is not just a garment; it is a legacy. With the right care, 
            these threads of heritage can be passed down through generations, 
            carrying stories of grace and craftsmanship.&rdquo;
          </p>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-24">
          {/* Silk Care */}
          <section className="bg-white p-10 md:p-16 border border-gold/10 rounded-[3rem] relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-8 text-gold/10 group-hover:text-gold/20 transition-colors">
               <Sparkles size={120} />
             </div>
             <div className="relative z-10">
              <h2 className="text-3xl font-display text-maroon mb-10">Silk Masterpieces</h2>
              <div className="space-y-10">
                <div className="flex gap-6">
                  <div className="w-12 h-12 rounded-full bg-gold/5 flex items-center justify-center text-gold flex-shrink-0">
                    <Droplet size={24} />
                  </div>
                  <div>
                    <h4 className="text-maroon font-sans font-black uppercase tracking-widest text-[12px] mb-3">Cleansing</h4>
                    <p className="text-charcoal/60 font-sans text-[15px] leading-relaxed">
                      Always entrust your silk sarees to professional dry cleaners. Water can distort the delicate natural fibers and dull the luster of real zari.
                    </p>
                  </div>
                </div>
                <div className="flex gap-6">
                  <div className="w-12 h-12 rounded-full bg-gold/5 flex items-center justify-center text-gold flex-shrink-0">
                    <Shirt size={24} />
                  </div>
                  <div>
                    <h4 className="text-maroon font-sans font-black uppercase tracking-widest text-[12px] mb-3">Preservation</h4>
                    <p className="text-charcoal/60 font-sans text-[15px] leading-relaxed">
                      Store wrapped in unbleached muslin or soft cotton. Avoid plastic covers. Refold every 3 months along different lines to prevent fiber breakage.
                    </p>
                  </div>
                </div>
              </div>
             </div>
          </section>

          {/* Cotton/Linen Care */}
          <section className="bg-charcoal p-10 md:p-16 rounded-[3rem] relative overflow-hidden group text-white">
             <div className="absolute top-0 right-0 p-8 text-white/5 group-hover:text-white/10 transition-colors">
               <Sprout size={120} />
             </div>
             <div className="relative z-10">
              <h2 className="text-3xl font-display text-gold mb-10">Linen & Cotton</h2>
              <div className="space-y-10">
                <div className="flex gap-6">
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-gold flex-shrink-0">
                    <Droplet size={24} />
                  </div>
                  <div>
                    <h4 className="text-gold font-sans font-black uppercase tracking-widest text-[12px] mb-3">Laundering</h4>
                    <p className="text-white/60 font-sans text-[15px] leading-relaxed">
                      Hand wash in cold water using gentle, pH-neutral detergents. For the initial wash, a pinch of salt helps set traditional dyes.
                    </p>
                  </div>
                </div>
                <div className="flex gap-6">
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-gold flex-shrink-0">
                    <Wind size={24} />
                  </div>
                  <div>
                    <h4 className="text-gold font-sans font-black uppercase tracking-widest text-[12px] mb-3">Refinement</h4>
                    <p className="text-white/60 font-sans text-[15px] leading-relaxed">
                      Iron while slightly damp on medium heat. Always iron on the reverse side to protect the texture and any subtle surface sheen.
                    </p>
                  </div>
                </div>
              </div>
             </div>
          </section>
        </div>

        {/* Zari Care Detail */}
        <section className="mb-24 bg-white border border-gold/10 rounded-[3rem] overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3">
            <div className="p-12 md:p-16 bg-maroon text-white flex flex-col justify-center">
              <h3 className="text-3xl font-display mb-6">The Zari <br /><span className="italic text-gold">Protocol</span></h3>
              <p className="text-white/60 font-sans text-[15px] leading-relaxed font-light">
                Zari is the soul of a luxury saree. Protecting its brilliance requires specific attention to detail.
              </p>
            </div>
            <div className="col-span-2 p-12 md:p-16 grid grid-cols-1 md:grid-cols-2 gap-10">
              {[
                { title: 'Anti-Tarnish', desc: 'Place butter paper or acid-free tissue between folds to prevent oxidation of silver/gold threads.' },
                { title: 'Scent Safety', desc: 'Avoid spraying perfumes directly on the saree, as chemicals can tarnish the metallic zari over time.' },
                { title: 'Sun Protection', desc: 'Never dry in direct sunlight. UV rays are the primary cause of color fading and zari brittleness.' },
                { title: 'Rest Period', desc: 'Give your saree a 24-hour rest after wearing before folding it back to allow moisture to evaporate.' }
              ].map((item, i) => (
                <div key={i}>
                  <h4 className="text-maroon font-sans font-black uppercase tracking-widest text-[11px] mb-2">{item.title}</h4>
                  <p className="text-charcoal/60 font-sans text-[14px] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Warning Note */}
        <section className="bg-maroon/[0.02] border border-maroon/10 p-10 md:p-16 rounded-[3rem] flex flex-col md:flex-row gap-10 items-center">
            <div className="w-20 h-20 rounded-full bg-maroon/5 flex items-center justify-center text-maroon flex-shrink-0">
              <AlertTriangle size={32} />
            </div>
            <div className="space-y-4">
              <h3 className="text-2xl font-display text-maroon">A Note on Artisanal Weaves</h3>
              <p className="text-charcoal/60 font-sans text-lg leading-relaxed font-light">
                Because our sarees are handwoven, they possess a unique character. Occasional slubs or 
                slight irregularities in the weave are not defects—they are the hallmarks of genuine 
                human artistry. Treat them with the reverence they deserve.
              </p>
            </div>
        </section>
      </div>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
