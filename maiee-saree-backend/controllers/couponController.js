const { readStore, updateStore } = require('../utils/runtimeStore');
const { toNumber } = require('../utils/helpers');

function normalizeCouponCode(code) {
  return String(code || '').trim().toUpperCase();
}

function sanitizeCoupon(coupon) {
  if (!coupon) return null;
  return {
    code: coupon.code,
    type: coupon.type,
    amount: coupon.amount ?? null,
    percentage: coupon.percentage ?? null,
    maxDiscount: coupon.maxDiscount ?? null,
    minOrderAmount: coupon.minOrderAmount ?? 0,
    firstOrderOnly: Boolean(coupon.firstOrderOnly),
    active: coupon.active !== false,
    createdAt: coupon.createdAt || null,
    updatedAt: coupon.updatedAt || null,
  };
}

exports.getCoupons = async (_req, res) => {
  try {
    const store = readStore();
    const data = Object.values(store.coupons || {})
      .map((coupon) => sanitizeCoupon(coupon))
      .sort((a, b) => a.code.localeCompare(b.code));
    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.createCoupon = async (req, res) => {
  try {
    const code = normalizeCouponCode(req.body.code);
    const type = String(req.body.type || '').trim().toUpperCase();
    if (!code || !type) {
      return res.status(400).json({ success: false, error: 'code and type are required' });
    }
    if (!['FLAT', 'PERCENT', 'FREE_SHIPPING'].includes(type)) {
      return res.status(400).json({ success: false, error: 'Invalid coupon type' });
    }

    let payload = null;
    updateStore((store) => {
      store.coupons = store.coupons || {};
      if (store.coupons[code]) {
        payload = { status: 409, error: 'Coupon already exists' };
        return;
      }

      const now = new Date().toISOString();
      store.coupons[code] = {
        code,
        type,
        amount: type === 'FLAT' ? toNumber(req.body.amount, 0) : undefined,
        percentage: type === 'PERCENT' ? toNumber(req.body.percentage, 0) : undefined,
        maxDiscount: type === 'PERCENT' ? toNumber(req.body.maxDiscount, 0) : undefined,
        minOrderAmount: toNumber(req.body.minOrderAmount, 0),
        firstOrderOnly: Boolean(req.body.firstOrderOnly),
        active: req.body.active !== false,
        createdAt: now,
        updatedAt: now,
      };
      payload = { status: 201, data: sanitizeCoupon(store.coupons[code]) };
    });

    if (payload.error) {
      return res.status(payload.status).json({ success: false, error: payload.error });
    }
    return res.status(payload.status).json({ success: true, data: payload.data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.updateCoupon = async (req, res) => {
  try {
    const code = normalizeCouponCode(req.params.code);
    let updated = null;

    updateStore((store) => {
      const coupon = store.coupons?.[code];
      if (!coupon) return;

      const fields = ['type', 'amount', 'percentage', 'maxDiscount', 'minOrderAmount', 'firstOrderOnly', 'active'];
      for (const field of fields) {
        if (req.body[field] === undefined) continue;
        if (['amount', 'percentage', 'maxDiscount', 'minOrderAmount'].includes(field)) {
          coupon[field] = toNumber(req.body[field], coupon[field]);
        } else if (field === 'type') {
          coupon[field] = String(req.body[field]).toUpperCase();
        } else {
          coupon[field] = req.body[field];
        }
      }
      coupon.updatedAt = new Date().toISOString();
      updated = sanitizeCoupon(coupon);
    });

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Coupon not found' });
    }
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.deleteCoupon = async (req, res) => {
  try {
    const code = normalizeCouponCode(req.params.code);
    let removed = false;
    updateStore((store) => {
      if (!store.coupons?.[code]) return;
      delete store.coupons[code];
      removed = true;
    });

    if (!removed) return res.status(404).json({ success: false, error: 'Coupon not found' });
    return res.status(200).json({ success: true, message: 'Coupon deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
