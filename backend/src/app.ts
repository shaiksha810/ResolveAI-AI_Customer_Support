import express from "express";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";

import path from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";

import { config } from "./config/app.config.js";

import { requestLogger } from "./middlewares/requestlogger.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import { notFoundHandler } from "./middlewares/notFound.middleware.js";

import {
    successResponse,
    errorResponse
} from "./utils/apiResponse.js";

import authRouter from "./modules/auth/auth.routes.js";
import organizationRouter from "./modules/organizations/organization.routes.js";

import { requireAuth } from "./middlewares/auth.middleware.js";
import { requireTenant } from "./middlewares/tenant.middleware.js";
import { requireRole } from "./middlewares/role.middleware.js";


const app = express();

const isProduction = config.nodeEnv === "production";


app.disable("x-powered-by");


// Render reverse proxy configuration

if (isProduction) {
    app.set("trust proxy", 1);
}


app.use(requestLogger);
app.use(express.json());
app.use(cookieParser());


// Liveness check

app.get(["/health", "/health/live"], (req, res) => {

    res.status(200).json(
        successResponse("Server is alive", null)
    );

});


// Database readiness check

app.get("/health/ready", async (req, res) => {

    try {

        const db = mongoose.connection.db;

        if (mongoose.connection.readyState !== 1 || !db) {

            res.status(503).json(
                errorResponse("Database unavailable")
            );

            return;

        }

        await db.command({ ping: 1 });

        res.status(200).json(
            successResponse("Server is ready", {
                database: "connected"
            })
        );

    } catch {

        res.status(503).json(
            errorResponse("Database unavailable")
        );

    }

});


// Development testing routes

if (!isProduction) {

    app.get(
        "/api/organizations/:organizationId/test-tenant",
        requireAuth,
        requireTenant,
        (req, res) => {

            res.status(200).json(
                successResponse(
                    "Tenant access verified",
                    req.tenant
                )
            );

        }
    );


    app.get(
        "/api/organizations/:organizationId/test-admin",
        requireAuth,
        requireTenant,
        requireRole("OWNER", "ADMIN"),
        (req, res) => {

            res.status(200).json(
                successResponse(
                    "Admin access granted",
                    req.tenant
                )
            );

        }
    );

}


// Application routes

app.use("/api/auth", authRouter);

app.use("/api/organizations", organizationRouter);


// Unknown API routes

app.use("/api", notFoundHandler);

app.use("/health", notFoundHandler);


// Serve React frontend in production

if (isProduction) {

    const frontendPath = fileURLToPath(
        new URL("../../frontend/dist/", import.meta.url)
    );

    const indexPath = path.join(
        frontendPath,
        "index.html"
    );


    if (!existsSync(indexPath)) {

        throw new Error(
            "Frontend production build not found"
        );

    }


    app.use(express.static(frontendPath));

    app.use("/assets", notFoundHandler);


    // React Router fallback

    app.use((req, res, next) => {

        if (
            req.method !== "GET" ||
            !req.headers.accept?.includes("text/html")
        ) {

            next();
            return;

        }

        res.sendFile(indexPath);

    });

}


// Error handling

app.use(notFoundHandler);

app.use(errorHandler);


export default app;