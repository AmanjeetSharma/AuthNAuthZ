import { Redis } from "ioredis";
import { env } from "../../app/config/env.js";
import { logger } from "../../app/config/logger.js";

export const redis = new Redis(env.REDIS_URL, {
    lazyConnect: true,

    connectTimeout: 10_000,

    commandTimeout: 5_000,

    maxRetriesPerRequest: 3,

    enableReadyCheck: true,

    enableOfflineQueue: false,

    retryStrategy: (times: number): number => { //capped exponential backoff
        const delay = Math.min(
            100 * Math.pow(2, times - 1),
            5000
        );

        return delay;
    }
});

// Connection lifecycle events

redis.on("connect", () => {
    logger.info("Redis connection established");
});

redis.on("ready", () => {
    logger.info("Redis is ready to accept commands");
});

redis.on("error", (error: Error) => {
    logger.error({ err: error }, "Redis connection error");
});

redis.on("close", () => {
    logger.warn("Redis connection closed");
});

redis.on("reconnecting", (delay: number) => {
    logger.warn({ delay }, "Redis reconnecting");
});

redis.on("end", () => {
    logger.info("Redis connection ended");
});

// Connection lifecycle functions

export const connectRedis = async (): Promise<void> => {
    if (redis.status === "ready") {
        return;
    }

    await redis.connect();
    await redis.ping();
};

export const disconnectRedis = async (): Promise<void> => {
    if (redis.status === "end") {
        return;
    }

    if (redis.status === "ready") {
        try {
            await redis.quit();

            logger.info("Redis graceful quit completed");

        } catch (error) {
            logger.error(
                { err: error },
                "Redis graceful shutdown failed"
            );

            redis.disconnect();

            logger.warn("Redis forcibly disconnected");
        }
    } else {
        redis.disconnect();

        logger.info("Redis client disconnected");
    }
};