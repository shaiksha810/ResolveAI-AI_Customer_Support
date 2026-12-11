import { Redis } from "ioredis";
import { config } from "./app.config.js";
import { logger } from "./logger.config.js";


export const redis = new Redis(config.redisUrl, {
    lazyConnect: true,
    connectTimeout: 3000,
    commandTimeout: 2000,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    retryStrategy(times) {
        return Math.min(times * 200, 2000);
    }
});


redis.on("ready", () => {
    logger.info("Redis connected successfully");
});


redis.on("error", (error) => {
    logger.error(
        { errorName: error.name },
        "Redis connection error"
    );
});


redis.on("reconnecting", (delay: number) => {
    logger.warn(
        { delay },
        "Redis reconnecting"
    );
});


redis.on("end", () => {
    logger.info("Redis connection ended");
});




export async function connectRedis(): Promise<void> {

    try {

        await redis.connect();

    } catch {

        logger.warn(
            "Redis unavailable. Continuing without Redis"
        );

    }

}


export async function disconnectRedis(): Promise<void> {
    try {

        if (redis.status === "ready") {
            await redis.quit();
        }

    } catch {

        logger.warn("Redis graceful shutdown failed");

    } finally {

        redis.disconnect();

    }

}