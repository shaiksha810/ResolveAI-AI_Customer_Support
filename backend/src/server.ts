import { createServer } from "node:http";
import { once } from "node:events";
import app from "./app.js";
import { config } from "./config/app.config.js";
import { connectDB, disconnectDB } from "./config/db.config.js";
import { logger } from "./config/logger.config.js";
import User from "./modules/users/user.model.js";
import Session from "./modules/sessions/session.model.js";
import Membership from "./modules/memberships/membership.model.js";
import Organization from "./modules/organizations/organization.model.js";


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
        if (config.nodeEnv !== "production") {
            await User.init();
            await Session.init();
            await Membership.init();
            await Organization.init();

        }
        server.listen(config.port);
        await once(server, "listening");

        logger.info(`ResolveAI running on port ${config.port}`);
        logger.info(`Environment: ${config.nodeEnv}`);

        process.on("SIGINT", () => { void shutdown("SIGINT") });
        process.on("SIGTERM", () => { void shutdown("SIGTERM") });

    } catch (error) {

        logger.error(`Server startup failed: ${error instanceof Error ? error.name : "UnknownError"}`);

        try {
            await disconnectDB();
        } finally {
            process.exit(1);
        }
    }
}


void startServer();