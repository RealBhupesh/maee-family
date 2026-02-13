const crypto = require('crypto');

function generateId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password || ''), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;
  const compare = crypto.scryptSync(String(password || ''), salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(compare, 'hex'));
}

function createAccessToken() {
  return crypto.randomBytes(32).toString('hex');
}

function createRefreshToken() {
  return crypto.randomBytes(48).toString('hex');
}

function getAccessExpiryMs() {
  return 15 * 60 * 1000;
}

function getRefreshExpiryMs() {
  return 7 * 24 * 60 * 60 * 1000;
}

function createSession(store, userId) {
  const accessToken = createAccessToken();
  const refreshToken = createRefreshToken();
  const now = Date.now();

  store.sessions = store.sessions || {};
  store.refreshTokens = store.refreshTokens || {};

  store.sessions[accessToken] = {
    userId,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + getAccessExpiryMs()).toISOString(),
    refreshToken,
  };

  store.refreshTokens[refreshToken] = {
    userId,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + getRefreshExpiryMs()).toISOString(),
    revoked: false,
  };

  return {
    accessToken,
    refreshToken,
    accessTokenExpiresAt: store.sessions[accessToken].expiresAt,
    refreshTokenExpiresAt: store.refreshTokens[refreshToken].expiresAt,
  };
}

function revokeSessionByAccessToken(store, accessToken) {
  if (!store.sessions || !accessToken) return;
  const session = store.sessions[accessToken];
  if (!session) return;
  if (session.refreshToken && store.refreshTokens?.[session.refreshToken]) {
    store.refreshTokens[session.refreshToken].revoked = true;
  }
  delete store.sessions[accessToken];
}

function revokeByRefreshToken(store, refreshToken) {
  if (!refreshToken || !store.refreshTokens?.[refreshToken]) return;
  store.refreshTokens[refreshToken].revoked = true;
  const accessTokens = Object.keys(store.sessions || {});
  for (const token of accessTokens) {
    if (store.sessions[token]?.refreshToken === refreshToken) {
      delete store.sessions[token];
    }
  }
}

function isIsoDateExpired(value) {
  if (!value) return true;
  const time = new Date(value).getTime();
  if (!Number.isFinite(time)) return true;
  return Date.now() > time;
}

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role || 'CUSTOMER',
    isActive: user.isActive !== false,
    createdAt: user.createdAt || null,
    updatedAt: user.updatedAt || null,
  };
}

module.exports = {
  generateId,
  hashPassword,
  verifyPassword,
  createSession,
  revokeSessionByAccessToken,
  revokeByRefreshToken,
  isIsoDateExpired,
  sanitizeUser,
};
