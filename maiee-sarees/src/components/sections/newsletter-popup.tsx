"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { X } from "lucide-react";

const NewsletterPopup = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [email, setEmail] = useState("");

  useEffect(() => {
    const lastShown = localStorage.getItem("newsletter-popup-dismissed");
    if (!lastShown) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    localStorage.setItem("newsletter-popup-dismissed", "true");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Subscribed:", email);
    handleClose();
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 md:p-10 pointer-events-none">
      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px] pointer-events-auto"
        onClick={handleClose}
      />

      {/* Popup Container */}
      <div className="relative w-full max-w-[900px] bg-[#F9F6F1] flex flex-col md:flex-row shadow-2xl animate-in fade-in zoom-in duration-500 pointer-events-auto overflow-hidden">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 z-10 p-1 text-[#4A4A4A] hover:text-[#600000] transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5 stroke-[1.5px]" />
        </button>

        {/* Left Side: Editorial Image */}
        <div className="hidden md:block md:w-1/2 relative min-h-[500px]">
          <Image
            src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=1200"
            alt="Maiee Newsletter Campaign"
            fill
            className="object-cover"
            priority
          />
        </div>

        {/* Right Side: Subscription Form */}
        <div className="w-full md:w-1/2 px-8 py-12 md:px-12 md:py-20 flex flex-col justify-center text-center">
          <div className="space-y-6">
            <header className="space-y-2">
              <h3 className="text-[12px] font-sans font-medium uppercase tracking-[0.2em] text-[#737373] m-0">
                With Love from Banaras
              </h3>
              <div className="h-[1px] w-12 bg-[#E0D7CC] mx-auto my-4 opacity-50"></div>
              <h2 className="text-[32px] md:text-[40px] font-display font-medium text-[#600000] leading-tight m-0">
                Namaste!
              </h2>
            </header>

            <div className="space-y-4">
              <p className="text-[18px] font-body text-[#4A4A4A]/80 leading-relaxed max-w-[320px] mx-auto">
                We ship orders all across India and the world. 
                Subscribe to keep in touch with us.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              <div className="relative">
                <input
                  type="email"
                  placeholder="Email*"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent border-b border-[#E0D7CC] py-3 px-1 text-[16px] font-sans outline-none focus:border-[#600000] transition-all placeholder:text-[#737373]"
                />
              </div>
              
              <button
                type="submit"
                className="w-full h-[55px] bg-[#600000] text-[#F9F6F1] text-[14px] tracking-[0.15em] font-sans font-medium hover:bg-[#D4AF37] transition-all duration-500"
              >
                SUBSCRIBE
              </button>
            </form>

            <p className="text-[11px] font-sans text-[#737373] uppercase tracking-[0.05em] pt-4">
              Hear about our new woven treasures and more...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsletterPopup;
