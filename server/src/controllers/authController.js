const User = require('../models/User');
const { createError } = require('../utils/errors');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  REFRESH_COOKIE_OPTIONS,
} = require('../utils/jwt');

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (await User.findOne({ email }).lean()) {
      return next(createError(409, 'Email already registered'));
    }

    const user = await User.create({ name, email, passwordHash: password });
    const accessToken = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    // Store refresh token in DB
    user.refreshTokens.push(refreshToken);
    await User.findByIdAndUpdate(user._id, { $push: { refreshTokens: refreshToken } });

    res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);
    res.status(201).json({
      success: true,
      data: { user: user.toPublicJSON(), accessToken },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+passwordHash +refreshTokens');
    if (!user || !(await user.comparePassword(password))) {
      return next(createError(401, 'Invalid email or password'));
    }
    if (!user.isActive) return next(createError(403, 'Account deactivated'));

    const accessToken = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    // Limit stored refresh tokens to last 5 devices
    const tokens = [...(user.refreshTokens || []).slice(-4), refreshToken];
    user.refreshTokens = tokens;
    user.lastSeen = new Date();
    await user.save();

    res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);
    res.json({
      success: true,
      data: { user: user.toPublicJSON(), accessToken },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/refresh
const refresh = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) return next(createError(401, 'No refresh token'));

    let decoded;
    try {
      decoded = verifyRefreshToken(token);
    } catch {
      return next(createError(401, 'Invalid or expired refresh token'));
    }

    const user = await User.findById(decoded.sub).select('+refreshTokens');
    if (!user || !user.refreshTokens.includes(token)) {
      return next(createError(401, 'Refresh token reuse detected'));
    }

    // Rotate token
    const newRefreshToken = signRefreshToken(user._id);
    user.refreshTokens = user.refreshTokens
      .filter((t) => t !== token)
      .slice(-4)
      .concat(newRefreshToken);
    await user.save();

    const accessToken = signAccessToken(user._id);
    res.cookie('refreshToken', newRefreshToken, REFRESH_COOKIE_OPTIONS);
    res.json({ success: true, data: { accessToken } });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout
const logout = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (token) {
      await User.findByIdAndUpdate(req.user?.id, {
        $pull: { refreshTokens: token },
      });
    }
    res.clearCookie('refreshToken', { path: '/api/auth' });
    res.json({ success: true, message: 'Logged out' });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, refresh, logout };
