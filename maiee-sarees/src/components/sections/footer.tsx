import Link from "next/link";
import Image from "next/image";
import { Instagram, Mail, Phone, MapPin } from "lucide-react";
import { COLLECTION_LINKS, INSTAGRAM, STORE_CONTACT, WHATSAPP_URL } from "@/lib/store-config";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full overflow-hidden bg-[#141414] text-white">
      <div className="container mx-auto px-4 md:px-12">
        <div className="py-20 md:py-24">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-20">
            <div className="space-y-8 lg:col-span-5">
              <Link href="/" className="inline-block transition-opacity hover:opacity-85">
                <Image src="/images/brand/logo.png" alt="Maiee" width={180} height={80} className="h-24 w-auto object-contain" />
              </Link>
              <p className="max-w-sm text-[17px] italic leading-relaxed text-white/75">
                Weaving heritage into modern elegance. Every Maiee drape is crafted to be worn, celebrated, and remembered.
              </p>

              <div className="flex items-center gap-5">
                <a
                  href={INSTAGRAM.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex size-11 items-center justify-center rounded-full border border-white/20 text-white/75 transition-colors hover:border-gold hover:text-gold"
                  aria-label="Instagram"
                >
                  <Instagram size={18} />
                </a>
                <a
                  href={`mailto:${STORE_CONTACT.email}`}
                  className="inline-flex size-11 items-center justify-center rounded-full border border-white/20 text-white/75 transition-colors hover:border-gold hover:text-gold"
                  aria-label="Email"
                >
                  <Mail size={18} />
                </a>
                <a
                  href={`tel:${STORE_CONTACT.phoneE164}`}
                  className="inline-flex size-11 items-center justify-center rounded-full border border-white/20 text-white/75 transition-colors hover:border-gold hover:text-gold"
                  aria-label="Call"
                >
                  <Phone size={18} />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-10 lg:col-span-7 md:grid-cols-3">
              <div>
                <h3 className="mb-6 text-[11px] font-black uppercase tracking-[0.45em] text-gold/90">Collections</h3>
                <ul className="space-y-4">
                  <li>
                    <Link href="/collections" className="text-[15px] text-white/65 transition-colors hover:text-white">
                      All Collections
                    </Link>
                  </li>
                  {COLLECTION_LINKS.map((link) => (
                    <li key={link.slug}>
                      <Link href={link.href} className="text-[15px] text-white/65 transition-colors hover:text-white">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="mb-6 text-[11px] font-black uppercase tracking-[0.45em] text-gold/90">Support</h3>
                <ul className="space-y-4">
                  <li>
                    <Link href="/shipping" className="text-[15px] text-white/65 transition-colors hover:text-white">
                      Concierge & Shipping
                    </Link>
                  </li>
                  <li>
                    <Link href="/returns" className="text-[15px] text-white/65 transition-colors hover:text-white">
                      Returns & Exchange
                    </Link>
                  </li>
                  <li>
                    <Link href="/care-guide" className="text-[15px] text-white/65 transition-colors hover:text-white">
                      Fabric Care Guide
                    </Link>
                  </li>
                  <li>
                    <Link href="/shops" className="text-[15px] text-white/65 transition-colors hover:text-white">
                      Visit Our Store
                    </Link>
                  </li>
                  <li>
                    <Link href="/tracking" className="text-[15px] text-white/65 transition-colors hover:text-white">
                      Track Your Order
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="col-span-2 md:col-span-1">
                <h3 className="mb-6 text-[11px] font-black uppercase tracking-[0.45em] text-gold/90">Contact</h3>
                <div className="space-y-5 text-[15px] text-white/70">
                  <p className="flex items-start gap-3">
                    <MapPin size={17} className="mt-1 shrink-0 text-gold/80" />
                    <span>{STORE_CONTACT.address}</span>
                  </p>
                  <a href={`tel:${STORE_CONTACT.phoneE164}`} className="block transition-colors hover:text-gold">
                    {STORE_CONTACT.phoneDisplay}
                  </a>
                  <a href={`mailto:${STORE_CONTACT.email}`} className="block transition-colors hover:text-gold">
                    {STORE_CONTACT.email}
                  </a>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex text-[12px] font-bold uppercase tracking-[0.25em] text-gold transition-colors hover:text-white"
                  >
                    Chat on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 py-8">
          <div className="flex flex-col items-center justify-between gap-5 md:flex-row">
            <p className="text-[11px] uppercase tracking-[0.28em] text-white/45">© {currentYear} Maiee. All rights reserved.</p>
            <div className="flex items-center gap-8">
              <Link href="/privacy" className="text-[11px] uppercase tracking-[0.25em] text-white/45 transition-colors hover:text-gold">
                Privacy
              </Link>
              <Link href="/terms" className="text-[11px] uppercase tracking-[0.25em] text-white/45 transition-colors hover:text-gold">
                Terms
              </Link>
              <Link href="/cookies" className="text-[11px] uppercase tracking-[0.25em] text-white/45 transition-colors hover:text-gold">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
