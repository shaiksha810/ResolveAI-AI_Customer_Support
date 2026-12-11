import { createServer } from "node:http";

import app from "./app.js";

import { config } from "./config/app.config.js";

import {
    connectDB,
    disconnectDB
} from "./config/db.config.js";

import { logger } from "./config/logger.config.js";

import User from "./modules/users/user.model.js";
import Session from "./modules/sessions/session.model.js";
import Membership from "./modules/memberships/membership.model.js";
import Organization from "./modules/organizations/organization.model.js";
import Message from "./modules/messages/message.model.js";
import Notification from "./modules/notifications/notification.model.js";
import KnowledgeDocument from "./modules/knowledge/knowledge.model.js";

import {
    connectRedis,
    disconnectRedis
} from "./config/redis.config.js";

import { closeTicketQueue } from "./queues/ticket.queue.js";

import { closeKnowledgeQueue } from "./queues/knowledge.queue.js";

import {
    initializeSocket,
    closeSocketServer
} from "./config/socket.config.js";

import {
    closeSocketAdapter
} from "./config/socket-adapter.config.js";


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

        // Close Socket.io connections first

        await closeSocketServer();


        // Close HTTP server if still running

        if (server.listening) {

            await new Promise<void>((resolve, reject) => {

                server.close(error => {

                    if (error) {

                        reject(error);
                        return;

                    }

                    resolve();

                });

            });

        }


        logger.info("HTTP server closed");


        await closeSocketAdapter();

        await closeTicketQueue();

        await closeKnowledgeQueue();

        await disconnectRedis();

        await disconnectDB();


        logger.info("Graceful shutdown completed");

    } catch {

        logger.error("Shutdown failed");

        process.exitCode = 1;

    } finally {

        clearTimeout(timeout);

    }


    process.exit(process.exitCode ?? 0);

}


// Application startup

async function startServer(): Promise<void> {

    try {

        await connectDB();

        await connectRedis();


        // Initialize indexes in development

        if (config.nodeEnv !== "production") {

            await User.init();

            await Session.init();

            await Membership.init();

            await Organization.init();

            await Message.init();

            await Notification.init();

            await KnowledgeDocument.init();

        }


        // Initialize Socket.io

        await initializeSocket(server);


        // Server host

        const host = config.nodeEnv === "production"
            ? "0.0.0.0"
            : "127.0.0.1";


        await new Promise<void>((resolve, reject) => {

            server.once("error", reject);

            server.listen(config.port, host, () => {

                server.off("error", reject);

                resolve();

            });

        });


        logger.info(

            {
                port: config.port,
                host,
                environment: config.nodeEnv
            },

            "ResolveAI server started"

        );


        process.on("SIGINT", () => {

            void shutdown("SIGINT");

        });


        process.on("SIGTERM", () => {

            void shutdown("SIGTERM");

        });


    } catch (error) {

        logger.error(
            `Server startup failed: ${
                error instanceof Error
                    ? error.name
                    : "UnknownError"
            }`
        );


        await Promise.allSettled([
            closeSocketServer()
        ]);

        await Promise.allSettled([
            closeSocketAdapter(),
            closeTicketQueue(),
            closeKnowledgeQueue()
        ]);

        await Promise.allSettled([
            disconnectRedis(),
            disconnectDB()
        ]);


        process.exit(1);

    }

}


void startServer();