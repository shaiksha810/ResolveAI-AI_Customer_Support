import mongoose from "mongoose";
import { config } from "./app.config.js";


mongoose.connection.on("error", (error) => {
    console.error(
        "MongoDB connection error:",
        error.name
    );
});


mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected");
});


mongoose.connection.on("reconnected", () => {
    console.log("MongoDB reconnected");
});



export async function connectDB(): Promise<void> {

    await mongoose.connect(config.mongodbUri, {
        serverSelectionTimeoutMS: 30000,
        autoIndex: config.nodeEnv !== "production"
    });
    console.log("MongoDB connected successfully");
}


export async function disconnectDB(): Promise<void> {
    await mongoose.disconnect();
    console.log("MongoDB connection closed");
}