import IORedis from "ioredis";

// Local redis doesn't use TLS, so we set a flag here to allow for variation in configs.
const useLocalRedis = process.env.USE_LOCAL_REDIS === "true";

// UPLOAD API
const redisPortUpload: number = Number.parseInt(
  process.env.UPSTASH_UPLOAD_PORT ? process.env.UPSTASH_UPLOAD_PORT : "6379",
);
const redisHostUpload: string = process.env.UPSTASH_UPLOAD_HOST || "";
const redisPasswordUpload: string = process.env.UPSTASH_UPLOAD_PASSWORD || "";


// PAYPAL ORDER METADATA
const redisPortPayPalOrders: number = Number.parseInt(
  process.env.PAYPAL_ORDERS_REDIS_PORT ? process.env.PAYPAL_ORDERS_REDIS_PORT : "6379",
);
const redisHostPayPalOrders: string = process.env.PAYPAL_ORDERS_REDIS_HOST || "";
const redisPasswordPayPalOrders: string = process.env.PAYPAL_ORDERS_REDIS_PASSWORD || "";

export const redisConnectionPayPalOrders = new IORedis({
  host: redisHostPayPalOrders,
  port: redisPortPayPalOrders,
  password: redisPasswordPayPalOrders,
  maxRetriesPerRequest: null,
  tls: {},
});

export const redisConnectionUpload = new IORedis({
  host: redisHostUpload,
  port: redisPortUpload,
  password: redisPasswordUpload,
  maxRetriesPerRequest: null,
  tls: useLocalRedis ? undefined : {},
});
