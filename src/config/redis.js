const Redis = require('ioredis');
const logger = require('../utils/logger');
const config = require('./index');

let redisClient = null;

const connectRedis = () => {
  if (config.env === 'test') {
    return null;
  }

  redisClient = new Redis(config.redis.url, {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      const delay = Math.min(times * 200, 2000);
      return delay;
    },
  });

  redisClient.on('connect', () => {
    logger.info('Redis connected');
  });

  redisClient.on('error', (err) => {
    logger.error('Redis connection error:', err);
  });

  return redisClient;
};

const getRedisClient = () => redisClient;

module.exports = { connectRedis, getRedisClient };
