const { readStore, updateStore } = require('../utils/runtimeStore');
const { isIsoDateExpired } = require('../utils/authRuntime');

function readBearerToken(req) {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  return token.trim();
}

function attachUserFromAccessToken(req) {
  const token = readBearerToken(req);
  if (!token) return null;

  let user = null;
  let invalid = false;
  let expired = false;

  updateStore((store) => {
    const session = store.sessions?.[token];
    if (!session) {
      invalid = true;
      return;
    }

    if (isIsoDateExpired(session.expiresAt)) {
      expired = true;
      if (session.refreshToken && store.refreshTokens?.[session.refreshToken]) {
        store.refreshTokens[session.refreshToken].revoked = true;
      }
      delete store.sessions[token];
      return;
    }

    user = store.users?.[session.userId] || null;
    if (user && user.isActive === false) {
      invalid = true;
      if (session.refreshToken && store.refreshTokens?.[session.refreshToken]) {
        store.refreshTokens[session.refreshToken].revoked = true;
      }
      delete store.sessions[token];
      return;
    }
  });

  if (invalid || expired || !user) return null;
  req.accessToken = token;
  req.user = user;
  return user;
}

function requireAuth(req, res, next) {
  const user = attachUserFromAccessToken(req);
  if (!user) {
    return res.status(401).json({ success: false, error: 'Authentication required' });
  }
  return next();
}

function optionalAuth(req, _res, next) {
  attachUserFromAccessToken(req);
  return next();
}

function requireAdmin(req, res, next) {
  const user = req.user || attachUserFromAccessToken(req);
  if (!user) {
    return res.status(401).json({ success: false, error: 'Authentication required' });
  }
  if (String(user.role || '').toUpperCase() !== 'ADMIN') {
    return res.status(403).json({ success: false, error: 'Admin access required' });
  }
  return next();
}

function getCurrentUser(req) {
  if (req.user) return req.user;
  const store = readStore();
  const token = readBearerToken(req);
  if (!token) return null;
  const session = store.sessions?.[token];
  if (!session || isIsoDateExpired(session.expiresAt)) return null;
  return store.users?.[session.userId] || null;
}

module.exports = {
  requireAuth,
  optionalAuth,
  requireAdmin,
  getCurrentUser,
};
