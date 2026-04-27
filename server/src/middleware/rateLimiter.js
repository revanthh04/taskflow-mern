const rateLimit = require('express-rate-limit');
const { RedisStore } = require('rate-limit-redis');
const { getRedisClient } = require('../config/redis');

const makeStore = () => {
  try {
    const client = getRedisClient();
    return new RedisStore({ sendCommand: (...args) => client.call(...args) });
  } catch {
    return undefined; // fallback to in-memory
  }
};

// General API limiter — 200 req / 15 min per IP
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  store: makeStore(),
  message: { success: false, message: 'Too many requests, please try again later.' },
});

// Strict auth limiter — 20 req / 15 min
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  store: makeStore(),
  message: { success: false, message: 'Too many auth attempts, please try again later.' },
});

module.exports = { apiLimiter, authLimiter };
