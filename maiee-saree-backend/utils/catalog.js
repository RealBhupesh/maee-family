const supabase = require('../config/supabase');
const { readStore } = require('./runtimeStore');
const { mapProductRow, slugify, uniqCaseInsensitive } = require('./helpers');

async function fetchCatalogProducts(options = {}) {
  const includeArchived = options.includeArchived === true;
  const { data, error } = await supabase
    .from('products')
    .select(
      `
      *,
      product_variants (
        id,
        product_id,
        color_name,
        color_hex,
        color_value,
        stock_quantity,
        images,
        created_at
      )
    `,
    )
    .order('created_at', { ascending: false });

  if (error) throw error;

  const store = readStore();
  const mapped = (data || []).map((row) => mapProductRow(row, store));
  const products = includeArchived ? mapped : mapped.filter((item) => item.isActive !== false);
  return { products, store };
}

function findProductBySlug(products = [], slug) {
  const normalized = slugify(slug);
  return (
    products.find(
      (item) => item.slug === normalized || slugify(item.title || item.name) === normalized,
    ) || null
  );
}

function collectTags(products = [], store = readStore()) {
  const fromProducts = products.flatMap((product) =>
    (product.tags || []).map((tag) => ({
      name: tag.name,
      slug: tag.slug,
      usageCount: 1,
    })),
  );

  const fromStore = (store.tags || []).map((tag) => ({
    name: tag.name || '',
    slug: tag.slug || slugify(tag.name || ''),
    usageCount: 0,
  }));

  const combined = [...fromProducts, ...fromStore].filter((tag) => tag.name && tag.slug);
  const accumulator = new Map();

  for (const tag of combined) {
    const key = tag.slug;
    const existing = accumulator.get(key);
    if (!existing) {
      accumulator.set(key, {
        name: tag.name,
        slug: key,
        usageCount: tag.usageCount || 0,
      });
      continue;
    }

    existing.usageCount += tag.usageCount || 0;
  }

  return Array.from(accumulator.values()).sort((a, b) => a.name.localeCompare(b.name));
}

function listFeaturedProducts(products = [], store = readStore()) {
  const featuredSet = new Set(store.featuredProductIds || []);
  const featured = products.filter((product) => featuredSet.has(product.id));
  if (featured.length > 0) return featured;
  return products.slice(0, 8);
}

function listNewArrivals(products = [], limit = 20) {
  return [...products]
    .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
    .slice(0, limit);
}

function getTagNamesFromProducts(products = []) {
  return uniqCaseInsensitive(products.flatMap((product) => (product.tags || []).map((tag) => tag.name)));
}

module.exports = {
  fetchCatalogProducts,
  findProductBySlug,
  collectTags,
  listFeaturedProducts,
  listNewArrivals,
  getTagNamesFromProducts,
};
