"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { RotateCw, ZoomIn, ZoomOut } from "lucide-react";

interface ProductGalleryProps {
  images: string[];
  name: string;
}

export default function ProductGallery({ images, name }: ProductGalleryProps) {
  const gallery = useMemo(
    () => (images.length > 0 ? images : ["/images/categories/silk-sarees.jpg"]),
    [images],
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [rotation, setRotation] = useState(0);

  const activeImage = gallery[activeIndex] || gallery[0];

  return (
    <section className="space-y-5">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-white shadow-premium">
        <Image
          src={activeImage}
          alt={name}
          fill
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-cover transition-transform duration-500"
          style={{
            transform: `scale(${zoomed ? 1.5 : 1}) rotate(${rotation}deg)`,
          }}
          priority
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setZoomed((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-full border border-border/60 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.15em] text-charcoal hover:border-maroon hover:text-maroon"
        >
          {zoomed ? <ZoomOut size={14} /> : <ZoomIn size={14} />}
          {zoomed ? "Reset Zoom" : "Zoom"}
        </button>
        <button
          type="button"
          onClick={() => setRotation((prev) => (prev + 90) % 360)}
          className="inline-flex items-center gap-2 rounded-full border border-border/60 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.15em] text-charcoal hover:border-maroon hover:text-maroon"
        >
          <RotateCw size={14} />
          Rotate
        </button>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {gallery.map((image, index) => (
          <button
            key={`${image}-${index}`}
            type="button"
            onClick={() => setActiveIndex(index)}
            className={`relative aspect-[4/5] overflow-hidden rounded-xl border ${
              index === activeIndex ? "border-maroon" : "border-border/50"
            }`}
          >
            <Image
              src={image}
              alt={`${name} view ${index + 1}`}
              fill
              sizes="120px"
              className="object-cover"
            />
          </button>
        ))}
      </div>
    </section>
  );
}
