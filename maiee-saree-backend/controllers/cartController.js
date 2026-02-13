const supabase = require('../config/supabase');
const { readStore, updateStore } = require('../utils/runtimeStore');
const { fetchCatalogProducts } = require('../utils/catalog');
const { generateId } = require('../utils/authRuntime');
const { toNumber } = require('../utils/helpers');

function getUserFromReq(req, store) {
  const userId = req.user?.id;
  if (!userId) return null;
  return store.users?.[userId] || null;
}

function normalizeCart(store, userId) {
  store.carts = store.carts || {};
  store.carts[userId] = store.carts[userId] || {
    items: [],
    couponCode: null,
    updatedAt: new Date().toISOString(),
  };
  return store.carts[userId];
}

async function hasPreviousOrders(email) {
  if (!email) return false;
  const { count, error } = await supabase
    .from('orders')
    .select('id', { count: 'exact', head: true })
    .eq('customer_email', email);
  if (error) return false;
  return Number(count || 0) > 0;
}

async function evaluateCoupon(store, user, code, subtotal, shippingFee) {
  if (!code) return { coupon: null, discount: 0, shippingFee };
  const key = String(code || '').trim().toUpperCase();
  const coupon = store.coupons?.[key];
  if (!coupon || coupon.active === false) {
    return { error: 'Invalid coupon code' };
  }

  if (coupon.minOrderAmount && subtotal < toNumber(coupon.minOrderAmount, 0)) {
    return { error: `Coupon requires minimum order of ${coupon.minOrderAmount}` };
  }

  if (coupon.firstOrderOnly) {
    const used = await hasPreviousOrders(user.email);
    if (used) {
      return { error: 'This coupon is only valid for first order' };
    }
  }

  let discount = 0;
  let nextShippingFee = shippingFee;

  if (coupon.type === 'FLAT') {
    discount = Math.min(subtotal, toNumber(coupon.amount, 0));
  } else if (coupon.type === 'PERCENT') {
    discount = (subtotal * toNumber(coupon.percentage, 0)) / 100;
    if (coupon.maxDiscount) {
      discount = Math.min(discount, toNumber(coupon.maxDiscount, discount));
    }
  } else if (coupon.type === 'FREE_SHIPPING') {
    nextShippingFee = 0;
  }

  return {
    coupon: {
      code: coupon.code,
      type: coupon.type,
    },
    discount: Number(discount.toFixed(2)),
    shippingFee: Number(nextShippingFee.toFixed(2)),
  };
}

async function buildCartResponse(store, user) {
  const cart = normalizeCart(store, user.id);
  const { products } = await fetchCatalogProducts({ includeArchived: false });
  const productMap = new Map(products.map((product) => [String(product.id), product]));

  const items = [];
  for (const item of cart.items || []) {
    const product = productMap.get(String(item.productId));
    if (!product) continue;

    const variant =
      (product.variants || []).find(
        (candidate) => String(candidate.color_name || '').toLowerCase() === String(item.color || '').toLowerCase(),
      ) || product.variants?.[0] || null;
    const unitPrice = toNumber(item.unitPrice, toNumber(product.price, 0));
    const quantity = Math.max(1, Math.floor(toNumber(item.quantity, 1)));

    items.push({
      id: item.id,
      productId: product.id,
      name: product.name || product.title,
      slug: product.slug,
      color: item.color || variant?.color_name || 'Default',
      quantity,
      price: unitPrice,
      total: Number((quantity * unitPrice).toFixed(2)),
      stock: product.stock,
      image: (variant?.images && variant.images[0]) || (product.images && product.images[0]) || '',
    });
  }

  const subtotal = items.reduce((acc, item) => acc + toNumber(item.total, 0), 0);
  const baseShippingFee = subtotal >= 5000 ? 0 : 150;
  const couponResult = await evaluateCoupon(store, user, cart.couponCode, subtotal, baseShippingFee);
  const discount = couponResult.error ? 0 : couponResult.discount;
  const shippingFee = couponResult.error ? baseShippingFee : couponResult.shippingFee;
  const total = Number(Math.max(0, subtotal + shippingFee - discount).toFixed(2));

  return {
    items,
    summary: {
      subtotal: Number(subtotal.toFixed(2)),
      discount: Number(discount.toFixed(2)),
      shippingFee: Number(shippingFee.toFixed(2)),
      total,
      coupon: couponResult.error ? null : couponResult.coupon,
      couponError: couponResult.error || null,
    },
  };
}

