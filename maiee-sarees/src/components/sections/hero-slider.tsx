"use client";

import React, { useState, useEffect, useCallback } from "react";
import NextImage from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, CheckCircle2, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";

const slides = [
  {
    image: "/images/hero/hero-1.jpg",
    title: "New Arrivals",
    subtitle: "Fresh handloom drapes curated for this season",
    cta: "Shop Now",
    secondaryCta: "Explore Now",
    ctaLink: "/shop",
    secondaryLink: "/collections/new-arrivals",
  },
  {
    image: "/images/hero/hero-2.jpg",
    title: "Heritage Collection",
    subtitle: "Timeless elegance from the looms of India",
    cta: "Shop Now",
    secondaryCta: "Explore Now",
    ctaLink: "/shop",
    secondaryLink: "/collections/banarasi",
  },
  {
    image: "/images/hero/hero-3.jpg",
    title: "Pure Silk Edit",
    subtitle: "Statement weaves for celebrations and ceremonies",
    cta: "Explore Now",
    secondaryCta: "Explore Now",
    ctaLink: "/shop",
    secondaryLink: "/collections/pure-silk",
  }
];

export default function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const nextSlide = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    setTimeout(() => setIsTransitioning(false), 800);
  }, [isTransitioning]);

  const prevSlide = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
    setTimeout(() => setIsTransitioning(false), 800);
  }, [isTransitioning]);

  useEffect(() => {
    const interval = setInterval(nextSlide, 6000);
    return () => clearInterval(interval);
  }, [nextSlide]);

  return (
    <section className="relative w-full h-[60vh] md:h-[80vh] overflow-hidden bg-muted">
      <div className="relative w-full h-full">
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"
              }`}
          >
            <div className="absolute inset-0 w-full h-full">
              <NextImage
                src={slide.image}
                alt={slide.title}
                fill
                priority={index === 0}
                className="object-cover object-center"
                sizes="100vw"
                quality={95}
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-r from-charcoal/50 via-charcoal/20 to-transparent" />
            </div>

            <div className="absolute inset-0 flex items-center">
              <div className="container mx-auto px-6 md:px-12">
                <div
                  className={`max-w-xl transition-all duration-1000 ${index === currentSlide ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
                    }`}
                >
                  <h2 className="text-4xl md:text-6xl lg:text-7xl font-display text-white mb-4 leading-tight font-light italic">
                    {slide.title}
                  </h2>
                  <p className="font-sans text-[15px] md:text-[17px] text-white/90 tracking-wide mb-8 max-w-md">
                    {slide.subtitle}
                  </p>

                  <div className="flex flex-wrap gap-4 mb-8">
                    <Button asChild size="lg" className="rounded-full shadow-lg bg-maroon text-white hover:bg-gold">
                      <Link href={slide.ctaLink}>{slide.cta}</Link>
                    </Button>
                    <Button asChild variant="outline" size="lg" className="rounded-full border-white/40 text-white hover:bg-white hover:text-charcoal bg-white/20">
                      <Link href={slide.secondaryLink}>{slide.secondaryCta}</Link>
                    </Button>
                  </div>

                  <div className="flex items-center space-x-6 text-white/70">
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 size={16} />
                      <span className="text-[11px] uppercase tracking-widest font-sans font-medium">Authentic Silk</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <ShieldCheck size={16} />
                      <span className="text-[11px] uppercase tracking-widest font-sans font-medium">Handloomed</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Truck size={16} />
                      <span className="text-[11px] uppercase tracking-widest font-sans font-medium">Free Shipping</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        ))}
      </div>

      <button
        onClick={prevSlide}
        className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-white/30 text-white hover:bg-white hover:text-maroon transition-all shadow-lg rounded-full"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-white/30 text-white hover:bg-white hover:text-maroon transition-all shadow-lg rounded-full"
        aria-label="Next slide"
      >
        <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
      </button>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex space-x-3">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-2 h-2 rounded-full transition-all duration-500 ${index === currentSlide ? "bg-white w-8" : "bg-white/50"
              }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
