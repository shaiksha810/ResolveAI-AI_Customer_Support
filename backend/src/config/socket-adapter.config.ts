import { Redis } from "ioredis";

import { createAdapter } from "@socket.io/redis-adapter";

import { config } from "./app.config.js";
import { logger } from "./logger.config.js";

import type { AppSocketServer }
    from "../types/socket.types.js";


const pubClient = new Redis(config.redisUrl, {
    lazyConnect: true,
    connectTimeout: 3000,
    maxRetriesPerRequest: 1
});


const subClient = pubClient.duplicate();


pubClient.on("error", () => {
    logger.warn("Socket publisher Redis error");
});


subClient.on("error", () => {
    logger.warn("Socket subscriber Redis error");
});


export async function initializeSocketAdapter(
    io: AppSocketServer
): Promise<void> {

    try {

        await Promise.all([
            pubClient.connect(),
            subClient.connect()
        ]);


        io.adapter(
            createAdapter(pubClient, subClient)
        );


        logger.info("Socket.io Redis adapter configured");

    } catch {

        await closeSocketAdapter();

        logger.warn(
            "Redis adapter unavailable. Using local Socket.io adapter"
        );

    }

}


export async function closeSocketAdapter(): Promise<void> {

    pubClient.disconnect();

    subClient.disconnect();

}