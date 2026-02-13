const supabase = require('../config/supabase');
const { updateStore, readStore } = require('../utils/runtimeStore');
const { toNumber } = require('../utils/helpers');
const {
  generateOrderNumber,
  setOrderNumber,
  getOrderNumber,
  findOrderIdByRef,
  createPaymentRecord,
  getPaymentByOrderId,
  createDeliveryRecord,
  autoAdvanceDelivery,
  setDeliveryStatus,
} = require('../utils/orderRuntime');
const {
  deductInventoryForItems,
  rollbackVariantUpdates,
  fetchOrderById,
  restoreInventoryFromOrder,
  fetchAllOrders,
} = require('../utils/ordersDb');
const { fetchCatalogProducts } = require('../utils/catalog');

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function normalizePhone(value) {
  return String(value || '').replace(/\D/g, '');
}

function parseIsoOrNull(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

function filterOrdersForAdmin(orders = [], query = {}) {
  const statusFilter = String(query.status || '').trim().toUpperCase();
  const paymentStatusFilter = String(query.paymentStatus || query.payment_status || '').trim().toUpperCase();
  const search = String(query.search || '').trim().toLowerCase();
  const dateFrom = parseIsoOrNull(query.dateFrom || query.date_from);
  const dateTo = parseIsoOrNull(query.dateTo || query.date_to);

  return orders.filter((order) => {
    if (statusFilter && String(order.status || '').toUpperCase() !== statusFilter) return false;
    if (paymentStatusFilter && String(order.payment_status || '').toUpperCase() !== paymentStatusFilter) {
      return false;
    }
    if (dateFrom || dateTo) {
      const orderDate = parseIsoOrNull(order.created_at);
      if (!orderDate) return false;
      if (dateFrom && orderDate < dateFrom) return false;
      if (dateTo && orderDate > dateTo) return false;
    }
    if (search) {
      const haystack = [
        order.id,
        order.customer_name,
        order.customer_email,
        order.customer_phone,
        order.status,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });
}

function canUserAccessOrder(req, order) {
  if (!req.user) return true;
  const role = String(req.user.role || '').toUpperCase();
  if (role === 'ADMIN') return true;
  const userEmail = normalizeEmail(req.user.email);
  const orderEmail = normalizeEmail(order.customer_email);
  const userPhone = normalizePhone(req.user.phone);
  const orderPhone = normalizePhone(order.customer_phone);
  return (userEmail && userEmail === orderEmail) || (userPhone && userPhone === orderPhone);
}

function applyCouponToAmount(coupon, subtotal) {
  if (!coupon) return { discount: 0 };
  if (coupon.type === 'FLAT') {
    return { discount: Math.min(subtotal, toNumber(coupon.amount, 0)) };
  }
  if (coupon.type === 'PERCENT') {
    let discount = (subtotal * toNumber(coupon.percentage, 0)) / 100;
    if (coupon.maxDiscount) {
      discount = Math.min(discount, toNumber(coupon.maxDiscount, discount));
    }
    return { discount };
  }
  return { discount: 0 };
}

function normalizeOrderPayload(body = {}) {
  const customer = body.customer_details || {};
  return {
    customerName: customer.name || body.customer_name || 'Guest',
    customerEmail: customer.email || body.customer_email || '',
    customerPhone: customer.phone || body.customer_phone || '',
    shippingAddress: body.shipping_address || body.shippingAddress || '',
    items: Array.isArray(body.items) ? body.items : [],
    totalAmount: toNumber(body.total_amount ?? body.total ?? 0, 0),
    paymentMethod: body.payment_method || body.paymentMethod || 'ONLINE',
  };
}

async function decorateOrder(order, store) {
  const orderId = order.id;
  const fallbackRef = String(orderId);
  const orderNumber =
    getOrderNumber(store, orderId) || `MS-LEGACY-${fallbackRef.slice(0, 6).toUpperCase()}`;
  const payment = getPaymentByOrderId(store, orderId) || null;
  const delivery = store.deliveries?.[orderId] || null;

  if (delivery && String(process.env.MOCK_DELIVERY_AUTO_ADVANCE || 'true') !== 'false') {
    autoAdvanceDelivery(delivery, Number(process.env.MOCK_DELIVERY_SPEED_MINUTES || 2));
  }

  return {
    ...order,
    orderNumber,
    adminNote: store.orderNotes?.[orderId] || null,
    payment,
    delivery,
  };
}

async function resolveOrderPayloadFromCart(req, payload) {
  if (!req.user) return payload;
  const store = readStore();
  const user = store.users?.[req.user.id];
  if (!user) return payload;

  if (!payload.customerName || payload.customerName === 'Guest') {
    payload.customerName = user.name || payload.customerName;
  }
  if (!payload.customerEmail) {
    payload.customerEmail = user.email || '';
  }
  if (!payload.customerPhone) {
    payload.customerPhone = user.phone || '';
  }

  const addressId = req.body.addressId || req.body.address_id;
  if (!payload.shippingAddress && addressId) {
    const address = (store.addresses?.[user.id] || []).find((item) => item.id === addressId);
    if (address) {
      payload.shippingAddress = `${address.line1}, ${address.city}, ${address.state} - ${address.pincode}`;
    }
  }
  if (!payload.shippingAddress) {
    const address = (store.addresses?.[user.id] || []).find((item) => item.isDefault) || (store.addresses?.[user.id] || [])[0];
    if (address) {
      payload.shippingAddress = `${address.line1}, ${address.city}, ${address.state} - ${address.pincode}`;
    }
  }

  if (payload.items.length === 0) {
    const cart = store.carts?.[user.id] || { items: [] };
    const { products } = await fetchCatalogProducts({ includeArchived: false });
    const productMap = new Map(products.map((item) => [String(item.id), item]));

    payload.items = (cart.items || [])
      .map((item) => {
        const product = productMap.get(String(item.productId));
        if (!product) return null;
        const price = toNumber(item.unitPrice, toNumber(product.price, 0));
        return {
          product_id: item.productId,
          name: product.name || product.title,
          color: item.color || 'Default',
          quantity: Math.max(1, Math.floor(toNumber(item.quantity, 1))),
          price,
        };
      })
      .filter(Boolean);
  }

  const couponCode = String(req.body.couponCode || req.body.coupon_code || '').trim().toUpperCase();
  const cartCouponCode = store.carts?.[user.id]?.couponCode;
  const effectiveCoupon = couponCode || cartCouponCode || null;
  const baseSubtotal = payload.items.reduce(
    (acc, item) => acc + toNumber(item.price, 0) * toNumber(item.quantity, 0),
    0,
  );
  const shippingFee = baseSubtotal >= 5000 ? 0 : 150;
  const coupon = effectiveCoupon ? store.coupons?.[effectiveCoupon] : null;
  const discount = coupon ? applyCouponToAmount(coupon, baseSubtotal).discount : 0;
  const computedTotal = Math.max(0, baseSubtotal + shippingFee - discount);

  payload.totalAmount = payload.totalAmount > 0 ? payload.totalAmount : Number(computedTotal.toFixed(2));
  payload.couponCode = effectiveCoupon;
  return payload;
}

async function performCheckout(req) {
  const body = req.body || {};
  const payload = normalizeOrderPayload(body);
  await resolveOrderPayloadFromCart(req, payload);

  if (payload.items.length === 0) {
    throw new Error('Cart items are required');
  }
  if (!payload.customerPhone) {
    throw new Error('Customer phone is required');
  }

  const { updates, normalizedItems } = await deductInventoryForItems(payload.items);

  try {
    const computedTotal =
      payload.totalAmount > 0
        ? payload.totalAmount
        : normalizedItems.reduce(
            (acc, item) => acc + toNumber(item.price_at_purchase, 0) * toNumber(item.quantity, 0),
            0,
          );

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert([
        {
          customer_name: payload.customerName,
          customer_email: payload.customerEmail,
          customer_phone: payload.customerPhone,
          shipping_address: payload.shippingAddress,
          total_amount: computedTotal,
          status: 'PAYMENT_PENDING',
          payment_status: 'PENDING',
          payment_method: payload.paymentMethod,
        },
      ])
      .select()
      .single();

    if (orderError) throw orderError;

    const orderItems = normalizedItems.map((item) => ({
      ...item,
      order_id: order.id,
    }));

    const { error: orderItemsError } = await supabase.from('order_items').insert(orderItems);
    if (orderItemsError) throw orderItemsError;

    let paymentSession;
    let orderNumber;

    updateStore((store) => {
      orderNumber = generateOrderNumber(store);
      setOrderNumber(store, order.id, orderNumber);
      paymentSession = createPaymentRecord(store, order.id, computedTotal);
    });

    if (req.user?.id) {
      updateStore((store) => {
        if (store.carts?.[req.user.id]) {
          store.carts[req.user.id].items = [];
          store.carts[req.user.id].couponCode = null;
          store.carts[req.user.id].updatedAt = new Date().toISOString();
        }
      });
    }

    return {
      orderId: order.id,
      orderNumber,
      total: computedTotal,
      paymentSession: {
        paymentId: paymentSession.id,
        sessionId: paymentSession.sessionId,
        expiresAt: paymentSession.expiresAt,
        methods: ['card', 'upi', 'netbanking', 'wallet', 'cod'],
      },
    };
  } catch (error) {
    await rollbackVariantUpdates(updates);
    throw error;
  }
}

exports.checkoutOrder = async (req, res) => {
  try {
    const checkout = await performCheckout(req);
    return res.status(201).json({ success: true, ...checkout });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

exports.placeOrder = async (req, res) => {
  try {
    const checkout = await performCheckout(req);
    return res.status(201).json({
      success: true,
      order_id: checkout.orderId,
      order_number: checkout.orderNumber,
      payment_session: checkout.paymentSession,
    });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

exports.getOrderByRef = async (req, res) => {
  try {
    const { orderRef } = req.params;
    const store = readStore();
    const orderId = findOrderIdByRef(store, orderRef) || orderRef;
    const order = await fetchOrderById(orderId);
    if (!canUserAccessOrder(req, order)) {
      return res.status(403).json({ success: false, error: 'You are not allowed to view this order' });
    }
    const decorated = await decorateOrder(order, store);

    updateStore((runtime) => {
      if (decorated.delivery) {
        runtime.deliveries[orderId] = decorated.delivery;
      }
    });

    return res.status(200).json({ success: true, data: decorated });
  } catch (error) {
    return res.status(404).json({ success: false, error: 'Order not found' });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    let { email, phone } = req.query;
    if (req.user) {
      email = req.user.email || email;
      phone = req.user.phone || phone;
    }
    if (!email && !phone) {
      return res.status(400).json({ success: false, error: 'email or phone query is required' });
    }

    let query = supabase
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

    if (email) query = query.eq('customer_email', email);
    if (phone) query = query.eq('customer_phone', phone);

    const { data, error } = await query;
    if (error) throw error;

    const store = readStore();
    const decorated = await Promise.all((data || []).map((order) => decorateOrder(order, store)));

    return res.status(200).json({ success: true, count: decorated.length, data: decorated });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const { orderRef } = req.params;
    const store = readStore();
    const orderId = findOrderIdByRef(store, orderRef) || orderRef;
    const order = await fetchOrderById(orderId);
    if (!canUserAccessOrder(req, order)) {
      return res.status(403).json({ success: false, error: 'You are not allowed to cancel this order' });
    }
    const cancellableStatuses = new Set([
      'PENDING',
      'PAYMENT_PENDING',
      'PAYMENT_FAILED',
      'CONFIRMED',
      'PROCESSING',
    ]);

    if (!cancellableStatuses.has(String(order.status || '').toUpperCase())) {
      return res.status(400).json({
        success: false,
        error: `Order cannot be cancelled from status ${order.status}`,
      });
    }

    await restoreInventoryFromOrder(orderId);
    const { error } = await supabase
      .from('orders')
      .update({
        status: 'CANCELLED',
        payment_status: String(order.payment_status || '').toUpperCase() === 'SUCCESS' ? 'REFUND_PENDING' : 'CANCELLED',
      })
      .eq('id', orderId);
    if (error) throw error;

    updateStore((runtime) => {
      const delivery = runtime.deliveries?.[orderId];
      if (!delivery) return;
      delivery.currentStatus = 'RETURN_IN_TRANSIT';
      delivery.updatedAt = new Date().toISOString();
      delivery.timeline = Array.isArray(delivery.timeline) ? delivery.timeline : [];
      delivery.timeline.push({
        status: 'RETURN_IN_TRANSIT',
        time: delivery.updatedAt,
        note: 'Order cancelled and return initiated.',
      });
    });

    return res.status(200).json({ success: true, message: 'Order cancelled successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.requestReturn = async (req, res) => {
  try {
    const { orderRef } = req.params;
    const store = readStore();
    const orderId = findOrderIdByRef(store, orderRef) || orderRef;
    const order = await fetchOrderById(orderId);
    if (!canUserAccessOrder(req, order)) {
      return res.status(403).json({ success: false, error: 'You are not allowed to return this order' });
    }
    const status = String(order.status || '').toUpperCase();

    if (!['DELIVERED', 'OUT_FOR_DELIVERY'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Return cannot be requested from status ${order.status}`,
      });
    }

    const { error } = await supabase
      .from('orders')
      .update({
        status: 'RETURN_REQUESTED',
      })
      .eq('id', orderId);
    if (error) throw error;

    updateStore((runtime) => {
      const delivery = runtime.deliveries?.[orderId];
      if (!delivery) return;
      delivery.currentStatus = 'RETURN_IN_TRANSIT';
      delivery.updatedAt = new Date().toISOString();
      delivery.timeline = Array.isArray(delivery.timeline) ? delivery.timeline : [];
      delivery.timeline.push({
        status: 'RETURN_IN_TRANSIT',
        time: delivery.updatedAt,
        note: 'Return requested by customer.',
      });
    });

    return res.status(200).json({
      success: true,
      message: 'Return request submitted',
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await fetchAllOrders();
    const filtered = filterOrdersForAdmin(orders, req.query || {});
    const store = readStore();
    const data = await Promise.all(filtered.map((order) => decorateOrder(order, store)));

    updateStore((runtime) => {
      for (const order of data) {
        if (order.delivery) {
          runtime.deliveries[order.id] = order.delivery;
        }
      }
    });

    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const status = String(req.body.status || '').toUpperCase();
    if (!status) {
      return res.status(400).json({ success: false, error: 'status is required' });
    }

    const { error } = await supabase.from('orders').update({ status }).eq('id', id);
    if (error) throw error;

    if (status === 'CONFIRMED') {
      updateStore((store) => {
        createDeliveryRecord(store, id);
      });
    }

    if (status === 'DELIVERED') {
      updateStore((store) => {
        const delivery = createDeliveryRecord(store, id);
        setDeliveryStatus(delivery, 'DELIVERED');
      });
    }

    if (status === 'CANCELLED') {
      await restoreInventoryFromOrder(id);
    }

    const order = await fetchOrderById(id);
    const store = readStore();
    const data = await decorateOrder(order, store);

    return res.status(200).json({ success: true, message: `Order updated to ${status}`, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getOrderStats = async (_req, res) => {
  try {
    const orders = await fetchAllOrders();
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((acc, order) => acc + toNumber(order.total_amount, 0), 0);
    const pendingOrders = orders.filter((order) =>
      ['PENDING', 'PAYMENT_PENDING', 'PROCESSING'].includes(String(order.status || '').toUpperCase()),
    ).length;
    const shippingOrders = orders.filter((order) =>
      ['SHIPPED', 'OUT_FOR_DELIVERY', 'IN_TRANSIT', 'AT_HUB'].includes(
        String(order.status || '').toUpperCase(),
      ),
    ).length;

    return res.status(200).json({
      success: true,
      stats: {
        total_orders: totalOrders,
        total_revenue: totalRevenue,
        pending_orders: pendingOrders,
        shipping_orders: shippingOrders,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getAdminDashboard = async (_req, res) => {
  try {
    const orders = await fetchAllOrders();
    const now = new Date();
    const isToday = (timestamp) => {
      const date = new Date(timestamp);
      return (
        date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth() &&
        date.getDate() === now.getDate()
      );
    };

    const todayOrders = orders.filter((order) => isToday(order.created_at));
    const monthOrders = orders.filter((order) => {
      const created = new Date(order.created_at);
      if (Number.isNaN(created.getTime())) return false;
      return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
    });
    const todayRevenue = todayOrders.reduce((acc, order) => acc + toNumber(order.total_amount, 0), 0);
    const monthRevenue = monthOrders.reduce((acc, order) => acc + toNumber(order.total_amount, 0), 0);

    const byStatus = {};
    for (const order of orders) {
      const key = String(order.status || 'UNKNOWN').toUpperCase();
      byStatus[key] = (byStatus[key] || 0) + 1;
    }

    const topProductsMap = new Map();
    for (const order of orders) {
      for (const item of order.order_items || []) {
        const current = topProductsMap.get(item.product_name) || 0;
        topProductsMap.set(item.product_name, current + toNumber(item.quantity, 0));
      }
    }
    const topProducts = Array.from(topProductsMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, sold]) => ({ name, sold }));

    const { products } = await fetchCatalogProducts({ includeArchived: true });
    const totalProducts = products.length;
    const lowStock = products.filter((product) => Number(product.stock || 0) > 0 && Number(product.stock || 0) <= 5).length;
    const outOfStock = products.filter((product) => Number(product.stock || 0) <= 0).length;

    return res.status(200).json({
      success: true,
      data: {
        today: {
          revenue: todayRevenue,
          orders: todayOrders.length,
          newCustomers: new Set(todayOrders.map((order) => order.customer_email).filter(Boolean)).size,
        },
        month: {
          revenue: monthRevenue,
          orders: monthOrders.length,
        },
        inventory: {
          totalProducts,
          lowStock,
          outOfStock,
        },
        topProducts,
        recentOrders: orders.slice(0, 10).map((order) => ({
          id: order.id,
          customer: order.customer_name,
          total: order.total_amount,
          status: order.status,
          createdAt: order.created_at,
        })),
        ordersByStatus: byStatus,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.setOrderAdminNote = async (req, res) => {
  try {
    const orderId = String(req.params.id || '').trim();
    const note = String(req.body.note || '').trim();
    if (!orderId) {
      return res.status(400).json({ success: false, error: 'Order id is required' });
    }

    await fetchOrderById(orderId);

    updateStore((store) => {
      store.orderNotes = store.orderNotes || {};
      if (!note) {
        delete store.orderNotes[orderId];
        return;
      }
      store.orderNotes[orderId] = note;
    });

    return res.status(200).json({
      success: true,
      message: note ? 'Order note saved' : 'Order note removed',
      data: {
        orderId,
        note: note || null,
      },
    });
  } catch (error) {
    return res.status(404).json({ success: false, error: 'Order not found' });
  }
};
