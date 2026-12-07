const redis = require('redis');

class CacheService {
    constructor() {
        this.useRedis = false;
        this.client = null;
        this.memoryCache = new Map();

        if (process.env.REDIS_URL) {
            this.client = redis.createClient({
                url: process.env.REDIS_URL
            });

            this.client.on('error', (err) => {
                console.error('Redis Client Error', err);
                this.useRedis = false;
            });

            this.client.connect()
                .then(() => {
                    this.useRedis = true;
                    console.log('Redis connected');
                })
                .catch((err) => {
                    console.log('Failed to connect to Redis, using in-memory cache');
                    this.useRedis = false;
                });
        }
    }

    async get(key) {
        if (this.useRedis) {
            try {
                return await this.client.get(key);
            } catch (err) {
                console.error('Redis get error, falling back to memory', err);
                return this.memoryCache.get(key);
            }
        }
        return this.memoryCache.get(key);
    }

    async set(key, value, options = {}) {
        // options.EX is expiration in seconds
        if (this.useRedis) {
            try {
                await this.client.set(key, value, options);
            } catch (err) {
                console.error('Redis set error, falling back to memory', err);
                this.memoryCache.set(key, value);
            }
        } else {
            this.memoryCache.set(key, value);
            // Simple cleanup for memory cache if EX is provided
            if (options.EX) {
                setTimeout(() => {
                    this.memoryCache.delete(key);
                }, options.EX * 1000);
            }
        }
    }
}

const cacheService = new CacheService();

module.exports = cacheService;
