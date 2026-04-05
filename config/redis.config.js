const Redis = require('ioredis');

const redis = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: 6379,
});

redis.on('connect', () => {
    console.log('Redis connected through Bind Mount');
});

redis.on('error', (err) => {
    console.error('Redis error due to not redis :', err.message);
});

module.exports = redis;
