const supabase = require('../config/supabase');
const { toNumber } = require('./helpers');

async function fetchProduct(productId) {
  const { data, error } = await supabase
    .from('products')
    .select('id, title, base_price')
    .eq('id', productId)
    .single();
  if (error) throw error;
  return data;
}

async function fetchVariants(productId) {
  const { data, error } = await supabase
    .from('product_variants')
    .select('id, product_id, color_name, stock_quantity')
    .eq('product_id', productId);
  if (error) throw error;
  return data || [];
}

function pickVariant(variants, preferredColor) {
  if (!Array.isArray(variants) || variants.length === 0) return null;
  const normalizedColor = String(preferredColor || '').trim().toLowerCase();
  if (normalizedColor) {
    const colorMatch = variants.find(
      (variant) => String(variant.color_name || '').trim().toLowerCase() === normalizedColor,
    );
    if (colorMatch) return colorMatch;
  }
  return variants[0];
}

async function deductInventoryForItems(items = []) {
  const updates = [];
  const normalizedItems = [];

  for (const item of items) {
    const productId = item.product_id || item.productId;
    const qty = Math.max(1, Math.floor(toNumber(item.quantity, 1)));
    if (!productId) {
      throw new Error('Each item must include product_id');
    }

    const product = await fetchProduct(productId);
    const variants = await fetchVariants(productId);
    const targetVariant = pickVariant(variants, item.color || item.color_name);

    if (!targetVariant) {
      throw new Error(`No variant found for product ${productId}`);
    }

    const currentStock = Math.max(0, Math.floor(toNumber(targetVariant.stock_quantity, 0)));
    if (currentStock < qty) {
      throw new Error(`Insufficient stock for product ${product.title}`);
    }

    const nextStock = currentStock - qty;
    const { error: updateError } = await supabase
      .from('product_variants')
      .update({ stock_quantity: nextStock })
      .eq('id', targetVariant.id);

    if (updateError) throw updateError;

    updates.push({
      variantId: targetVariant.id,
      previousStock: currentStock,
    });

    normalizedItems.push({
      product_id: productId,
      product_name: item.name || item.product_name || product.title || 'Saree',
      color_name: item.color || item.color_name || targetVariant.color_name || 'Default',
      quantity: qty,
      price_at_purchase: toNumber(item.price, toNumber(product.base_price, 0)),
    });
  }

  return { updates, normalizedItems };
}

async function rollbackVariantUpdates(updates = []) {
  for (const update of updates) {
    await supabase
      .from('product_variants')
      .update({ stock_quantity: update.previousStock })
      .eq('id', update.variantId);
  }
}

async function fetchOrderById(orderId) {
  const { data, error } = await supabase
    .from('orders')
    .select(
      `
      *,
      order_items (
        id,
        product_id,
        product_name,
        color_name,
        quantity,
        price_at_purchase
      )
    `,
    )
    .eq('id', orderId)
    .single();

  if (error) throw error;
  return data;
}

async function fetchOrderItems(orderId) {
  const { data, error } = await supabase
    .from('order_items')
    .select('id, product_id, color_name, quantity')
    .eq('order_id', orderId);

  if (error) throw error;
  return data || [];
}

async function restoreInventoryFromOrder(orderId) {
  const items = await fetchOrderItems(orderId);
  for (const item of items) {
    const variants = await fetchVariants(item.product_id);
    const targetVariant = pickVariant(variants, item.color_name);
    if (!targetVariant) continue;

    const currentStock = Math.max(0, Math.floor(toNumber(targetVariant.stock_quantity, 0)));
    const quantity = Math.max(1, Math.floor(toNumber(item.quantity, 1)));

    await supabase
      .from('product_variants')
      .update({ stock_quantity: currentStock + quantity })
      .eq('id', targetVariant.id);
  }
}

async function fetchAllOrders() {
  const { data, error } = await supabase
    .from('orders')
    .select(
      `
      *,
      order_items (
        id,
        product_id,
        product_name,
        color_name,
        quantity,
        price_at_purchase
      )
    `,
    )
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

module.exports = {
  fetchProduct,
  fetchVariants,
  deductInventoryForItems,
  rollbackVariantUpdates,
  fetchOrderById,
  fetchOrderItems,
  restoreInventoryFromOrder,
  fetchAllOrders,
};
