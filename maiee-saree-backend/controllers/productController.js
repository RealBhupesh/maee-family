const supabase = require('../config/supabase');
const { fetchCatalogProducts, findProductBySlug, collectTags, listFeaturedProducts, listNewArrivals } = require('../utils/catalog');
const { updateStore, readStore } = require('../utils/runtimeStore');
const {
  toNumber,
  parseTagInput,
  normalizeTagName,
  slugify,
  mapProductRow,
  ensureUniquePush,
} = require('../utils/helpers');

async function uploadProductImages(files = []) {
  if (!Array.isArray(files) || files.length === 0) return [];
  const urls = [];

  for (const file of files) {
    const safeName = String(file.originalname || 'image').replace(/\s+/g, '_');
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(fileName, file.buffer, { contentType: file.mimetype });

    if (uploadError) {
      throw new Error(`Failed to upload ${safeName}: ${uploadError.message}`);
    }

    const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(fileName);
    if (urlData?.publicUrl) {
      urls.push(urlData.publicUrl);
    }
  }

  return urls;
}

function extractTagsFromBody(body = {}) {
  return parseTagInput(body.tags || body.tag || body.meta_tags || body.keywords || []);
}

function syncTagsToStore(store, productId, tagNames = []) {
  if (!store.productTags || typeof store.productTags !== 'object') {
    store.productTags = {};
  }

  store.productTags[productId] = Array.from(
    new Set(tagNames.map((tag) => normalizeTagName(tag)).filter(Boolean)),
  );

  if (!Array.isArray(store.tags)) {
    store.tags = [];
  }

  for (const name of store.productTags[productId]) {
    const slug = slugify(name);
    if (!slug) continue;

    const exists = store.tags.some((tag) => tag.slug === slug);
    if (!exists) {
      store.tags.push({ name, slug });
    }
  }
}

async function fetchProductById(productId) {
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
    .eq('id', productId)
    .single();

  if (error) throw error;
  return data;
}

