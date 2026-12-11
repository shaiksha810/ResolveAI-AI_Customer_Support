import { createServer } from "node:http";
import app from "./app.js";
import { config } from "./config/app.config.js";
import { connectDB, disconnectDB } from "./config/db.config.js";
import { logger } from "./config/logger.config.js";
import User from "./modules/users/user.model.js";
import Session from "./modules/sessions/session.model.js";
import Membership from "./modules/memberships/membership.model.js";
import Organization from "./modules/organizations/organization.model.js";
import Message from "./modules/messages/message.model.js";
import { connectRedis, disconnectRedis } from "./config/redis.config.js";
import { redis } from "./config/redis.config.js";
import { closeTicketQueue } from "./queues/ticket.queue.js";
import { initializeSocket, closeSocketServer } from "./config/socket.config.js";
import Notification from "./modules/notifications/notification.model.js";
import { closeSocketAdapter } from "./config/socket-adapter.config.js";
import KnowledgeDocument from "./modules/knowledge/knowledge.model.js";
import { closeKnowledgeQueue } from "./queues/knowledge.queue.js";


const server = createServer(app);
let isShuttingDown = false;


// Graceful shutdown
async function shutdown(signal: string): Promise<void> {

    if (isShuttingDown) return;
    isShuttingDown = true;
    logger.info(`${signal} received. Shutting down...`);
    const timeout = setTimeout(() => {
        logger.error("Shutdown timed out");
        process.exit(1);

    }, 10000);


    try {
        await new Promise<void>((resolve, reject) => {
            server.close((error) => {
                if (error) {
                    reject(error);
                    return;
                }
                resolve();
            });
        });
        logger.info("HTTP server closed");
        await closeSocketServer();
        await closeSocketAdapter();
        await closeTicketQueue();
        await closeKnowledgeQueue();
        await disconnectRedis();
        await disconnectDB();
        logger.info("Graceful shutdown completed");
    } catch (error) {
        logger.error("Shutdown failed");
        process.exit(1);
    } finally {
        clearTimeout(timeout);
    }
}


// Application startup
async function startServer(): Promise<void> {
    try {

        await connectDB();
        await connectRedis();

        //redis code
        if (redis.status === "ready") {
            try {
                await redis.set("practice:name", "Shaiksha");
                const name = await redis.get("practice:name");
                console.log("Name:", name);
                await redis.set("practice:status", "OPEN", "EX", 60);
                const ttl = await redis.ttl("practice:status");
                console.log("Remaining TTL:", ttl);
                await redis.del("practice:name", "practice:status");
            } catch (error) {
                console.error("Redis practice failed", error);
            }
        }


        if (config.nodeEnv !== "production") {
            await User.init();
            await Session.init();
            await Membership.init();
            await Organization.init();
            await Message.init();
            await Notification.init();
            await KnowledgeDocument.init();
        }

        await initializeSocket(server);

        server.listen(config.port, "127.0.0.1", () => {
            logger.info(
                { port: config.port },
                "ResolveAI server started"
            );
        });



        process.on("SIGINT", () => { void shutdown("SIGINT") });
        process.on("SIGTERM", () => { void shutdown("SIGTERM") });

    } catch (error) {

        logger.error(`Server startup failed: ${error instanceof Error ? error.name : "UnknownError"}`);

        try {
            await Promise.allSettled([
                closeTicketQueue(),
                disconnectRedis(),
                disconnectDB()
            ]);

        } finally {
            process.exit(1);
        }
    }
}


void startServer();