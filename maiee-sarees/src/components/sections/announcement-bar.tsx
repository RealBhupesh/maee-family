"use client";

import React, { useState } from "react";
import { Megaphone, X } from "lucide-react";

const AnnouncementBar = () => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="relative z-[100]">
      <div className="min-h-[40px] flex items-center justify-center bg-[#3C2A21] text-white py-2 px-4 md:px-8">
        <div className="w-full max-w-[1440px] mx-auto">
          <div className="flex items-center justify-center relative">
            <div className="flex items-center justify-center gap-3 text-center sm:pr-8">
              <span className="hidden sm:inline-flex">
                <Megaphone className="w-4 h-4 text-white opacity-90" strokeWidth={1.5} />
              </span>

              <div className="text-center text-[12px] md:text-[13px] font-sans tracking-[0.05em] uppercase leading-relaxed">
                <p className="m-0">
                  <a href="#" className="font-bold hover:underline transition-all duration-300">
                    IMPORTANT: PRICE UPDATE NOTICE
                  </a>
                  <span className="mx-2 hidden sm:inline">|</span>
                  <span className="block sm:inline">Free shipping in India</span>
                  <span className="mx-2 hidden sm:inline">|</span>
                  <span className="block sm:inline">Free worldwide shipping above ₹25,000</span>
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsVisible(false)}
              className="absolute right-0 top-1/2 -translate-y-1/2 p-2 hover:opacity-70 transition-opacity cursor-pointer flex items-center justify-center"
              aria-label="close"
            >
              <X className="w-4 h-4 text-white" strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementBar;
