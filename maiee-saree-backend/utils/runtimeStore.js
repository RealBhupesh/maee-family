const fs = require('fs');
const path = require('path');

const STORE_PATH = path.join(__dirname, '..', 'data', 'runtime-store.json');

function defaultStore() {
  return {
    orderCounter: 0,
    orderNumbers: {},
    archivedProductIds: [],
    featuredProductIds: [],
    productTags: {},
    tags: [],
    payments: {},
    deliveries: {},
    users: {},
    userEmailIndex: {},
    sessions: {},
    refreshTokens: {},
    passwordResetTokens: {},
    addresses: {},
    wishlists: {},
    carts: {},
    orderNotes: {},
    coupons: {
      SAVE200: {
        code: 'SAVE200',
        type: 'FLAT',
        amount: 200,
        minOrderAmount: 1000,
        active: true,
      },
      FIRST10: {
        code: 'FIRST10',
        type: 'PERCENT',
        percentage: 10,
        maxDiscount: 500,
        minOrderAmount: 0,
        firstOrderOnly: true,
        active: true,
      },
      FREESHIP: {
        code: 'FREESHIP',
        type: 'FREE_SHIPPING',
        active: true,
      },
    },
    reviews: {},
    updatedAt: new Date().toISOString(),
  };
}

function normalizeStore(input) {
  const base = defaultStore();
  const store = input && typeof input === 'object' ? input : {};

  return {
    orderCounter: Number.isFinite(Number(store.orderCounter)) ? Number(store.orderCounter) : 0,
    orderNumbers: store.orderNumbers && typeof store.orderNumbers === 'object' ? store.orderNumbers : {},
    archivedProductIds: Array.isArray(store.archivedProductIds) ? store.archivedProductIds : [],
    featuredProductIds: Array.isArray(store.featuredProductIds) ? store.featuredProductIds : [],
    productTags: store.productTags && typeof store.productTags === 'object' ? store.productTags : {},
    tags: Array.isArray(store.tags) ? store.tags : [],
    payments: store.payments && typeof store.payments === 'object' ? store.payments : {},
    deliveries: store.deliveries && typeof store.deliveries === 'object' ? store.deliveries : {},
    users: store.users && typeof store.users === 'object' ? store.users : {},
    userEmailIndex: store.userEmailIndex && typeof store.userEmailIndex === 'object' ? store.userEmailIndex : {},
    sessions: store.sessions && typeof store.sessions === 'object' ? store.sessions : {},
    refreshTokens: store.refreshTokens && typeof store.refreshTokens === 'object' ? store.refreshTokens : {},
    passwordResetTokens:
      store.passwordResetTokens && typeof store.passwordResetTokens === 'object'
        ? store.passwordResetTokens
        : {},
    addresses: store.addresses && typeof store.addresses === 'object' ? store.addresses : {},
    wishlists: store.wishlists && typeof store.wishlists === 'object' ? store.wishlists : {},
    carts: store.carts && typeof store.carts === 'object' ? store.carts : {},
    orderNotes: store.orderNotes && typeof store.orderNotes === 'object' ? store.orderNotes : {},
    coupons: store.coupons && typeof store.coupons === 'object' ? store.coupons : base.coupons,
    reviews: store.reviews && typeof store.reviews === 'object' ? store.reviews : {},
    updatedAt: typeof store.updatedAt === 'string' ? store.updatedAt : base.updatedAt,
  };
}

function ensureStoreFile() {
  const dir = path.dirname(STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(defaultStore(), null, 2), 'utf8');
  }
}

function readStore() {
  ensureStoreFile();
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    return normalizeStore(JSON.parse(raw));
  } catch (_) {
    const fallback = defaultStore();
    writeStore(fallback);
    return fallback;
  }
}

function writeStore(store) {
  ensureStoreFile();
  const next = normalizeStore(store);
  next.updatedAt = new Date().toISOString();
  fs.writeFileSync(STORE_PATH, JSON.stringify(next, null, 2), 'utf8');
  return next;
}

function updateStore(mutator) {
  const current = readStore();
  if (typeof mutator === 'function') {
    mutator(current);
  }
  return writeStore(current);
}

module.exports = {
  readStore,
  writeStore,
  updateStore,
};
