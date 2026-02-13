const { readStore, updateStore } = require('../utils/runtimeStore');
const { sanitizeUser } = require('../utils/authRuntime');
const { generateId } = require('../utils/authRuntime');
const { fetchCatalogProducts } = require('../utils/catalog');

function sanitizeAddress(address) {
  return {
    id: address.id,
    name: address.name || '',
    phone: address.phone || '',
    line1: address.line1 || '',
    line2: address.line2 || '',
    city: address.city || '',
    state: address.state || '',
    country: address.country || 'India',
    pincode: address.pincode || '',
    isDefault: Boolean(address.isDefault),
    createdAt: address.createdAt || null,
    updatedAt: address.updatedAt || null,
  };
}

function getUserFromReq(req, store) {
  const userId = req.user?.id;
  if (!userId) return null;
  return store.users?.[userId] || null;
}

exports.getProfile = async (req, res) => {
  try {
    const store = readStore();
    const user = getUserFromReq(req, store);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    return res.status(200).json({ success: true, data: sanitizeUser(user) });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const phone = String(req.body.phone || '').trim();
    const nextEmail = String(req.body.email || '').trim().toLowerCase();

    let payload = null;
    updateStore((store) => {
      const user = getUserFromReq(req, store);
      if (!user) {
        payload = { error: 'User not found', status: 404 };
        return;
      }

      if (name) user.name = name;
      if (phone) user.phone = phone;

      if (nextEmail && nextEmail !== user.email) {
        if (store.userEmailIndex[nextEmail]) {
          payload = { error: 'Email is already in use', status: 409 };
          return;
        }
        delete store.userEmailIndex[user.email];
        user.email = nextEmail;
        store.userEmailIndex[nextEmail] = user.id;
      }

      user.updatedAt = new Date().toISOString();
      payload = { user: sanitizeUser(user) };
    });

    if (payload?.error) {
      return res.status(payload.status).json({ success: false, error: payload.error });
    }

    return res.status(200).json({ success: true, data: payload.user });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getAddresses = async (req, res) => {
  try {
    const store = readStore();
    const user = getUserFromReq(req, store);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const addresses = (store.addresses?.[user.id] || []).map(sanitizeAddress);
    return res.status(200).json({ success: true, count: addresses.length, data: addresses });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.addAddress = async (req, res) => {
  try {
    const line1 = String(req.body.line1 || '').trim();
    const city = String(req.body.city || '').trim();
    const state = String(req.body.state || '').trim();
    const pincode = String(req.body.pincode || '').trim();
    const phone = String(req.body.phone || '').trim();
    const name = String(req.body.name || req.user?.name || '').trim();

    if (!line1 || !city || !state || !pincode) {
      return res.status(400).json({ success: false, error: 'line1, city, state, pincode are required' });
    }

    let address = null;
    updateStore((store) => {
      const user = getUserFromReq(req, store);
      if (!user) return;

      store.addresses[user.id] = store.addresses[user.id] || [];
      const now = new Date().toISOString();
      const next = {
        id: generateId('addr'),
        name,
        phone,
        line1,
        line2: String(req.body.line2 || '').trim(),
        city,
        state,
        country: String(req.body.country || 'India').trim(),
        pincode,
        isDefault: store.addresses[user.id].length === 0 || Boolean(req.body.isDefault),
        createdAt: now,
        updatedAt: now,
      };

      if (next.isDefault) {
        store.addresses[user.id] = store.addresses[user.id].map((item) => ({ ...item, isDefault: false }));
      }
      store.addresses[user.id].push(next);
      address = sanitizeAddress(next);
    });

    return res.status(201).json({ success: true, data: address });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.updateAddress = async (req, res) => {
  try {
    const { id } = req.params;
    let updated = null;

    updateStore((store) => {
      const user = getUserFromReq(req, store);
      if (!user) return;
      const list = store.addresses[user.id] || [];
      const target = list.find((item) => item.id === id);
      if (!target) return;

      const fields = ['name', 'phone', 'line1', 'line2', 'city', 'state', 'country', 'pincode'];
      for (const field of fields) {
        if (req.body[field] !== undefined) {
          target[field] = String(req.body[field]).trim();
        }
      }
      target.updatedAt = new Date().toISOString();
      updated = sanitizeAddress(target);
    });

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Address not found' });
    }

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;
    let removed = false;

    updateStore((store) => {
      const user = getUserFromReq(req, store);
      if (!user) return;
      const list = store.addresses[user.id] || [];
      const target = list.find((item) => item.id === id);
      if (!target) return;
      store.addresses[user.id] = list.filter((item) => item.id !== id);
      if (target.isDefault && store.addresses[user.id][0]) {
        store.addresses[user.id][0].isDefault = true;
      }
      removed = true;
    });

    if (!removed) {
      return res.status(404).json({ success: false, error: 'Address not found' });
    }
    return res.status(200).json({ success: true, message: 'Address removed successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.setDefaultAddress = async (req, res) => {
  try {
    const { id } = req.params;
    let updated = null;

    updateStore((store) => {
      const user = getUserFromReq(req, store);
      if (!user) return;
      const list = store.addresses[user.id] || [];
      const target = list.find((item) => item.id === id);
      if (!target) return;

      for (const item of list) {
        item.isDefault = item.id === id;
      }
      target.updatedAt = new Date().toISOString();
      updated = sanitizeAddress(target);
    });

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Address not found' });
    }
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getWishlist = async (req, res) => {
  try {
    const store = readStore();
    const user = getUserFromReq(req, store);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const wishlistIds = store.wishlists?.[user.id] || [];
    const { products } = await fetchCatalogProducts({ includeArchived: false });
    const wanted = new Set(wishlistIds.map((id) => String(id)));
    const data = products.filter((product) => wanted.has(String(product.id)));
    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.addWishlistItem = async (req, res) => {
  try {
    const { productId } = req.params;
    let added = false;
    updateStore((store) => {
      const user = getUserFromReq(req, store);
      if (!user) return;
      store.wishlists[user.id] = store.wishlists[user.id] || [];
      const exists = store.wishlists[user.id].some((id) => String(id) === String(productId));
      if (!exists) {
        store.wishlists[user.id].push(String(productId));
      }
      added = true;
    });

    if (!added) return res.status(404).json({ success: false, error: 'User not found' });
    return res.status(200).json({ success: true, message: 'Added to wishlist' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.removeWishlistItem = async (req, res) => {
  try {
    const { productId } = req.params;
    updateStore((store) => {
      const user = getUserFromReq(req, store);
      if (!user) return;
      store.wishlists[user.id] = (store.wishlists[user.id] || []).filter((id) => String(id) !== String(productId));
    });
    return res.status(200).json({ success: true, message: 'Removed from wishlist' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.moveWishlistItemToCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const color = String(req.body.color || 'Default').trim();
    const quantity = Math.max(1, Math.floor(Number(req.body.quantity || 1)));

    let moved = false;
    updateStore((store) => {
      const user = getUserFromReq(req, store);
      if (!user) return;

      store.wishlists[user.id] = (store.wishlists[user.id] || []).filter((id) => String(id) !== String(productId));
      store.carts[user.id] = store.carts[user.id] || { items: [], couponCode: null };
      const cart = store.carts[user.id];
      cart.items = cart.items || [];

      const existing = cart.items.find(
        (item) =>
          String(item.productId) === String(productId) &&
          String(item.color || '').toLowerCase() === color.toLowerCase(),
      );
      if (existing) {
        existing.quantity = Math.max(1, Number(existing.quantity || 1) + quantity);
      } else {
        cart.items.push({
          id: generateId('cartItem'),
          productId,
          quantity,
          color,
          unitPrice: 0,
          createdAt: new Date().toISOString(),
        });
      }
      cart.updatedAt = new Date().toISOString();
      moved = true;
    });

    if (!moved) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    return res.status(200).json({ success: true, message: 'Wishlist item moved to cart' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
