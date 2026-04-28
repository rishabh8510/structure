import { getRedis, isRedisAvailable } from '../config/redis.js';
import logger from '../config/logger.js';

const DEFAULT_TTL = 3600; // 1 hour

export const CacheService = {
  async get(key) {
    if (!isRedisAvailable()) return null;
    try {
      const data = await getRedis().get(key);
      return data ? JSON.parse(data) : null;
    } catch (err) {
      logger.warn(`Cache GET failed [${key}]: ${err.message}`);
      return null;
    }
  },

  async set(key, value, ttl = DEFAULT_TTL) {
    if (!isRedisAvailable()) return;
    try {
      await getRedis().set(key, JSON.stringify(value), 'EX', ttl);
    } catch (err) {
      logger.warn(`Cache SET failed [${key}]: ${err.message}`);
    }
  },

  async del(key) {
    if (!isRedisAvailable()) return;
    try {
      await getRedis().del(key);
    } catch (err) {
      logger.warn(`Cache DEL failed [${key}]: ${err.message}`);
    }
  },

  async delByPattern(pattern) {
    if (!isRedisAvailable()) return;
    try {
      const keys = await getRedis().keys(pattern);
      if (keys.length) await getRedis().del(...keys);
    } catch (err) {
      logger.warn(`Cache DEL pattern failed [${pattern}]: ${err.message}`);
    }
  },

  async exists(key) {
    if (!isRedisAvailable()) return false;
    try {
      return (await getRedis().exists(key)) === 1;
    } catch {
      return false;
    }
  },

  // Token storage (refresh token blocklist / session store)
  async setToken(key, value, ttl) {
    return this.set(`token:${key}`, value, ttl);
  },

  async getToken(key) {
    return this.get(`token:${key}`);
  },

  async delToken(key) {
    return this.del(`token:${key}`);
  },

  // Blacklist a token (logout)
  async blacklistToken(token, ttlSeconds) {
    if (!isRedisAvailable()) return;
    await getRedis().set(`blacklist:${token}`, '1', 'EX', ttlSeconds);
  },

  async isBlacklisted(token) {
    if (!isRedisAvailable()) return false;
    return (await getRedis().exists(`blacklist:${token}`)) === 1;
  },
};
