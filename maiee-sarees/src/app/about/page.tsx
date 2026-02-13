import Header from '@/components/sections/header';
import Footer from '@/components/sections/footer';
import { WhatsAppButton } from '@/components/ui/whatsapp-button';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-ivory">
      <Header />

      {/* Hero */}
      <section className="relative h-[50vh] md:h-[60vh] flex items-center justify-center overflow-hidden">
        <Image
          src="/images/banners/about-banner.jpg"
          alt="Exquisite Handloom Saree"
          fill
          className="object-cover brightness-[0.7]"
          priority
        />
        <div className="relative text-center text-white z-10 px-6 max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-display mb-4">Our Story</h1>
          <p className="text-lg md:text-xl font-sans opacity-90">
            Celebrating the art of handloom weaving since generations
          </p>
        </div>
      </section>

      {/* Split Content Section */}
      <section className="py-20 md:py-32 bg-white">
        <div className="container mx-auto px-4 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-premium">
              <Image
                src="/images/banners/our-story.jpg"
                alt="Maiee Handwoven Saree"
                fill
                className="object-cover"
              />
            </div>
            <div className="space-y-8">
              <div className="space-y-4">
                <span className="text-gold font-sans text-[11px] uppercase tracking-[0.4em] font-bold">The Artisans</span>
                <h2 className="text-4xl md:text-5xl font-display text-maroon italic font-light">Sarees to Celebrate You</h2>
              </div>
              <div className="space-y-6 text-charcoal/80 font-sans text-[16px] leading-relaxed">
                <p>
                  Maiee was born from a deep-rooted love for the rhythm of the loom and the stories hidden within every thread.
                  We believe that a saree is not just a garment; it is a canvas of culture, a legacy passed down through generations.
                </p>
                <p>
                  In an age of fast fashion, we choose the slow, deliberate path of handloom. Every Maiee saree is a labor of love,
                  meticulously woven by master artisans who have carried the secrets of their craft for centuries.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 md:py-32 bg-white">
        <div className="container mx-auto px-4 md:px-12">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display text-maroon italic font-light">Our Core Values</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              {
                title: 'Authenticity',
                description: 'Every saree is 100% handwoven and certified. We never compromise on quality or authenticity.'
              },
              {
                title: 'Sustainability',
                description: 'Handloom is inherently sustainable. We support eco-friendly practices and natural dyes.'
              },
              {
                title: 'Empowerment',
                description: 'We work directly with artisan communities, ensuring fair wages and preserving traditional skills.'
              }
            ].map((value, index) => (
              <div key={index} className="p-10 text-center rounded-2xl bg-muted/20 border border-border/50 shadow-premium hover:shadow-premium-hover transition-all duration-500">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-sm">
                  <span className="text-gold font-display text-3xl">{index + 1}</span>
                </div>
                <h3 className="text-2xl font-display text-charcoal mb-4">{value.title}</h3>
                <p className="text-charcoal/70 font-sans text-[15px] leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 md:py-20 bg-teal text-white">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { number: '500+', label: 'Artisans Supported' },
              { number: '50+', label: 'Weaving Clusters' },
              { number: '10,000+', label: 'Happy Customers' },
              { number: '100%', label: 'Handwoven' }
            ].map((stat, index) => (
              <div key={index}>
                <p className="text-4xl md:text-5xl font-display mb-2">{stat.number}</p>
                <p className="text-[12px] font-sans uppercase tracking-widest opacity-80">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
