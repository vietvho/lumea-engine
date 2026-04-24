import { Redis } from 'ioredis';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

export const connection = new Redis(REDIS_URL, {
  maxRetriesPerRequest: null, // Required by BullMQ
});

connection.on('error', (err) => {
  console.error('[Redis] Connection Error:', err);
});

export const getCache = async (key: string) => {
  const data = await connection.get(key);
  return data ? JSON.parse(data) : null;
};

export const setCache = async (key: string, value: any, ttlSeconds?: number) => {
  const serialized = JSON.stringify(value);
  if (ttlSeconds) {
    await connection.set(key, serialized, 'EX', ttlSeconds);
  } else {
    await connection.set(key, serialized);
  }
};
