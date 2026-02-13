export const STORE_CONTACT = {
  email: "admin@maieesilks.com",
  phoneDisplay: "+91 98332 81368",
  phoneE164: "+919833281368",
  phoneDigits: "919833281368",
  address: "20A, Lodha Boulevard, Majiwada, Thane, Maharashtra, 400601",
};

export const INSTAGRAM = {
  handle: "@maiee.sarees",
  profileUrl: "https://www.instagram.com/maiee.sarees",
};

export const WHATSAPP_MESSAGE =
  "Hi Maiee! I'd like to know more about your saree collection.";

export const WHATSAPP_URL = `https://wa.me/${STORE_CONTACT.phoneDigits}?text=${encodeURIComponent(
  WHATSAPP_MESSAGE,
)}`;

export type CollectionSlug =
  | "new-arrivals"
  | "banarasi"
  | "kanjivaram"
  | "pure-silk"
  | "party-sarees"
  | "office-sarees";

export const COLLECTION_ROUTE_MAP: Record<CollectionSlug, string> = {
  "new-arrivals": "/collections/new-arrivals",
  banarasi: "/collections/banarasi",
  kanjivaram: "/collections/kanjivaram",
  "pure-silk": "/collections/pure-silk",
  "party-sarees": "/collections/party-sarees",
  "office-sarees": "/collections/office-sarees",
};

export const COLLECTION_LINKS: Array<{
  slug: CollectionSlug;
  label: string;
  href: string;
}> = [
  { slug: "new-arrivals", label: "New Arrivals", href: COLLECTION_ROUTE_MAP["new-arrivals"] },
  { slug: "pure-silk", label: "Pure Silk Sarees", href: COLLECTION_ROUTE_MAP["pure-silk"] },
  { slug: "banarasi", label: "Banarasi Sarees", href: COLLECTION_ROUTE_MAP.banarasi },
  { slug: "kanjivaram", label: "Kanjivaram Sarees", href: COLLECTION_ROUTE_MAP.kanjivaram },
  { slug: "party-sarees", label: "Party Sarees", href: COLLECTION_ROUTE_MAP["party-sarees"] },
  { slug: "office-sarees", label: "Office Sarees", href: COLLECTION_ROUTE_MAP["office-sarees"] },
];

export const CORE_COLLECTION_LINKS: Array<{
  slug: Exclude<CollectionSlug, "new-arrivals">;
  label: string;
  href: string;
}> = [
  { slug: "pure-silk", label: "Pure Silk Sarees", href: COLLECTION_ROUTE_MAP["pure-silk"] },
  { slug: "banarasi", label: "Banarasi Sarees", href: COLLECTION_ROUTE_MAP.banarasi },
  { slug: "kanjivaram", label: "Kanjivaram Sarees", href: COLLECTION_ROUTE_MAP.kanjivaram },
  { slug: "party-sarees", label: "Party Sarees", href: COLLECTION_ROUTE_MAP["party-sarees"] },
  { slug: "office-sarees", label: "Office Sarees", href: COLLECTION_ROUTE_MAP["office-sarees"] },
];

export const ALL_COLLECTIONS_ROUTE = "/collections";
