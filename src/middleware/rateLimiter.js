const { RateLimiterMemory } = require('rate-limiter-flexible');
const config = require('../config');
const ApiError = require('../utils/ApiError');

// Use in-memory rate limiter (works without Redis in test/dev; in production, swap for RateLimiterRedis)
const limiter = new RateLimiterMemory({
  points: config.rateLimit.max,
  duration: config.rateLimit.windowSec,
});

const rateLimiter = async (req, res, next) => {
  try {
    const key = req.ip;
    const result = await limiter.consume(key);
    res.set({
      'X-RateLimit-Limit': config.rateLimit.max,
      'X-RateLimit-Remaining': result.remainingPoints,
      'X-RateLimit-Reset': new Date(Date.now() + result.msBeforeNext).toISOString(),
    });
    next();
  } catch (rlRes) {
    res.set({
      'X-RateLimit-Limit': config.rateLimit.max,
      'X-RateLimit-Remaining': 0,
      'Retry-After': Math.ceil(rlRes.msBeforeNext / 1000),
    });
    next(ApiError.tooMany('Rate limit exceeded. Try again later.'));
  }
};

module.exports = rateLimiter;
