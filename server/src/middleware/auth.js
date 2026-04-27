const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createError } = require('../utils/errors');

/**
 * Verifies the Bearer JWT in the Authorization header.
 * Attaches `req.user` with lean user data on success.
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(createError(401, 'No token provided'));
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    const user = await User.findById(decoded.sub).select('name email role plan isActive').lean();
    if (!user || !user.isActive) {
      return next(createError(401, 'User not found or deactivated'));
    }

    req.user = { ...user, id: user._id.toString() };
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') return next(createError(401, 'Token expired'));
    if (err.name === 'JsonWebTokenError') return next(createError(401, 'Invalid token'));
    next(err);
  }
};

/**
 * Optional auth — attaches user if token is present, otherwise continues.
 */
const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return next();
  return authenticate(req, res, next);
};

module.exports = { authenticate, optionalAuth };
