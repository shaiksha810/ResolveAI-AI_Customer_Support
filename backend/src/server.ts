import { createServer } from "node:http";
import { once } from "node:events";
import app from "./app.js";
import { config } from "./config/app.config.js";
import { connectDB, disconnectDB } from "./config/db.config.js";


const server = createServer(app);

let isShuttingDown = false;

// Graceful shutdown
async function shutdown(signal: string): Promise<void> {

    if (isShuttingDown) return;

    isShuttingDown = true;

    console.log(`${signal} received. Shutting down...`);

    const timeout = setTimeout(() => {
        console.error("Shutdown timed out");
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

        console.log("HTTP server closed");

        await disconnectDB();

        console.log("Graceful shutdown completed");

    } catch (error) {

        console.error("Shutdown failed");

        process.exit(1);

    } finally {

        clearTimeout(timeout);

    }

}


// Application startup

async function startServer(): Promise<void> {

    try {

        await connectDB();
        server.listen(config.port);
        await once(server, "listening");

        console.log(`ResolveAI running on port ${config.port}`);
        console.log(`Environment: ${config.nodeEnv}`);

        process.on("SIGINT", () => { void shutdown("SIGINT")});
        process.on("SIGTERM", () => {void shutdown("SIGTERM")});

    } catch (error) {

        console.error("Server startup failed:", error instanceof Error ? error.name : "UnknownError");

        try {
            await disconnectDB();
        } finally {
            process.exit(1);
        }
    }
}


void startServer();