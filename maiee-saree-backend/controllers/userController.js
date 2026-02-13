const { readStore, updateStore } = require('../utils/runtimeStore');
const { sanitizeUser, revokeByRefreshToken } = require('../utils/authRuntime');
const { generateId } = require('../utils/authRuntime');
const { fetchCatalogProducts } = require('../utils/catalog');
const { fetchAllOrders } = require('../utils/ordersDb');
const { getOrderNumber } = require('../utils/orderRuntime');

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

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function normalizePhone(value) {
  return String(value || '').replace(/\D/g, '');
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

exports.getAllCustomersForAdmin = async (req, res) => {
  try {
    const search = String(req.query.search || '').trim().toLowerCase();
    const activeQuery = String(req.query.active || '').trim().toLowerCase();
    const includeAdmins = String(req.query.includeAdmins || '').trim().toLowerCase() === 'true';
    const orders = await fetchAllOrders();
    const store = readStore();

    const statsByEmail = new Map();
    const statsByPhone = new Map();

    for (const order of orders) {
      const email = normalizeEmail(order.customer_email);
      const phone = normalizePhone(order.customer_phone);
      const total = Number(order.total_amount || 0);
      const payload = {
        totalOrders: 1,
        totalSpent: total,
        lastOrderAt: order.created_at || null,
      };

      if (email) {
        const current = statsByEmail.get(email) || { totalOrders: 0, totalSpent: 0, lastOrderAt: null };
        current.totalOrders += payload.totalOrders;
        current.totalSpent += payload.totalSpent;
        current.lastOrderAt = current.lastOrderAt || payload.lastOrderAt;
        statsByEmail.set(email, current);
      }

      if (phone) {
        const current = statsByPhone.get(phone) || { totalOrders: 0, totalSpent: 0, lastOrderAt: null };
        current.totalOrders += payload.totalOrders;
        current.totalSpent += payload.totalSpent;
        current.lastOrderAt = current.lastOrderAt || payload.lastOrderAt;
        statsByPhone.set(phone, current);
      }
    }

    const users = Object.values(store.users || {})
      .filter((user) => includeAdmins || String(user.role || '').toUpperCase() !== 'ADMIN')
      .filter((user) => {
        if (!search) return true;
        const haystack = `${user.id} ${user.name || ''} ${user.email || ''} ${user.phone || ''}`.toLowerCase();
        return haystack.includes(search);
      })
      .filter((user) => {
        if (!activeQuery) return true;
        const isActive = user.isActive !== false;
        if (activeQuery === 'true' || activeQuery === '1') return isActive;
        if (activeQuery === 'false' || activeQuery === '0') return !isActive;
        return true;
      })
      .map((user) => {
        const email = normalizeEmail(user.email);
        const phone = normalizePhone(user.phone);
        const stats = statsByEmail.get(email) || statsByPhone.get(phone) || {
          totalOrders: 0,
          totalSpent: 0,
          lastOrderAt: null,
        };
        return {
          ...sanitizeUser(user),
          isActive: user.isActive !== false,
          stats,
        };
      })
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

    return res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getCustomerOrdersForAdmin = async (req, res) => {
  try {
    const userId = String(req.params.id || '').trim();
    const store = readStore();
    const user = store.users?.[userId];
    if (!user) {
      return res.status(404).json({ success: false, error: 'Customer not found' });
    }

    const userEmail = normalizeEmail(user.email);
    const userPhone = normalizePhone(user.phone);
    const orders = await fetchAllOrders();
    const data = orders
      .filter((order) => {
        const orderEmail = normalizeEmail(order.customer_email);
        const orderPhone = normalizePhone(order.customer_phone);
        return (userEmail && userEmail === orderEmail) || (userPhone && userPhone === orderPhone);
      })
      .map((order) => ({
        ...order,
        orderNumber: getOrderNumber(store, order.id) || null,
      }));

    return res.status(200).json({
      success: true,
      customer: {
        ...sanitizeUser(user),
        isActive: user.isActive !== false,
      },
      count: data.length,
      data,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.setCustomerStatusForAdmin = async (req, res) => {
  try {
    const userId = String(req.params.id || '').trim();
    if (!userId) {
      return res.status(400).json({ success: false, error: 'Customer id is required' });
    }

    if (req.body.active === undefined) {
      return res.status(400).json({ success: false, error: 'active (boolean) is required' });
    }

    const shouldBeActive =
      req.body.active === true ||
      String(req.body.active).trim().toLowerCase() === 'true' ||
      String(req.body.active).trim() === '1';

    let payload = null;
    updateStore((store) => {
      const user = store.users?.[userId];
      if (!user) {
        payload = { status: 404, error: 'Customer not found' };
        return;
      }
      if (String(user.role || '').toUpperCase() === 'ADMIN') {
        payload = { status: 400, error: 'Admin accounts cannot be disabled from this endpoint' };
        return;
      }

      user.isActive = shouldBeActive;
      user.updatedAt = new Date().toISOString();

      if (!shouldBeActive) {
        const sessions = Object.entries(store.sessions || {});
        for (const [accessToken, session] of sessions) {
          if (session.userId !== userId) continue;
          if (session.refreshToken) {
            revokeByRefreshToken(store, session.refreshToken);
          }
          delete store.sessions[accessToken];
        }
      }

      payload = {
        status: 200,
        data: {
          ...sanitizeUser(user),
          isActive: user.isActive !== false,
        },
      };
    });

    if (payload.error) {
      return res.status(payload.status).json({ success: false, error: payload.error });
    }
    return res.status(200).json({
      success: true,
      message: shouldBeActive ? 'Customer account enabled' : 'Customer account disabled',
      data: payload.data,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
