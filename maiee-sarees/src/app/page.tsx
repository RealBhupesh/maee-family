import Header from "@/components/sections/header";
import HeroSlider from "@/components/sections/hero-slider";
import CategoryGrid from "@/components/sections/category-grid";
import WhyChooseUs from "@/components/sections/why-choose-us";
import FeaturedCollection from "@/components/sections/featured-collection";
import BrandStoryIntro from "@/components/sections/brand-story-intro";
import Footer from "@/components/sections/footer";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { ArrowRight, Instagram, Quote } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { INSTAGRAM } from "@/lib/store-config";

const landingBanners = [
  {
    title: "Pure Silk",
    subtitle: "The Royal Collection",
    link: "/collections/pure-silk",
    image: "/images/categories/silk-sarees.jpg",
    label: "Heritage",
  },
  {
    title: "Party Sarees",
    subtitle: "Occasion Wear Essentials",
    link: "/collections/party-sarees",
    image: "/images/categories/party-favourites.jpg",
    label: "Seasonal",
  },
];

const testimonials = [
  {
    name: "Priya S.",
    location: "Thane",
    text: "The drape quality and finish are exactly what I was looking for. The saree looked premium in person and photographs beautifully.",
  },
  {
    name: "Anjali P.",
    location: "Mumbai",
    text: "Ordered a Banarasi for a wedding function. The zari work was elegant, delivery was quick, and packaging felt very thoughtful.",
  },
  {
    name: "Meera K.",
    location: "Pune",
    text: "Loved the consultation support on WhatsApp. They helped me choose an office-ready silk that is comfortable for long wear.",
  },
];

const instagramReels = [
  "https://www.instagram.com/reel/C7h4L6Ry5q6",
  "https://www.instagram.com/reel/C8J5r6myW0R",
  "https://www.instagram.com/reel/C9Y2k6GSj3N",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-ivory">
      <Header />
      <HeroSlider />
      <WhyChooseUs />
      <CategoryGrid />
      <FeaturedCollection />
      <BrandStoryIntro />

      <section className="overflow-hidden bg-white py-16 md:py-24">
        <div className="container mx-auto grid grid-cols-1 gap-10 px-4 md:grid-cols-2 md:gap-14 md:px-8">
          {landingBanners.map((banner) => (
            <Link
              key={banner.title}
              href={banner.link}
              className="group relative aspect-[16/11] overflow-hidden rounded-3xl border border-border/20 shadow-premium transition-all duration-700 hover:shadow-premium-hover"
            >
              <Image
                src={banner.image}
                alt={banner.title}
                fill
                className="object-cover transition-transform duration-[1.8s] group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/75 via-charcoal/20 to-transparent" />

              <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-12">
                <span className="mb-4 block text-[10px] font-black uppercase tracking-[0.4em] text-gold">
                  {banner.label}
                </span>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.2em] text-white/70">
                      {banner.subtitle}
                    </p>
                    <h3 className="text-4xl font-display tracking-tight text-white md:text-6xl">{banner.title}</h3>
                  </div>
                  <div className="rounded-full border border-gold/30 bg-maroon/90 p-4 text-white transition-transform duration-500 group-hover:translate-x-1">
                    <ArrowRight size={24} />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[#F7F3EE] py-20 md:py-28">
        <div className="container mx-auto px-4 md:px-8">
          <div className="mb-14 text-center">
            <span className="mb-5 block text-[11px] font-black uppercase tracking-[0.5em] text-maroon/70">
              The Maiee Experience
            </span>
            <h2 className="text-5xl font-display tracking-tight text-maroon md:text-7xl">
              Voices of <span className="italic text-gold">Elegance</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <article
                key={testimonial.name}
                className="rounded-3xl border border-maroon/10 bg-white p-8 shadow-sm transition-shadow duration-500 hover:shadow-premium"
              >
                <Quote size={24} className="mb-5 text-gold/70" />
                <p className="mb-8 text-[17px] leading-relaxed text-charcoal/80">&ldquo;{testimonial.text}&rdquo;</p>
                <div className="border-t border-border pt-5">
                  <p className="text-[12px] font-black uppercase tracking-[0.25em] text-maroon">{testimonial.name}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-charcoal/45">{testimonial.location}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="overflow-hidden bg-white py-20 md:py-28">
        <div className="container mx-auto px-4 md:px-8">
          <div className="mb-12 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="mb-5 block text-[11px] font-black uppercase tracking-[0.5em] text-maroon/70">
                Social Diary
              </span>
              <h2 className="mb-5 text-5xl font-display tracking-tight text-maroon md:text-7xl">
                Instagram <span className="italic">Reels</span>
              </h2>
              <p className="max-w-xl text-[16px] leading-relaxed text-charcoal/70">
                Watch our latest drapes and styling edits from {INSTAGRAM.handle}. Follow us for new arrivals and store moments.
              </p>
            </div>
            <a
              href={INSTAGRAM.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.35em] text-gold transition-colors hover:text-maroon"
            >
              <Instagram size={17} />
              <span>Follow {INSTAGRAM.handle}</span>
            </a>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {instagramReels.map((reelUrl) => (
              <article
                key={reelUrl}
                className="overflow-hidden rounded-3xl border border-border/60 bg-ivory p-3 shadow-sm"
              >
                <div className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-white">
                  <iframe
                    src={`${reelUrl}/embed`}
                    title={`Instagram reel from ${INSTAGRAM.handle}`}
                    className="h-full w-full"
                    allow="autoplay; encrypted-media"
                    loading="lazy"
                  />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
