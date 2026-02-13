const { slugify } = require('./helpers');

const DELIVERY_FLOW = [
  'PROCESSING',
  'READY_TO_SHIP',
  'PICKED_UP',
  'IN_TRANSIT',
  'AT_HUB',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
];
const EXTRA_DELIVERY_STATUSES = ['FAILED_DELIVERY', 'RETURN_IN_TRANSIT', 'RETURNED'];

const DELIVERY_ADVANCE_MINUTES = [2, 5, 10, 20, 30, 45];

function generateId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function generateOrderNumber(store) {
  const next = Number(store.orderCounter || 0) + 1;
  store.orderCounter = next;
  const year = new Date().getFullYear();
  return `MS-${year}-${String(next).padStart(5, '0')}`;
}

function setOrderNumber(store, orderId, orderNumber) {
  if (!store.orderNumbers || typeof store.orderNumbers !== 'object') {
    store.orderNumbers = {};
  }
  store.orderNumbers[orderId] = orderNumber;
}

function getOrderNumber(store, orderId) {
  return store.orderNumbers?.[orderId] || null;
}

function findOrderIdByRef(store, orderRef) {
  if (!orderRef) return null;
  const ref = String(orderRef).trim();
  if (!ref) return null;

  if (store.orderNumbers?.[ref]) return ref;
  const normalized = slugify(ref);
  const entries = Object.entries(store.orderNumbers || {});
  const match = entries.find(([, number]) => slugify(number) === normalized);
  return match ? match[0] : null;
}

function createPaymentRecord(store, orderId, amount) {
  const paymentId = generateId('pay');
  const sessionId = generateId('sess');
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 15 * 60 * 1000).toISOString();

  const payment = {
    id: paymentId,
    orderId,
    amount: Number(amount || 0),
    status: 'PENDING',
    method: null,
    sessionId,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    expiresAt,
    attempts: [],
    refunds: [],
  };

  if (!store.payments || typeof store.payments !== 'object') {
    store.payments = {};
  }
  store.payments[paymentId] = payment;
  return payment;
}

function getPaymentById(store, paymentId) {
  if (!paymentId) return null;
  return store.payments?.[paymentId] || null;
}

function getPaymentByOrderId(store, orderId) {
  const entries = Object.values(store.payments || {});
  return entries.find((item) => item.orderId === orderId) || null;
}

function updatePaymentStatus(payment, status, details = {}) {
  payment.status = status;
  payment.updatedAt = new Date().toISOString();
  if (details.method) payment.method = details.method;
  payment.attempts = Array.isArray(payment.attempts) ? payment.attempts : [];
  payment.attempts.push({
    at: payment.updatedAt,
    status,
    reason: details.reason || null,
    code: details.code || null,
  });
  return payment;
}

function createDeliveryRecord(store, orderId) {
  const existing = store.deliveries?.[orderId];
  if (existing) return existing;

  const now = new Date().toISOString();
  const delivery = {
    id: generateId('dlv'),
    orderId,
    awbNumber: `MS${Math.floor(1000000000 + Math.random() * 9000000000)}`,
    carrier: 'MockExpress',
    currentStatus: DELIVERY_FLOW[0],
    createdAt: now,
    updatedAt: now,
    timeline: [
      {
        status: DELIVERY_FLOW[0],
        time: now,
        note: 'Order confirmed and moved to processing.',
      },
    ],
  };

  if (!store.deliveries || typeof store.deliveries !== 'object') {
    store.deliveries = {};
  }
  store.deliveries[orderId] = delivery;
  return delivery;
}

function appendDeliveryStatus(delivery, status, note) {
  if (!delivery) return null;
  const existingStatuses = new Set((delivery.timeline || []).map((item) => item.status));
  if (existingStatuses.has(status)) return delivery;

  const now = new Date().toISOString();
  delivery.currentStatus = status;
  delivery.updatedAt = now;
  delivery.timeline = Array.isArray(delivery.timeline) ? delivery.timeline : [];
  delivery.timeline.push({
    status,
    time: now,
    note: note || null,
  });
  return delivery;
}

function advanceDelivery(delivery) {
  if (!delivery) return null;
  const currentIdx = DELIVERY_FLOW.indexOf(delivery.currentStatus);
  if (currentIdx < 0 || currentIdx >= DELIVERY_FLOW.length - 1) return delivery;
  const nextStatus = DELIVERY_FLOW[currentIdx + 1];
  return appendDeliveryStatus(delivery, nextStatus);
}

function setDeliveryStatus(delivery, targetStatus, note) {
  if (!delivery) return null;
  if (!DELIVERY_FLOW.includes(targetStatus) && !EXTRA_DELIVERY_STATUSES.includes(targetStatus)) return null;

  if (DELIVERY_FLOW.includes(targetStatus)) {
    const targetIndex = DELIVERY_FLOW.indexOf(targetStatus);
    for (let idx = 0; idx <= targetIndex; idx += 1) {
      const status = DELIVERY_FLOW[idx];
      appendDeliveryStatus(delivery, status, note && status === targetStatus ? note : null);
    }
    return delivery;
  }

  appendDeliveryStatus(delivery, targetStatus, note || null);
  return delivery;
}

function autoAdvanceDelivery(delivery, speedMinutes) {
  if (!delivery || !delivery.createdAt) return delivery;

  const base = new Date(delivery.createdAt).getTime();
  if (!Number.isFinite(base)) return delivery;

  const multiplier = Number(speedMinutes || 2);
  const scale = Number.isFinite(multiplier) && multiplier > 0 ? multiplier : 2;
  const elapsedMinutes = (Date.now() - base) / 60000;

  let cumulative = 0;
  for (let idx = 0; idx < DELIVERY_ADVANCE_MINUTES.length; idx += 1) {
    cumulative += DELIVERY_ADVANCE_MINUTES[idx];
    if (elapsedMinutes >= cumulative * scale) {
      const status = DELIVERY_FLOW[idx + 1];
      appendDeliveryStatus(delivery, status);
    }
  }

  return delivery;
}

module.exports = {
  DELIVERY_FLOW,
  EXTRA_DELIVERY_STATUSES,
  generateOrderNumber,
  setOrderNumber,
  getOrderNumber,
  findOrderIdByRef,
  createPaymentRecord,
  getPaymentById,
  getPaymentByOrderId,
  updatePaymentStatus,
  createDeliveryRecord,
  advanceDelivery,
  setDeliveryStatus,
  autoAdvanceDelivery,
};
