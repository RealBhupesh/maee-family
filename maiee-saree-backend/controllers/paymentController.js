const supabase = require('../config/supabase');
const { readStore, updateStore } = require('../utils/runtimeStore');
const { toNumber } = require('../utils/helpers');
const {
  findOrderIdByRef,
  createPaymentRecord,
  getPaymentById,
  getPaymentByOrderId,
  updatePaymentStatus,
  createDeliveryRecord,
} = require('../utils/orderRuntime');
const { restoreInventoryFromOrder, fetchOrderById } = require('../utils/ordersDb');

function resolvePaymentOutcome(body = {}) {
  const simulate = String(body.simulate || body.mode || '').toLowerCase();
  const card = String(body.cardNumber || body.card_number || '').replace(/\s+/g, '');

  if (simulate === 'timeout') {
    return { status: 'FAILED', code: 'TIMEOUT', reason: 'Payment request timed out in mock gateway.' };
  }
  if (card.endsWith('0000')) {
    return { status: 'FAILED', code: 'GENERIC_FAILURE', reason: 'Card declined by mock gateway.' };
  }
  if (card.endsWith('1111')) {
    return { status: 'FAILED', code: 'INSUFFICIENT_FUNDS', reason: 'Insufficient funds.' };
  }

  const successRate = toNumber(process.env.MOCK_PAYMENT_SUCCESS_RATE, 0.9);
  const didSucceed = Math.random() <= successRate;
  return didSucceed
    ? { status: 'SUCCESS', code: 'PAYMENT_CAPTURED', reason: null }
    : { status: 'FAILED', code: 'GENERIC_FAILURE', reason: 'Mock payment failed. Please retry.' };
}

exports.initiatePayment = async (req, res) => {
  try {
    const orderRef = req.body.orderId || req.body.order_id;
    const amount = toNumber(req.body.amount, 0);
    if (!orderRef) {
      return res.status(400).json({ success: false, error: 'orderId is required' });
    }

    const store = readStore();
    const orderId = findOrderIdByRef(store, orderRef) || orderRef;
    let payment = getPaymentByOrderId(store, orderId);

    if (!payment) {
      updateStore((runtime) => {
        payment = createPaymentRecord(runtime, orderId, amount);
      });
    }

    return res.status(201).json({
      success: true,
      data: {
        paymentId: payment.id,
        sessionId: payment.sessionId,
        expiresAt: payment.expiresAt,
        status: payment.status,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.confirmPayment = async (req, res) => {
  try {
    const store = readStore();
    const paymentId = req.body.paymentId || req.body.payment_id;
    const orderRef = req.body.orderId || req.body.order_id;
    const orderId = findOrderIdByRef(store, orderRef) || orderRef;

    let payment = paymentId ? getPaymentById(store, paymentId) : null;
    if (!payment && orderId) {
      payment = getPaymentByOrderId(store, orderId);
    }
    if (!payment && orderId) {
      updateStore((runtime) => {
        payment = createPaymentRecord(runtime, orderId, toNumber(req.body.amount, 0));
      });
    }

    if (!payment) {
      return res.status(404).json({ success: false, error: 'Payment session not found' });
    }

    const outcome = resolvePaymentOutcome(req.body);
    const method = req.body.method || req.body.paymentMethod || 'card';

    updateStore((runtime) => {
      const target = runtime.payments[payment.id];
      if (!target) return;
      updatePaymentStatus(target, outcome.status, {
        method,
        code: outcome.code,
        reason: outcome.reason,
      });
      payment = target;

      if (outcome.status === 'SUCCESS') {
        createDeliveryRecord(runtime, target.orderId);
      }
    });

    const order = await fetchOrderById(payment.orderId);
    if (outcome.status === 'SUCCESS') {
      await supabase
        .from('orders')
        .update({ payment_status: 'SUCCESS', status: 'CONFIRMED', payment_method: method })
        .eq('id', payment.orderId);
    } else {
      if (String(order.status || '').toUpperCase() !== 'PAYMENT_FAILED') {
        await restoreInventoryFromOrder(payment.orderId);
      }
      await supabase
        .from('orders')
        .update({ payment_status: 'FAILED', status: 'PAYMENT_FAILED' })
        .eq('id', payment.orderId);
    }

    return res.status(200).json({
      success: outcome.status === 'SUCCESS',
      message: outcome.status === 'SUCCESS' ? 'Payment confirmed' : outcome.reason,
      data: {
        paymentId: payment.id,
        orderId: payment.orderId,
        status: payment.status,
        code: outcome.code,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getPaymentById = async (req, res) => {
  try {
    const store = readStore();
    const payment = getPaymentById(store, req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, error: 'Payment not found' });
    }
    return res.status(200).json({ success: true, data: payment });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.refundPayment = async (req, res) => {
  try {
    const paymentId = req.params.id;
    const amount = req.body.amount !== undefined ? toNumber(req.body.amount, 0) : null;
    let payment;

    updateStore((store) => {
      const target = store.payments?.[paymentId];
      if (!target) return;

      const fullAmount = toNumber(target.amount, 0);
      const isPartial = amount !== null && amount > 0 && amount < fullAmount;
      const refundAmount = isPartial ? amount : fullAmount;

      target.refunds = Array.isArray(target.refunds) ? target.refunds : [];
      target.refunds.push({
        amount: refundAmount,
        at: new Date().toISOString(),
      });

      updatePaymentStatus(target, isPartial ? 'PARTIAL_REFUND' : 'REFUNDED', {
        reason: isPartial ? 'Partial refund processed' : 'Full refund processed',
      });

      payment = target;
    });

    if (!payment) {
      return res.status(404).json({ success: false, error: 'Payment not found' });
    }

    const orderStatus = payment.status === 'PARTIAL_REFUND' ? 'REFUND_PENDING' : 'REFUNDED';
    await supabase
      .from('orders')
      .update({
        payment_status: payment.status,
        status: orderStatus,
      })
      .eq('id', payment.orderId);

    return res.status(200).json({
      success: true,
      message: 'Refund updated',
      data: payment,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
