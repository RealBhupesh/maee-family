import type { CollectionSlug } from "@/lib/store-config";
import { getAllProducts } from "@/lib/api";

const COLLECTION_SYNONYMS: Record<string, CollectionSlug> = {
  banarasi: "banarasi",
  "banarasi-sarees": "banarasi",
  kanjivaram: "kanjivaram",
  kanjeevaram: "kanjivaram",
  "kanjivaram-sarees": "kanjivaram",
  "pure-silk": "pure-silk",
  "pure-silk-sarees": "pure-silk",
  "party-sarees": "party-sarees",
  "party-favourites": "party-sarees",
  "party-favorites": "party-sarees",
  "office-sarees": "office-sarees",
  "office-essentials": "office-sarees",
  "new-arrivals": "new-arrivals",
};

const KNOWN_COLORS = [
  "red",
  "maroon",
  "blue",
  "royal blue",
  "green",
  "emerald",
  "gold",
  "beige",
  "pink",
  "purple",
  "black",
  "white",
  "yellow",
  "orange",
  "indigo",
] as const;

const KNOWN_FABRICS = [
  "pure silk",
  "kanjivaram silk",
  "banarasi silk",
  "katan silk",
  "tussar silk",
  "cotton silk",
  "linen",
  "cotton",
] as const;

const KNOWN_TYPES = ["bridal", "party", "office", "festive", "daily wear", "heritage"] as const;

export interface CatalogVariant {
  id: string;
  color_name: string;
  color_hex: string;
  stock_quantity: number;
  images: string[];
}

export interface CatalogProduct {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  fabric: string;
  type: string;
  images: string[];
  variants: CatalogVariant[];
  collectionSlugs: CollectionSlug[];
  tags: {
    colors: string[];
    fabrics: string[];
    types: string[];
  };
}

export interface CatalogFilters {
  query?: string;
  colors?: string[];
  fabrics?: string[];
  types?: string[];
  minPrice?: number;
  maxPrice?: number;
}

export interface DeliveryEstimate {
  available: boolean;
  shippingCharge: number;
  freeShipping: boolean;
  eta: string;
  message: string;
}

type RawProduct = Record<string, unknown>;

