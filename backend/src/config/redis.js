import Redis from 'ioredis';
import { env } from './env.js';
import logger from './logger.js';

let redisClient = null;
let isRedisEnabled = env.REDIS_ENABLED === 'true';

export async function connectRedis() {
  if (!isRedisEnabled) {
    logger.info('Redis disabled — skipping connection');
    return;
  }

  try {
    redisClient = new Redis({
      host:              env.REDIS_HOST,
      port:              parseInt(env.REDIS_PORT),
      password:          env.REDIS_PASSWORD || undefined,
      maxRetriesPerRequest: 3,
      enableReadyCheck:  true,
      lazyConnect:       true,
      retryStrategy:     (times) => Math.min(times * 100, 3000),
    });

    await redisClient.connect();
    await redisClient.ping();
    logger.info('✅ Redis connected');

    redisClient.on('error', (err) => {
      logger.error('Redis error:', err.message);
    });

    redisClient.on('reconnecting', () => {
      logger.warn('Redis reconnecting...');
    });
  } catch (err) {
    logger.warn(`Redis connection failed: ${err.message} — running without Redis`);
    isRedisEnabled = false;
    redisClient = null;
  }
}

export function getRedis() {
  return redisClient;
}

export function isRedisAvailable() {
  return isRedisEnabled && redisClient !== null;
}
