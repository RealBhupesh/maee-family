const supabase = require('../config/supabase');
const { readStore, updateStore } = require('../utils/runtimeStore');
const {
  findOrderIdByRef,
  createDeliveryRecord,
  advanceDelivery,
  setDeliveryStatus,
  autoAdvanceDelivery,
  getOrderNumber,
} = require('../utils/orderRuntime');
const { fetchAllOrders } = require('../utils/ordersDb');

function toDeliveryView(delivery) {
  const eta = new Date();
  eta.setDate(eta.getDate() + 4);
  return {
    id: delivery.id,
    orderId: delivery.orderId,
    awbNumber: delivery.awbNumber,
    carrier: delivery.carrier,
    estimatedDelivery: eta.toISOString().slice(0, 10),
    currentStatus: delivery.currentStatus,
    timeline: delivery.timeline || [],
  };
}

async function syncOrderStatusFromDelivery(orderId, status) {
  const map = {
    PROCESSING: 'PROCESSING',
    READY_TO_SHIP: 'PROCESSING',
    PICKED_UP: 'SHIPPED',
    IN_TRANSIT: 'SHIPPED',
    AT_HUB: 'SHIPPED',
    OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
    DELIVERED: 'DELIVERED',
    FAILED_DELIVERY: 'SHIPPED',
    RETURN_IN_TRANSIT: 'RETURN_REQUESTED',
    RETURNED: 'RETURNED',
  };
  const orderStatus = map[status] || 'PROCESSING';
  await supabase.from('orders').update({ status: orderStatus }).eq('id', orderId);
}

exports.getDeliveryStatus = async (req, res) => {
  try {
    const store = readStore();
    const orderId = findOrderIdByRef(store, req.params.orderId) || req.params.orderId;
    let delivery = store.deliveries?.[orderId];

    if (!delivery) {
      return res.status(404).json({ success: false, error: 'Delivery not found for this order' });
    }

    if (String(process.env.MOCK_DELIVERY_AUTO_ADVANCE || 'true') !== 'false') {
      autoAdvanceDelivery(delivery, Number(process.env.MOCK_DELIVERY_SPEED_MINUTES || 2));
      updateStore((runtime) => {
        runtime.deliveries[orderId] = delivery;
      });
      await syncOrderStatusFromDelivery(orderId, delivery.currentStatus);
    }

    return res.status(200).json({ success: true, data: toDeliveryView(delivery) });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getDeliveryTimeline = async (req, res) => {
  try {
    const store = readStore();
    const orderId = findOrderIdByRef(store, req.params.orderId) || req.params.orderId;
    const delivery = store.deliveries?.[orderId];

    if (!delivery) {
      return res.status(404).json({ success: false, error: 'Delivery not found for this order' });
    }

    if (String(process.env.MOCK_DELIVERY_AUTO_ADVANCE || 'true') !== 'false') {
      autoAdvanceDelivery(delivery, Number(process.env.MOCK_DELIVERY_SPEED_MINUTES || 2));
      updateStore((runtime) => {
        runtime.deliveries[orderId] = delivery;
      });
      await syncOrderStatusFromDelivery(orderId, delivery.currentStatus);
    }

    return res.status(200).json({ success: true, data: toDeliveryView(delivery) });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.advanceDeliveryStatus = async (req, res) => {
  try {
    const store = readStore();
    const orderId = findOrderIdByRef(store, req.params.orderId) || req.params.orderId;
    let delivery;

    updateStore((runtime) => {
      delivery = createDeliveryRecord(runtime, orderId);
      advanceDelivery(delivery);
      runtime.deliveries[orderId] = delivery;
    });

    await syncOrderStatusFromDelivery(orderId, delivery.currentStatus);

    return res.status(200).json({
      success: true,
      message: 'Delivery advanced to next status',
      data: toDeliveryView(delivery),
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.setDeliveryStatusByAdmin = async (req, res) => {
  try {
    const store = readStore();
    const orderId = findOrderIdByRef(store, req.params.orderId) || req.params.orderId;
    const status = String(req.body.status || '').toUpperCase();
    const note = req.body.note || null;
    if (!status) {
      return res.status(400).json({ success: false, error: 'status is required' });
    }

    let delivery;
    updateStore((runtime) => {
      delivery = createDeliveryRecord(runtime, orderId);
      const next = setDeliveryStatus(delivery, status, note);
      if (!next) return;
      runtime.deliveries[orderId] = next;
    });

    if (!delivery) {
      return res.status(400).json({ success: false, error: 'Invalid delivery status' });
    }

    await syncOrderStatusFromDelivery(orderId, delivery.currentStatus);
    return res.status(200).json({
      success: true,
      message: `Delivery set to ${status}`,
      data: toDeliveryView(delivery),
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getAllDeliveriesForAdmin = async (req, res) => {
  try {
    const store = readStore();
    const statusFilter = String(req.query.status || '').trim().toUpperCase();
    const search = String(req.query.search || '').trim().toLowerCase();
    const includeOrderless = String(req.query.includeOrderless || '').trim().toLowerCase() === 'true';
    const orders = await fetchAllOrders();
    const orderById = new Map((orders || []).map((order) => [String(order.id), order]));

    const data = Object.entries(store.deliveries || {})
      .map(([orderId, delivery]) => {
        const order = orderById.get(String(orderId)) || null;
        return {
          ...toDeliveryView(delivery),
          orderNumber: getOrderNumber(store, orderId) || null,
          order: order
            ? {
                id: order.id,
                customer_name: order.customer_name,
                customer_email: order.customer_email,
                customer_phone: order.customer_phone,
                total_amount: order.total_amount,
                status: order.status,
                payment_status: order.payment_status,
                created_at: order.created_at,
              }
            : null,
        };
      })
      .filter((delivery) => {
        if (!statusFilter) return true;
        return String(delivery.currentStatus || '').toUpperCase() === statusFilter;
      })
      .filter((delivery) => {
        if (!includeOrderless && !delivery.order) return false;
        return true;
      })
      .filter((delivery) => {
        if (!search) return true;
        const order = delivery.order || {};
        const haystack = [
          delivery.orderId,
          delivery.orderNumber,
          delivery.awbNumber,
          order.customer_name,
          order.customer_email,
          order.customer_phone,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(search);
      })
      .sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime());

    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