const FALLBACK_PRODUCTS: CatalogProduct[] = [
  {
    id: "maiee-1",
    slug: "royal-blue-kanjivaram-silk",
    name: "Royal Blue Kanjivaram Silk",
    description: "Temple-border kanjivaram weave crafted for heirloom dressing.",
    price: 45000,
    stock: 5,
    fabric: "Kanjivaram Silk",
    type: "Party",
    images: ["/images/categories/kanjivaram.jpg", "/images/hero/hero-1.jpg"],
    variants: [
      {
        id: "maiee-1-blue",
        color_name: "Royal Blue",
        color_hex: "#2D4F9B",
        stock_quantity: 3,
        images: ["/images/categories/kanjivaram.jpg"],
      },
      {
        id: "maiee-1-maroon",
        color_name: "Maroon",
        color_hex: "#6E0C1E",
        stock_quantity: 2,
        images: ["/images/hero/hero-1.jpg"],
      },
    ],
    collectionSlugs: ["kanjivaram", "pure-silk", "party-sarees"],
    tags: {
      colors: ["Royal Blue", "Maroon"],
      fabrics: ["Kanjivaram Silk", "Pure Silk"],
      types: ["Party", "Heritage"],
    },
  },
  {
    id: "maiee-2",
    slug: "deep-maroon-banarasi-zari",
    name: "Deep Maroon Banarasi Zari",
    description: "Classic Banarasi zari detailing for celebratory occasions.",
    price: 38500,
    stock: 4,
    fabric: "Banarasi Silk",
    type: "Party",
    images: ["/images/categories/banarasi.jpg", "/images/hero/hero-2.jpg"],
    variants: [
      {
        id: "maiee-2-maroon",
        color_name: "Maroon",
        color_hex: "#5E1124",
        stock_quantity: 4,
        images: ["/images/categories/banarasi.jpg"],
      },
    ],
    collectionSlugs: ["banarasi", "party-sarees", "new-arrivals"],
    tags: {
      colors: ["Maroon"],
      fabrics: ["Banarasi Silk"],
      types: ["Party", "Festive"],
    },
  },
  {
    id: "maiee-3",
    slug: "pastel-office-cotton-silk",
    name: "Pastel Office Cotton Silk",
    description: "Lightweight cotton-silk blend for long office days.",
    price: 8200,
    stock: 12,
    fabric: "Cotton Silk",
    type: "Office",
    images: ["/images/categories/office-essentials.jpg", "/images/hero/hero-3.jpg"],
    variants: [
      {
        id: "maiee-3-beige",
        color_name: "Beige",
        color_hex: "#D7C1A8",
        stock_quantity: 6,
        images: ["/images/categories/office-essentials.jpg"],
      },
      {
        id: "maiee-3-indigo",
        color_name: "Indigo",
        color_hex: "#2E3C6F",
        stock_quantity: 6,
        images: ["/images/hero/hero-3.jpg"],
      },
    ],
    collectionSlugs: ["office-sarees"],
    tags: {
      colors: ["Beige", "Indigo"],
      fabrics: ["Cotton Silk"],
      types: ["Office", "Daily Wear"],
    },
  },
  {
    id: "maiee-4",
    slug: "golden-beige-pure-silk",
    name: "Golden Beige Pure Silk",
    description: "Refined pure silk drape with zari highlights.",
    price: 29500,
    stock: 7,
    fabric: "Pure Silk",
    type: "Heritage",
    images: ["/images/categories/silk-sarees.jpg", "/images/categories/new-arrivals.jpg"],
    variants: [
      {
        id: "maiee-4-gold",
        color_name: "Gold",
        color_hex: "#C8A152",
        stock_quantity: 7,
        images: ["/images/categories/silk-sarees.jpg"],
      },
    ],
    collectionSlugs: ["pure-silk", "new-arrivals"],
    tags: {
      colors: ["Gold", "Beige"],
      fabrics: ["Pure Silk"],
      types: ["Heritage", "Festive"],
    },
  },
  {
    id: "maiee-5",
    slug: "emerald-kanjivaram-party-edit",
    name: "Emerald Kanjivaram Party Edit",
    description: "Statement kanjivaram saree designed for evening celebrations.",
    price: 51000,
    stock: 2,
    fabric: "Kanjivaram Silk",
    type: "Party",
    images: ["/images/categories/party-favourites.jpg", "/images/categories/kanjivaram.jpg"],
    variants: [
      {
        id: "maiee-5-emerald",
        color_name: "Emerald",
        color_hex: "#176A52",
        stock_quantity: 2,
        images: ["/images/categories/party-favourites.jpg"],
      },
    ],
    collectionSlugs: ["kanjivaram", "party-sarees", "pure-silk"],
    tags: {
      colors: ["Emerald"],
      fabrics: ["Kanjivaram Silk", "Pure Silk"],
      types: ["Party"],
    },
  },
  {
    id: "maiee-6",
    slug: "new-arrival-banarasi-rose",
    name: "New Arrival Banarasi Rose",
    description: "Freshly launched Banarasi weave in rich rose tones.",
    price: 32800,
    stock: 6,
    fabric: "Banarasi Silk",
    type: "Festive",
    images: ["/images/categories/new-arrivals.jpg", "/images/categories/banarasi.jpg"],
    variants: [
      {
        id: "maiee-6-rose",
        color_name: "Pink",
        color_hex: "#C16B8E",
        stock_quantity: 6,
        images: ["/images/categories/new-arrivals.jpg"],
      },
    ],
    collectionSlugs: ["new-arrivals", "banarasi", "party-sarees"],
    tags: {
      colors: ["Pink"],
      fabrics: ["Banarasi Silk"],
      types: ["Festive", "Party"],
    },
  },
];

