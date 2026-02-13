const { readStore, updateStore } = require('../utils/runtimeStore');
const {
  generateId,
  hashPassword,
  verifyPassword,
  createSession,
  revokeSessionByAccessToken,
  revokeByRefreshToken,
  isIsoDateExpired,
  sanitizeUser,
} = require('../utils/authRuntime');
const { normalizeTagName } = require('../utils/helpers');

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function normalizePhone(value) {
  return String(value || '')
    .replace(/[^\d+]/g, '')
    .trim();
}

function findUserByEmail(store, email) {
  const emailKey = normalizeEmail(email);
  const userId = store.userEmailIndex?.[emailKey];
  if (!userId) return null;
  return store.users?.[userId] || null;
}

function issueAuthResponse(store, userId) {
  const session = createSession(store, userId);
  return {
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
    accessTokenExpiresAt: session.accessTokenExpiresAt,
    refreshTokenExpiresAt: session.refreshTokenExpiresAt,
  };
}

exports.register = async (req, res) => {
  try {
    const name = normalizeTagName(req.body.name || '').trim();
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || '');
    const phone = normalizePhone(req.body.phone || '');

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'name, email and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, error: 'password must be at least 6 characters' });
    }

    let payload = null;

    updateStore((store) => {
      store.users = store.users || {};
      store.userEmailIndex = store.userEmailIndex || {};

      if (findUserByEmail(store, email)) {
        payload = { error: 'An account with this email already exists', status: 409 };
        return;
      }

      const userId = generateId('usr');
      const now = new Date().toISOString();
      const requestedRole = String(req.body.role || '').toUpperCase();
      const existingAdmins = Object.values(store.users || {}).filter(
        (candidate) => String(candidate.role || '').toUpperCase() === 'ADMIN',
      );
      const adminSecretFromEnv = String(process.env.ADMIN_SECRET || '').trim();
      const providedAdminSecret = String(req.body.adminSecret || req.body.admin_secret || '').trim();

      const canAssignAdmin =
        requestedRole === 'ADMIN' &&
        (
          (adminSecretFromEnv && providedAdminSecret && providedAdminSecret === adminSecretFromEnv) ||
          (!adminSecretFromEnv && existingAdmins.length === 0)
        );

      store.users[userId] = {
        id: userId,
        name,
        email,
        phone,
        role: canAssignAdmin ? 'ADMIN' : 'CUSTOMER',
        isActive: true,
        passwordHash: hashPassword(password),
        createdAt: now,
        updatedAt: now,
      };
      store.userEmailIndex[email] = userId;
      store.addresses = store.addresses || {};
      store.addresses[userId] = store.addresses[userId] || [];
      store.wishlists = store.wishlists || {};
      store.wishlists[userId] = store.wishlists[userId] || [];
      store.carts = store.carts || {};
      store.carts[userId] = store.carts[userId] || { items: [], couponCode: null };

      payload = {
        user: sanitizeUser(store.users[userId]),
        tokens: issueAuthResponse(store, userId),
      };
    });

    if (payload?.error) {
      return res.status(payload.status).json({ success: false, error: payload.error });
    }

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: payload,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || '');
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'email and password are required' });
    }

    let payload = null;
    updateStore((store) => {
      const user = findUserByEmail(store, email);
      if (!user || !verifyPassword(password, user.passwordHash)) {
        payload = { error: 'Invalid email or password', status: 401 };
        return;
      }
      if (user.isActive === false) {
        payload = { error: 'Account is disabled. Please contact support.', status: 403 };
        return;
      }

      user.updatedAt = new Date().toISOString();
      payload = {
        user: sanitizeUser(user),
        tokens: issueAuthResponse(store, user.id),
      };
    });

    if (payload?.error) {
      return res.status(payload.status).json({ success: false, error: payload.error });
    }

    return res.status(200).json({ success: true, data: payload });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.refresh = async (req, res) => {
  try {
    const refreshToken = String(req.body.refreshToken || req.body.refresh_token || '');
    if (!refreshToken) {
      return res.status(400).json({ success: false, error: 'refreshToken is required' });
    }

    let payload = null;

    updateStore((store) => {
      const record = store.refreshTokens?.[refreshToken];
      if (!record || record.revoked || isIsoDateExpired(record.expiresAt)) {
        payload = { error: 'Refresh token is invalid or expired', status: 401 };
        return;
      }

      revokeByRefreshToken(store, refreshToken);
      const tokens = issueAuthResponse(store, record.userId);
      const user = store.users?.[record.userId] || null;
      payload = {
        user: sanitizeUser(user),
        tokens,
      };
    });

    if (payload?.error) {
      return res.status(payload.status).json({ success: false, error: payload.error });
    }

    return res.status(200).json({ success: true, data: payload });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.logout = async (req, res) => {
  try {
    const authHeader = req.headers.authorization || '';
    const [, accessToken] = authHeader.split(' ');
    const refreshToken = String(req.body.refreshToken || req.body.refresh_token || '');

    updateStore((store) => {
      if (accessToken) {
        revokeSessionByAccessToken(store, accessToken.trim());
      }
      if (refreshToken) {
        revokeByRefreshToken(store, refreshToken);
      }
    });

    return res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    if (!email) {
      return res.status(400).json({ success: false, error: 'email is required' });
    }

    let response = {
      success: true,
      message: 'If this email exists, a reset token has been generated (mock).',
    };

    updateStore((store) => {
      const user = findUserByEmail(store, email);
      if (!user) return;

      store.passwordResetTokens = store.passwordResetTokens || {};
      const token = generateId('reset');
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
      store.passwordResetTokens[token] = {
        userId: user.id,
        expiresAt,
        used: false,
      };

      response = {
        ...response,
        data: {
          resetToken: token,
          expiresAt,
        },
      };
    });

    return res.status(200).json(response);
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const token = String(req.body.token || '');
    const password = String(req.body.password || '');
    if (!token || !password) {
      return res.status(400).json({ success: false, error: 'token and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, error: 'password must be at least 6 characters' });
    }

    let done = false;
    updateStore((store) => {
      const record = store.passwordResetTokens?.[token];
      if (!record || record.used || isIsoDateExpired(record.expiresAt)) return;
      const user = store.users?.[record.userId];
      if (!user) return;

      user.passwordHash = hashPassword(password);
      user.updatedAt = new Date().toISOString();
      record.used = true;
      done = true;
    });

    if (!done) {
      return res.status(400).json({ success: false, error: 'Invalid or expired reset token' });
    }

    return res.status(200).json({ success: true, message: 'Password reset successful' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.me = async (req, res) => {
  try {
    const store = readStore();
    const authHeader = req.headers.authorization || '';
    const [, accessToken] = authHeader.split(' ');
    const token = String(accessToken || '').trim();
    const session = store.sessions?.[token];
    if (!session || isIsoDateExpired(session.expiresAt)) {
      return res.status(401).json({ success: false, error: 'Invalid session' });
    }
    const user = store.users?.[session.userId];
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    return res.status(200).json({ success: true, data: sanitizeUser(user) });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
