import { redis } from "../config/redis.config.js";
import { logger } from "../config/logger.config.js";


export async function getCache(
    key: string
): Promise<unknown> {

    if (redis.status !== "ready") {
        return null;
    }

    try {
        const data = await redis.get(key);
        return data === null
            ? null
            : JSON.parse(data);

    } catch {
        logger.warn("Cache read failed");
        return null;
    }
}



export async function setCache(
    key: string,
    data: object,
    ttl: number = 60
): Promise<void> {

    if (redis.status !== "ready") {
        return;
    }

    try {
        await redis.set(
            key,
            JSON.stringify(data),
            "EX",
            ttl
        );

    } catch {

        logger.warn("Cache write failed");

    }

}






export async function deleteCache(
    key: string
): Promise<void> {

    if (redis.status !== "ready") {
        logger.warn("Cache invalidation unavailable");
        return;
    }

    try {

        await redis.del(key);

    } catch {

        logger.warn("Cache invalidation failed");

    }

}