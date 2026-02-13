const supabase = require('../config/supabase');
const { readStore, updateStore } = require('../utils/runtimeStore');
const { generateId, sanitizeUser } = require('../utils/authRuntime');
const { toNumber } = require('../utils/helpers');

function getUserFromReq(req, store) {
  const userId = req.user?.id;
  if (!userId) return null;
  return store.users?.[userId] || null;
}

function mapReview(review, store) {
  const user = store.users?.[review.userId];
  return {
    id: review.id,
    productId: review.productId,
    rating: review.rating,
    comment: review.comment,
    images: review.images || [],
    approved: Boolean(review.approved),
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
    user: user ? { id: user.id, name: user.name } : null,
  };
}

async function hasDeliveredPurchase(user, productId) {
  const { data, error } = await supabase
    .from('orders')
    .select(
      `
      id,
      status,
      customer_email,
      order_items (
        product_id
      )
    `,
    )
    .eq('customer_email', user.email);

  if (error) return false;
  return (data || []).some((order) => {
    const status = String(order.status || '').toUpperCase();
    if (status !== 'DELIVERED') return false;
    return (order.order_items || []).some((item) => String(item.product_id) === String(productId));
  });
}

exports.getProductReviews = async (req, res) => {
  try {
    const productId = req.params.id;
    const store = readStore();
    const reviews = Object.values(store.reviews || {})
      .filter((review) => String(review.productId) === String(productId) && review.approved)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((review) => mapReview(review, store));

    const total = reviews.length;
    const average = total > 0 ? reviews.reduce((acc, review) => acc + review.rating, 0) / total : 0;
    const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const review of reviews) {
      breakdown[review.rating] = (breakdown[review.rating] || 0) + 1;
    }

    return res.status(200).json({
      success: true,
      count: total,
      summary: {
        average: Number(average.toFixed(1)),
        total,
        breakdown,
      },
      data: reviews,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.submitReview = async (req, res) => {
  try {
    const productId = req.params.id;
    const rating = Math.max(1, Math.min(5, Math.floor(toNumber(req.body.rating, 0))));
    const comment = String(req.body.comment || '').trim();
    const images = Array.isArray(req.body.images) ? req.body.images.filter(Boolean) : [];

    if (!rating || !comment) {
      return res.status(400).json({ success: false, error: 'rating and comment are required' });
    }

    const store = readStore();
    const user = getUserFromReq(req, store);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const purchased = await hasDeliveredPurchase(user, productId);
    if (!purchased) {
      return res.status(403).json({
        success: false,
        error: 'Only users who purchased and received this product can review it',
      });
    }

    let review = null;
    updateStore((runtime) => {
      runtime.reviews = runtime.reviews || {};

      const existing = Object.values(runtime.reviews).find(
        (item) => item.userId === user.id && String(item.productId) === String(productId),
      );

      const now = new Date().toISOString();
      if (existing) {
        existing.rating = rating;
        existing.comment = comment;
        existing.images = images;
        existing.approved = false;
        existing.updatedAt = now;
        review = existing;
      } else {
        const id = generateId('review');
        runtime.reviews[id] = {
          id,
          productId,
          userId: user.id,
          rating,
          comment,
          images,
          approved: false,
          createdAt: now,
          updatedAt: now,
        };
        review = runtime.reviews[id];
      }
    });

    const freshStore = readStore();
    return res.status(201).json({
      success: true,
      message: 'Review submitted and pending admin approval',
      data: mapReview(review, freshStore),
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.updateReview = async (req, res) => {
  try {
    const { id } = req.params;
    const rating = req.body.rating !== undefined ? Math.max(1, Math.min(5, Math.floor(toNumber(req.body.rating, 0)))) : null;
    const comment = req.body.comment !== undefined ? String(req.body.comment || '').trim() : null;
    const images = Array.isArray(req.body.images) ? req.body.images.filter(Boolean) : null;

    let updated = null;
    updateStore((store) => {
      const user = getUserFromReq(req, store);
      const review = store.reviews?.[id];
      if (!user || !review || review.userId !== user.id) return;

      if (rating !== null && rating > 0) review.rating = rating;
      if (comment !== null) review.comment = comment;
      if (images !== null) review.images = images;
      review.approved = false;
      review.updatedAt = new Date().toISOString();
      updated = mapReview(review, store);
    });

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Review not found or not owned by user' });
    }
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.deleteOwnReview = async (req, res) => {
  try {
    const { id } = req.params;
    let removed = false;
    updateStore((store) => {
      const user = getUserFromReq(req, store);
      const review = store.reviews?.[id];
      if (!user || !review || review.userId !== user.id) return;
      delete store.reviews[id];
      removed = true;
    });

    if (!removed) {
      return res.status(404).json({ success: false, error: 'Review not found or not owned by user' });
    }
    return res.status(200).json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.approveReview = async (req, res) => {
  try {
    const { id } = req.params;
    let updated = null;
    updateStore((store) => {
      const review = store.reviews?.[id];
      if (!review) return;
      review.approved = true;
      review.updatedAt = new Date().toISOString();
      updated = mapReview(review, store);
    });

    if (!updated) return res.status(404).json({ success: false, error: 'Review not found' });
    return res.status(200).json({ success: true, message: 'Review approved', data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.deleteReviewByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    let removed = false;
    updateStore((store) => {
      if (!store.reviews?.[id]) return;
      delete store.reviews[id];
      removed = true;
    });
    if (!removed) return res.status(404).json({ success: false, error: 'Review not found' });
    return res.status(200).json({ success: true, message: 'Review removed by admin' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getAllReviewsForAdmin = async (_req, res) => {
  try {
    const store = readStore();
    const data = Object.values(store.reviews || {})
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((review) => ({
        ...mapReview(review, store),
        user: sanitizeUser(store.users?.[review.userId]),
      }));
    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
