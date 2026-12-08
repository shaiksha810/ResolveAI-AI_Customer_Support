import express from "express";
import mongoose from "mongoose";
import ticketRouter from "./modules/tickets/ticket.routes.js";
import { requestLogger } from "./middlewares/requestlogger.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import { notFoundHandler } from "./middlewares/notFound.middleware.js";
import { successResponse,errorResponse } from "./utils/apiResponse.js";
import authRouter from "./modules/auth/auth.routes.js";
import cookieParser from "cookie-parser";
import { requireAuth } from "./middlewares/auth.middleware.js";
import { requireTenant } from "./middlewares/tenant.middleware.js";
import { requireRole } from "./middlewares/role.middleware.js";
import organizationRouter from "./modules/organizations/organization.routes.js";


const app = express();


app.disable("x-powered-by");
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



app.get("/api/organizations/:organizationId/test-tenant",requireAuth,requireTenant,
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




// Application routes
app.use("/api/auth", authRouter);
app.use("/api/organizations", organizationRouter);
app.use("/api/tickets", ticketRouter);
app.use(notFoundHandler);
app.use(errorHandler);


export default app;