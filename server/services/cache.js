/**
 * Cache service — Redis when REDIS_URL is set, Map-based in-memory fallback.
 * Both implement the same interface: get / set / del / has
 */

class InMemoryCache {
  constructor() {
    this._store = new Map();
    this._ttls = new Map();
    console.log('[Cache] Using in-memory cache (no REDIS_URL set)');
  }

  async get(key) {
    const ttlEntry = this._ttls.get(key);
    if (ttlEntry && Date.now() > ttlEntry) {
      this._store.delete(key);
      this._ttls.delete(key);
      return null;
    }
    return this._store.get(key) ?? null;
  }

  async set(key, value, ttlSeconds = 300) {
    this._store.set(key, value);
    if (ttlSeconds > 0) {
      this._ttls.set(key, Date.now() + ttlSeconds * 1000);
    }
  }

  async del(key) {
    this._store.delete(key);
    this._ttls.delete(key);
  }

  async has(key) {
    return (await this.get(key)) !== null;
  }
}

class RedisCache {
  constructor(redisUrl) {
    // Lazy-require so the app still boots without the redis package
    // If you want Redis, run: npm install redis
    const { createClient } = require('redis');
    this._client = createClient({ url: redisUrl });
    this._client.connect().catch((err) =>
      console.error('[Cache] Redis connection error:', err.message)
    );
    console.log('[Cache] Using Redis cache');
  }

  async get(key) {
    try {
      const val = await this._client.get(key);
      return val ? JSON.parse(val) : null;
    } catch {
      return null;
    }
  }

  async set(key, value, ttlSeconds = 300) {
    try {
      await this._client.setEx(key, ttlSeconds, JSON.stringify(value));
    } catch (err) {
      console.error('[Cache] Redis set error:', err.message);
    }
  }

  async del(key) {
    try {
      await this._client.del(key);
    } catch {}
  }

  async has(key) {
    return (await this.get(key)) !== null;
  }
}

function createCache(redisUrl) {
  if (redisUrl) {
    try {
      return new RedisCache(redisUrl);
    } catch {
      console.warn('[Cache] Redis init failed, falling back to in-memory');
    }
  }
  return new InMemoryCache();
}

module.exports = { createCache, InMemoryCache, RedisCache };
