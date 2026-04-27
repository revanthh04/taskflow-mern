const { getRedisClient } = require('../config/redis');
const logger = require('../utils/logger');

/**
 * Redis-backed response cache middleware.
 * Usage: router.get('/path', cache(300), handler)
 * @param {number} ttlSeconds - cache TTL in seconds
 */
const cache = (ttlSeconds = 60) => async (req, res, next) => {
  // Skip cache for non-GET or authenticated mutations
  if (req.method !== 'GET') return next();

  const redis = getRedisClient();
  const key = `cache:${req.originalUrl}:${req.user?.id || 'anon'}`;

  try {
    const cached = await redis.get(key);
    if (cached) {
      res.setHeader('X-Cache', 'HIT');
      return res.json(JSON.parse(cached));
    }
  } catch (err) {
    logger.warn(`Cache read error: ${err.message}`);
  }

  // Override res.json to store result in cache
  const originalJson = res.json.bind(res);
  res.json = async (data) => {
    try {
      await redis.setex(key, ttlSeconds, JSON.stringify(data));
    } catch (err) {
      logger.warn(`Cache write error: ${err.message}`);
    }
    res.setHeader('X-Cache', 'MISS');
    return originalJson(data);
  };

  next();
};

/**
 * Invalidate all cache keys matching a pattern prefix.
 */
const invalidateCache = async (pattern) => {
  const redis = getRedisClient();
  try {
    const keys = await redis.keys(`cache:*${pattern}*`);
    if (keys.length) await redis.del(...keys);
  } catch (err) {
    logger.warn(`Cache invalidation error: ${err.message}`);
  }
};

module.exports = { cache, invalidateCache };