function toText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function toNumber(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function toTagArray(value: unknown, depth = 0): string[] {
  if (depth > 4 || value == null) return [];

  if (Array.isArray(value)) {
    return value.flatMap((item) => toTagArray(item, depth + 1));
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];

    if (
      (trimmed.startsWith("[") && trimmed.endsWith("]")) ||
      (trimmed.startsWith("{") && trimmed.endsWith("}"))
    ) {
      try {
        return toTagArray(JSON.parse(trimmed), depth + 1);
      } catch {
        // Fall through to comma-separated parsing.
      }
    }

    return trimmed
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (typeof value === "object") {
    const row = value as Record<string, unknown>;

    const preferredKeys = [
      "tags",
      "tag",
      "name",
      "label",
      "value",
      "color",
      "colour",
      "colors",
      "colours",
      "fabric",
      "fabrics",
      "type",
      "types",
    ];

    const preferredValues = preferredKeys
      .filter((key) => key in row)
      .flatMap((key) => toTagArray(row[key], depth + 1));

    if (preferredValues.length > 0) {
      return preferredValues;
    }

    return Object.values(row).flatMap((item) => toTagArray(item, depth + 1));
  }

  return [];
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function dedupeCaseInsensitive(values: string[]): string[] {
  const map = new Map<string, string>();
  for (const value of values) {
    const cleaned = value.trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!map.has(key)) {
      map.set(key, cleaned);
    }
  }
  return Array.from(map.values());
}

function toTitleCase(input: string): string {
  return input
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function normalizeCollectionSlug(input: string): CollectionSlug | null {
  const key = slugify(input);
  return COLLECTION_SYNONYMS[key] ?? null;
}

function extractColors(seed: string[]): string[] {
  const normalized = seed.join(" ").toLowerCase();
  const exactSeed = seed.filter((value) => KNOWN_COLORS.some((color) => value.toLowerCase() === color));
  const prefixed = seed
    .map((value) => value.match(/^(?:color|colour)s?\s*[:=-]\s*(.+)$/i)?.[1] || "")
    .map((value) => value.trim())
    .filter(Boolean)
    .map(toTitleCase);
  const detected = KNOWN_COLORS.filter((color) => normalized.includes(color)).map(toTitleCase);
  return dedupeCaseInsensitive([...exactSeed, ...prefixed, ...detected]);
}

function extractFabrics(seed: string[]): string[] {
  const normalized = seed.join(" ").toLowerCase();
  const exactSeed = seed.filter((value) => KNOWN_FABRICS.some((fabric) => value.toLowerCase() === fabric));
  const detected = KNOWN_FABRICS.filter((fabric) => normalized.includes(fabric)).map(toTitleCase);
  return dedupeCaseInsensitive([...exactSeed, ...detected]);
}

function extractTypes(seed: string[]): string[] {
  const normalized = seed.join(" ").toLowerCase();
  const exactSeed = seed.filter((value) => KNOWN_TYPES.some((type) => value.toLowerCase() === type));
  const detected = KNOWN_TYPES.filter((type) => normalized.includes(type)).map(toTitleCase);
  return dedupeCaseInsensitive([...exactSeed, ...detected]);
}

function inferCollectionsFromText(texts: string[]): CollectionSlug[] {
  const possible = texts
    .flatMap((text) => text.split(/[\s,|/]+/g))
    .map((text) => normalizeCollectionSlug(text))
    .filter((value): value is CollectionSlug => value !== null);

  const joined = texts.join(" ").toLowerCase();
  if (joined.includes("banarasi")) possible.push("banarasi");
  if (joined.includes("kanj")) possible.push("kanjivaram");
  if (joined.includes("office")) possible.push("office-sarees");
  if (joined.includes("party") || joined.includes("festive")) possible.push("party-sarees");
  if (joined.includes("pure silk") || joined.includes("silk")) possible.push("pure-silk");
  if (joined.includes("new arrival") || joined.includes("new-arrival")) possible.push("new-arrivals");

  return Array.from(new Set(possible));
}

function normalizeVariant(input: unknown): CatalogVariant | null {
  if (!input || typeof input !== "object") return null;
  const row = input as Record<string, unknown>;
  const generatedId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `variant-${Math.random().toString(36).slice(2, 10)}`;
  const id = toText(row.id) || generatedId;
  const colorName = toText(row.color_name || row.color || row.name) || "Default";
  const colorHex = toText(row.color_hex || row.color_value || row.hex) || "#B9A28B";
  const stockQuantity = Math.max(0, Math.floor(toNumber(row.stock_quantity || row.stock)));
  const images = toStringArray(row.images);

  return {
    id,
    color_name: colorName,
    color_hex: colorHex,
    stock_quantity: stockQuantity,
    images,
  };
}

export function normalizeCatalogProduct(input: unknown): CatalogProduct | null {
  if (!input || typeof input !== "object") return null;
  const row = input as RawProduct;
  const id = toText(row.id) || "";
  if (!id) return null;

  const categoryName =
    row.categories && typeof row.categories === "object"
      ? toText((row.categories as Record<string, unknown>).name)
      : "";

  const name = toText(row.name || row.title) || "Maiee Saree";
  const rawSlug = toText(row.slug);
  const slug = rawSlug ? slugify(rawSlug) : slugify(name);
  const price = toNumber(row.price || row.base_price);
  const description = toText(row.description);
  const fabric = toText(row.fabric || row.category) || categoryName || "Pure Silk";
  const type = toText(row.type || row.occasion) || "Heritage";

  const variantsFromRow = Array.isArray(row.variants) ? row.variants : row.product_variants;
  const variants = Array.isArray(variantsFromRow)
    ? variantsFromRow.map(normalizeVariant).filter((variant): variant is CatalogVariant => variant !== null)
    : [];

  const rowImages = dedupeCaseInsensitive([
    ...toStringArray(row.images),
    ...variants.flatMap((variant) => variant.images),
  ]);
  const images = rowImages.length > 0 ? rowImages : ["/images/categories/silk-sarees.jpg"];

  const tags = dedupeCaseInsensitive([
    ...toTagArray(row.tags),
    ...toTagArray(row.tag),
    ...toTagArray(row.product_tags),
    ...toTagArray(row.meta_tags),
    ...toTagArray(row.keywords),
  ]);
  const collectionSlugs = inferCollectionsFromText([
    name,
    fabric,
    type,
    ...tags,
    toText(row.collection),
    toText(row.collection_slug),
  ]);

  const stockFromVariants = variants.reduce((sum, variant) => sum + variant.stock_quantity, 0);
  const stock = Math.max(
    0,
    Math.floor(toNumber(row.stock || row.stock_quantity || (stockFromVariants > 0 ? stockFromVariants : 0))),
  );

  const colorSeeds = dedupeCaseInsensitive([
    ...variants.map((variant) => variant.color_name),
    ...tags,
    name,
  ]);
  const fabricSeeds = dedupeCaseInsensitive([fabric, ...tags, name]);
  const typeSeeds = dedupeCaseInsensitive([type, ...tags, name]);

  return {
    id,
    slug: slug || `${id}`.toLowerCase(),
    name,
    description,
    price,
    stock,
    fabric,
    type,
    images,
    variants,
    collectionSlugs: collectionSlugs.length > 0 ? collectionSlugs : ["pure-silk"],
    tags: {
      colors: extractColors(colorSeeds),
      fabrics: extractFabrics(fabricSeeds),
      types: extractTypes(typeSeeds),
    },
  };
}

export async function fetchCatalogProducts(): Promise<CatalogProduct[]> {
  try {
    const response = await getAllProducts();
    const data = response.data;

    if (!data || data.length === 0) {
      return FALLBACK_PRODUCTS;
    }

    const normalized = data
      .map((item) => normalizeCatalogProduct(item))
      .filter((item): item is CatalogProduct => item !== null);

    return normalized.length > 0 ? normalized : FALLBACK_PRODUCTS;
  } catch {
    return FALLBACK_PRODUCTS;
  }
}

export function getFallbackProducts(): CatalogProduct[] {
  return FALLBACK_PRODUCTS;
}

export function filterProducts(products: CatalogProduct[], filters: CatalogFilters): CatalogProduct[] {
  const query = (filters.query || "").trim().toLowerCase();
  const selectedColors = new Set((filters.colors || []).map((value) => value.toLowerCase()));
  const selectedFabrics = new Set((filters.fabrics || []).map((value) => value.toLowerCase()));
  const selectedTypes = new Set((filters.types || []).map((value) => value.toLowerCase()));
  const minPrice = filters.minPrice ?? 0;
  const maxPrice = filters.maxPrice ?? Number.MAX_SAFE_INTEGER;

  return products.filter((product) => {
    const searchable = [
      product.name,
      product.description,
      product.fabric,
      product.type,
      ...product.tags.colors,
      ...product.tags.fabrics,
      ...product.tags.types,
    ]
      .join(" ")
      .toLowerCase();

    if (query && !searchable.includes(query)) return false;
    if (product.price < minPrice || product.price > maxPrice) return false;

    if (selectedColors.size > 0) {
      const colors = product.tags.colors.map((value) => value.toLowerCase());
      if (!colors.some((color) => selectedColors.has(color))) return false;
    }

    if (selectedFabrics.size > 0) {
      const fabrics = product.tags.fabrics.map((value) => value.toLowerCase());
      if (!fabrics.some((fabric) => selectedFabrics.has(fabric))) return false;
    }

    if (selectedTypes.size > 0) {
      const types = product.tags.types.map((value) => value.toLowerCase());
      if (!types.some((type) => selectedTypes.has(type))) return false;
    }

    return true;
  });
}

export function filterProductsByCollection(products: CatalogProduct[], slug: CollectionSlug): CatalogProduct[] {
  return products.filter((product) => product.collectionSlugs.includes(slug));
}

export function sortProducts(
  products: CatalogProduct[],
  sortBy: "featured" | "price-low" | "price-high" | "newest",
): CatalogProduct[] {
  const list = [...products];
  if (sortBy === "price-low") {
    return list.sort((a, b) => a.price - b.price);
  }
  if (sortBy === "price-high") {
    return list.sort((a, b) => b.price - a.price);
  }
  if (sortBy === "newest") {
    return list.sort((a, b) => b.id.localeCompare(a.id));
  }
  return list;
}

export function getFilterOptions(products: CatalogProduct[]) {
  const colors = dedupeCaseInsensitive(products.flatMap((product) => product.tags.colors)).sort((a, b) =>
    a.localeCompare(b),
  );
  const fabrics = dedupeCaseInsensitive(products.flatMap((product) => product.tags.fabrics)).sort((a, b) =>
    a.localeCompare(b),
  );
  const types = dedupeCaseInsensitive(products.flatMap((product) => product.tags.types)).sort((a, b) =>
    a.localeCompare(b),
  );

  const prices = products.map((product) => product.price);
  const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;

  return { colors, fabrics, types, minPrice, maxPrice };
}

export function getProductBySlug(products: CatalogProduct[], slug: string): CatalogProduct | null {
  const normalized = slugify(slug);
  return (
    products.find((product) => product.slug === normalized || slugify(product.name) === normalized) ?? null
  );
}

export function getFeaturedHeritageProducts(products: CatalogProduct[], limit = 4): CatalogProduct[] {
  const heritage = products.filter(
    (product) =>
      product.collectionSlugs.includes("banarasi") || product.collectionSlugs.includes("kanjivaram"),
  );
  return (heritage.length > 0 ? heritage : products).slice(0, limit);
}

export function getDeliveryEstimate(pincode: string, subtotal: number): DeliveryEstimate {
  const clean = pincode.replace(/\D/g, "");
  if (clean.length !== 6) {
    return {
      available: false,
      shippingCharge: 0,
      freeShipping: false,
      eta: "",
      message: "Enter a valid 6-digit pincode to check delivery.",
    };
  }

  const metroPrefix = new Set(["400", "110", "560", "500", "600", "700"]);
  const prefix = clean.slice(0, 3);
  const isMetro = metroPrefix.has(prefix);
  const freeShipping = subtotal >= 5000 || isMetro;
  const shippingCharge = freeShipping ? 0 : 150;
  const eta = isMetro ? "2-4 business days" : "4-7 business days";

  return {
    available: true,
    shippingCharge,
    freeShipping,
    eta,
    message: freeShipping
      ? `Delivery available. Free shipping. ETA ${eta}.`
      : `Delivery available. Shipping charge ₹${shippingCharge}. ETA ${eta}.`,
  };
}
