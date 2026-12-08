import mongoose from "mongoose";
import { config } from "./app.config.js";
import { logger } from "./logger.config.js";


mongoose.connection.on("error", (error) => {
    logger.error(
        { errorName: error.name },
        "MongoDB connection error"
    );
});


mongoose.connection.on("disconnected", () => {
    logger.warn("MongoDB disconnected");
});


mongoose.connection.on("reconnected", () => {
    logger.info("MongoDB reconnected");
});


export async function connectDB(): Promise<void> {
    await mongoose.connect(config.mongodbUri, {
        serverSelectionTimeoutMS: 30000,
        autoIndex: config.nodeEnv !== "production"
    });
    logger.info("MongoDB connected successfully");
}


export async function disconnectDB(): Promise<void> {
    await mongoose.disconnect();
    logger.info("MongoDB connection closed");
}