exports.getAllProducts = async (_req, res) => {
  try {
    const { products, store } = await fetchCatalogProducts({ includeArchived: false });
    const tags = collectTags(products, store);

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
      tags,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getAllProductsForAdmin = async (req, res) => {
  try {
    const status = String(req.query.status || '').trim().toLowerCase();
    const search = String(req.query.search || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim().toLowerCase();
    const lowStockThreshold = Math.max(0, Math.floor(toNumber(req.query.lowStockThreshold, 5)));
    const { products, store } = await fetchCatalogProducts({ includeArchived: true });
    const tags = collectTags(products, store);

    const data = products
      .filter((product) => {
        if (!status) return true;
        if (status === 'active') return product.isActive !== false;
        if (status === 'archived') return product.isActive === false;
        if (status === 'low-stock') return Number(product.stock || 0) > 0 && Number(product.stock || 0) <= lowStockThreshold;
        if (status === 'out-of-stock') return Number(product.stock || 0) <= 0;
        return true;
      })
      .filter((product) => !category || String(product.category || '').toLowerCase() === category)
      .filter((product) => {
        if (!search) return true;
        const haystack = [
          product.id,
          product.title,
          product.category,
          ...(product.tags || []).map((tag) => tag.name),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(search);
      })
      .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());

    return res.status(200).json({ success: true, count: data.length, data, tags });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getProductBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const { products } = await fetchCatalogProducts({ includeArchived: false });
    const product = findProductBySlug(products, slug);

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    return res.status(200).json({ success: true, data: product });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getFeaturedProducts = async (_req, res) => {
  try {
    const { products, store } = await fetchCatalogProducts({ includeArchived: false });
    const featured = listFeaturedProducts(products, store);
    res.status(200).json({ success: true, count: featured.length, data: featured });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getNewArrivals = async (_req, res) => {
  try {
    const { products } = await fetchCatalogProducts({ includeArchived: false });
    const latest = listNewArrivals(products, 20);
    res.status(200).json({ success: true, count: latest.length, data: latest });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getProductsByCategory = async (req, res) => {
  try {
    const categorySlug = slugify(req.params.slug);
    const { products } = await fetchCatalogProducts({ includeArchived: false });
    const data = products.filter((product) => slugify(product.category) === categorySlug);
    res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const title = req.body.title || req.body.name;
    const description = req.body.description || '';
    const basePrice = toNumber(req.body.base_price ?? req.body.price, NaN);
    const category = req.body.category || req.body.fabric || 'General';
    const stock = Math.max(0, Math.floor(toNumber(req.body.stock, 0)));
    const colorName = req.body.color_name || req.body.color || 'Standard';
    const colorHex = req.body.color_hex || req.body.color_value || '#7A2E2E';
    const isFeatured = String(req.body.isFeatured || req.body.is_featured || '').toLowerCase() === 'true';
    const tagNames = extractTagsFromBody(req.body);

    if (!title || !Number.isFinite(basePrice)) {
      return res.status(400).json({ success: false, error: 'title and base_price/price are required' });
    }

    const imageUrls = await uploadProductImages(req.files || []);

    const { data: product, error: productError } = await supabase
      .from('products')
      .insert([
        {
          title,
          description,
          base_price: basePrice,
          category,
        },
      ])
      .select()
      .single();

    if (productError) throw productError;

    const { error: variantError } = await supabase.from('product_variants').insert([
      {
        product_id: product.id,
        color_name: colorName,
        color_hex: colorHex,
        color_value: colorHex,
        stock_quantity: stock,
        images: imageUrls,
      },
    ]);

    if (variantError) throw variantError;

    updateStore((store) => {
      syncTagsToStore(store, product.id, tagNames);
      if (isFeatured) {
        ensureUniquePush(store.featuredProductIds, product.id);
      }
      store.archivedProductIds = (store.archivedProductIds || []).filter((id) => id !== product.id);
    });

    const fullProduct = await fetchProductById(product.id);
    const store = readStore();
    const mapped = mapProductRow(fullProduct, store);

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: mapped,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const payload = {};
    if (req.body.title || req.body.name) payload.title = req.body.title || req.body.name;
    if (req.body.description !== undefined) payload.description = req.body.description;
    if (req.body.base_price !== undefined || req.body.price !== undefined) {
      payload.base_price = toNumber(req.body.base_price ?? req.body.price, NaN);
    }
    if (req.body.category || req.body.fabric) payload.category = req.body.category || req.body.fabric;

    if (Object.keys(payload).length > 0) {
      const { error: updateError } = await supabase.from('products').update(payload).eq('id', id);
      if (updateError) throw updateError;
    }

    const variantPayload = {};
    if (req.body.stock !== undefined) {
      variantPayload.stock_quantity = Math.max(0, Math.floor(toNumber(req.body.stock, 0)));
    }
    if (req.body.color_name || req.body.color) variantPayload.color_name = req.body.color_name || req.body.color;
    if (req.body.color_hex || req.body.color_value) {
      const shade = req.body.color_hex || req.body.color_value;
      variantPayload.color_hex = shade;
      variantPayload.color_value = shade;
    }

    if (Object.keys(variantPayload).length > 0) {
      const variantId = req.body.variant_id || req.body.variantId;
      let query = supabase.from('product_variants').update(variantPayload);
      query = variantId ? query.eq('id', variantId) : query.eq('product_id', id);
      const { error: variantError } = await query;
      if (variantError) throw variantError;
    }

    if (req.files && req.files.length > 0) {
      const imageUrls = await uploadProductImages(req.files);
      const { error: imageVariantError } = await supabase
        .from('product_variants')
        .update({ images: imageUrls })
        .eq('product_id', id);
      if (imageVariantError) throw imageVariantError;
    }

    const parsedTags = extractTagsFromBody(req.body);
    const hasTags = parsedTags.length > 0 || req.body.tags !== undefined;

    updateStore((store) => {
      if (hasTags) {
        syncTagsToStore(store, id, parsedTags);
      }

      const featuredFlag = req.body.isFeatured ?? req.body.is_featured;
      if (featuredFlag !== undefined) {
        const shouldFeature = String(featuredFlag).toLowerCase() === 'true' || featuredFlag === true;
        store.featuredProductIds = (store.featuredProductIds || []).filter((pid) => pid !== id);
        if (shouldFeature) {
          ensureUniquePush(store.featuredProductIds, id);
        }
      }

      const activeFlag = req.body.isActive ?? req.body.is_active;
      if (activeFlag !== undefined) {
        const shouldBeActive = String(activeFlag).toLowerCase() === 'true' || activeFlag === true;
        store.archivedProductIds = (store.archivedProductIds || []).filter((pid) => pid !== id);
        if (!shouldBeActive) {
          ensureUniquePush(store.archivedProductIds, id);
        }
      }
    });

    const fullProduct = await fetchProductById(id);
    const store = readStore();
    const mapped = mapProductRow(fullProduct, store);

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: mapped,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.patchProductStock = async (req, res) => {
  try {
    const { id } = req.params;
    const stock = Math.max(0, Math.floor(toNumber(req.body.stock, NaN)));

    if (!Number.isFinite(stock)) {
      return res.status(400).json({ success: false, error: 'stock must be a valid number' });
    }

    const { error } = await supabase
      .from('product_variants')
      .update({ stock_quantity: stock })
      .eq('product_id', id);

    if (error) throw error;

    const fullProduct = await fetchProductById(id);
    const store = readStore();
    const mapped = mapProductRow(fullProduct, store);
    return res.status(200).json({ success: true, data: mapped });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const hardDelete = String(req.query.hard || '').toLowerCase() === 'true';

    if (hardDelete) {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;

      updateStore((store) => {
        delete store.productTags?.[id];
        store.featuredProductIds = (store.featuredProductIds || []).filter((pid) => pid !== id);
        store.archivedProductIds = (store.archivedProductIds || []).filter((pid) => pid !== id);
      });

      return res.status(200).json({ success: true, message: 'Product deleted permanently' });
    }

    updateStore((store) => {
      ensureUniquePush(store.archivedProductIds, id);
      store.featuredProductIds = (store.featuredProductIds || []).filter((pid) => pid !== id);
    });

    return res.status(200).json({ success: true, message: 'Product archived (soft delete)' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.attachTagsToProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const tags = extractTagsFromBody(req.body);

    if (tags.length === 0) {
      return res.status(400).json({ success: false, error: 'Provide at least one tag' });
    }

    updateStore((store) => {
      const existing = parseTagInput(store.productTags?.[id]);
      syncTagsToStore(store, id, [...existing, ...tags]);
    });

    return res.status(200).json({ success: true, message: 'Tags attached successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.removeTagFromProduct = async (req, res) => {
  try {
    const { id, tagId } = req.params;
    const tagKey = slugify(tagId);

    updateStore((store) => {
      const existing = parseTagInput(store.productTags?.[id]);
      store.productTags[id] = existing.filter((tag) => slugify(tag) !== tagKey);
    });

    return res.status(200).json({ success: true, message: 'Tag removed successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