exports.getCart = async (req, res) => {
  try {
    const store = readStore();
    const user = getUserFromReq(req, store);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    const data = await buildCartResponse(store, user);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.addCartItem = async (req, res) => {
  try {
    const productId = req.body.productId || req.body.product_id;
    const quantity = Math.max(1, Math.floor(toNumber(req.body.quantity || req.body.qty, 1)));
    const color = String(req.body.color || req.body.color_name || 'Default').trim();

    if (!productId) {
      return res.status(400).json({ success: false, error: 'productId is required' });
    }

    updateStore((store) => {
      const user = getUserFromReq(req, store);
      if (!user) return;
      const cart = normalizeCart(store, user.id);
      cart.items = cart.items || [];

      const existing = cart.items.find(
        (item) => String(item.productId) === String(productId) && String(item.color || '').toLowerCase() === color.toLowerCase(),
      );

      if (existing) {
        existing.quantity = Math.max(1, Math.floor(toNumber(existing.quantity, 1) + quantity));
      } else {
        cart.items.push({
          id: generateId('cartItem'),
          productId,
          quantity,
          color,
          unitPrice: toNumber(req.body.price, 0),
          createdAt: new Date().toISOString(),
        });
      }
      cart.updatedAt = new Date().toISOString();
    });

    const refreshedStore = readStore();
    const user = getUserFromReq(req, refreshedStore);
    const data = await buildCartResponse(refreshedStore, user);
    return res.status(201).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.updateCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const quantity = Math.max(0, Math.floor(toNumber(req.body.quantity, 0)));
    if (!itemId) {
      return res.status(400).json({ success: false, error: 'itemId is required' });
    }

    let found = false;
    updateStore((store) => {
      const user = getUserFromReq(req, store);
      if (!user) return;
      const cart = normalizeCart(store, user.id);
      if (quantity <= 0) {
        const before = cart.items.length;
        cart.items = cart.items.filter((item) => item.id !== itemId);
        found = before !== cart.items.length;
      } else {
        const target = cart.items.find((item) => item.id === itemId);
        if (!target) return;
        target.quantity = quantity;
        found = true;
      }
      cart.updatedAt = new Date().toISOString();
    });

    if (!found) {
      return res.status(404).json({ success: false, error: 'Cart item not found' });
    }

    const refreshedStore = readStore();
    const user = getUserFromReq(req, refreshedStore);
    const data = await buildCartResponse(refreshedStore, user);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.removeCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    updateStore((store) => {
      const user = getUserFromReq(req, store);
      if (!user) return;
      const cart = normalizeCart(store, user.id);
      cart.items = (cart.items || []).filter((item) => item.id !== itemId);
      cart.updatedAt = new Date().toISOString();
    });
    return res.status(200).json({ success: true, message: 'Item removed from cart' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.clearCart = async (req, res) => {
  try {
    updateStore((store) => {
      const user = getUserFromReq(req, store);
      if (!user) return;
      const cart = normalizeCart(store, user.id);
      cart.items = [];
      cart.couponCode = null;
      cart.updatedAt = new Date().toISOString();
    });
    return res.status(200).json({ success: true, message: 'Cart cleared successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.applyCoupon = async (req, res) => {
  try {
    const code = String(req.body.code || req.body.couponCode || '').trim().toUpperCase();
    if (!code) {
      return res.status(400).json({ success: false, error: 'Coupon code is required' });
    }

    updateStore((store) => {
      const user = getUserFromReq(req, store);
      if (!user) return;
      const cart = normalizeCart(store, user.id);
      cart.couponCode = code;
      cart.updatedAt = new Date().toISOString();
    });

    const store = readStore();
    const user = getUserFromReq(req, store);
    const data = await buildCartResponse(store, user);
    if (data.summary.couponError) {
      return res.status(400).json({ success: false, error: data.summary.couponError });
    }
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.removeCoupon = async (req, res) => {
  try {
    updateStore((store) => {
      const user = getUserFromReq(req, store);
      if (!user) return;
      const cart = normalizeCart(store, user.id);
      cart.couponCode = null;
      cart.updatedAt = new Date().toISOString();
    });

    const store = readStore();
    const user = getUserFromReq(req, store);
    const data = await buildCartResponse(store, user);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getCartForUser = async (userId) => {
  const store = readStore();
  const user = store.users?.[userId];
  if (!user) return null;
  const data = await buildCartResponse(store, user);
  return data;
};

exports.getCartSnapshotForUserId = async (userId) => {
  const store = readStore();
  return store.carts?.[userId] || { items: [], couponCode: null };
};
