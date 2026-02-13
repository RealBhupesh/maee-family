function slugify(input) {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function toNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeTagName(input) {
  const text = String(input || '')
    .trim()
    .replace(/\s+/g, ' ');
  if (!text) return '';
  return text
    .split(' ')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

function parseTagInput(value) {
  if (value == null) return [];

  if (Array.isArray(value)) {
    return value
      .flatMap((item) => parseTagInput(item))
      .map(normalizeTagName)
      .filter(Boolean);
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];

    if (
      (trimmed.startsWith('[') && trimmed.endsWith(']')) ||
      (trimmed.startsWith('{') && trimmed.endsWith('}'))
    ) {
      try {
        return parseTagInput(JSON.parse(trimmed));
      } catch (_) {
        // Fall back to comma-separated handling.
      }
    }

    return trimmed
      .split(',')
      .map((item) => normalizeTagName(item))
      .filter(Boolean);
  }

  if (typeof value === 'object') {
    return Object.values(value).flatMap((item) => parseTagInput(item));
  }

  return [];
}

function uniqCaseInsensitive(values) {
  const seen = new Set();
  const output = [];

  for (const value of values || []) {
    const normalized = String(value || '').trim();
    if (!normalized) continue;
    const key = normalized.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      output.push(normalized);
    }
  }

  return output;
}

function inferTagsFromProduct(row = {}, variants = []) {
  const seed = [
    row.title,
    row.name,
    row.category,
    row.fabric,
    row.type,
    ...variants.map((variant) => variant.color_name || variant.color || ''),
  ]
    .map((value) => String(value || '').trim())
    .filter(Boolean);

  const inferred = [];
  for (const token of seed.join(' ').split(/[\s/|-]+/g)) {
    const clean = normalizeTagName(token);
    if (clean.length >= 3) inferred.push(clean);
  }

  if (row.category) inferred.push(normalizeTagName(row.category));

  return uniqCaseInsensitive(inferred).slice(0, 12);
}

function normalizeVariant(variant = {}) {
  return {
    id: variant.id,
    color_name: variant.color_name || 'Default',
    color_hex: variant.color_hex || variant.color_value || '#7A2E2E',
    color_value: variant.color_value || variant.color_hex || '#7A2E2E',
    stock_quantity: Math.max(0, Math.floor(toNumber(variant.stock_quantity, 0))),
    images: Array.isArray(variant.images) ? variant.images.filter(Boolean) : [],
    created_at: variant.created_at || null,
  };
}

function toTagObjects(tags = []) {
  return uniqCaseInsensitive(tags)
    .map((name) => ({ name: normalizeTagName(name), slug: slugify(name) }))
    .filter((tag) => Boolean(tag.name) && Boolean(tag.slug));
}

function getProductTags(productId, store, fallbackTags = []) {
  const runtimeTags = parseTagInput(store.productTags?.[productId]);
  const merged = uniqCaseInsensitive([...runtimeTags, ...fallbackTags]);
  return toTagObjects(merged);
}

function pickProductType(tags = []) {
  const lower = tags.map((tag) => tag.name.toLowerCase());
  if (lower.some((item) => item.includes('office'))) return 'Office';
  if (lower.some((item) => item.includes('party'))) return 'Party';
  if (lower.some((item) => item.includes('festive'))) return 'Festive';
  if (lower.some((item) => item.includes('bridal') || item.includes('wedding'))) return 'Bridal';
  return 'Heritage';
}

function mapProductRow(row = {}, store) {
  const variants = Array.isArray(row.product_variants)
    ? row.product_variants.map((item) => normalizeVariant(item))
    : [];

  const totalStock =
    variants.length > 0
      ? variants.reduce((acc, item) => acc + toNumber(item.stock_quantity, 0), 0)
      : Math.max(0, Math.floor(toNumber(row.stock_quantity, 0)));

  const derivedTags = inferTagsFromProduct(row, variants);
  const tags = getProductTags(row.id, store, derivedTags);
  const primaryImages = variants.flatMap((variant) => variant.images || []);
  const title = row.title || row.name || 'Maiee Saree';
  const slug = slugify(row.slug || title || row.id);
  const category = row.category || 'General';
  const archived = Array.isArray(store.archivedProductIds) && store.archivedProductIds.includes(row.id);
  const featured =
    Array.isArray(store.featuredProductIds) && store.featuredProductIds.includes(row.id);

  return {
    id: row.id,
    title,
    name: title,
    slug,
    description: row.description || '',
    base_price: toNumber(row.base_price, 0),
    price: toNumber(row.base_price, 0),
    category,
    fabric: row.fabric || category,
    type: row.type || pickProductType(tags),
    stock: totalStock,
    isActive: !archived,
    isFeatured: featured,
    tags,
    tag_slugs: tags.map((tag) => tag.slug),
    images: uniqCaseInsensitive(primaryImages),
    product_variants: variants,
    variants,
    created_at: row.created_at || null,
  };
}

function ensureUniquePush(list, value) {
  if (!Array.isArray(list)) return;
  if (!list.includes(value)) list.push(value);
}

module.exports = {
  slugify,
  toNumber,
  normalizeTagName,
  parseTagInput,
  uniqCaseInsensitive,
  inferTagsFromProduct,
  mapProductRow,
  toTagObjects,
  ensureUniquePush,
};
