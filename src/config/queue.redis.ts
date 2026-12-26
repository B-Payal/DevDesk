import type { ConnectionOptions } from "bullmq";
import "dotenv/config";

export const queueRedisConfig= {
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT ?? 6379),
    username: process.env.REDIS_USERNAME,
    password: process.env.REDIS_PASSWORD,
    maxRetriesPerRequest: null,
    tls:{}
} satisfies ConnectionOptions