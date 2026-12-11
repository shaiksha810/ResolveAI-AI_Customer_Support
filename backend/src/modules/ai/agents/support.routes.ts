import { Router } from "express";
import { z } from "zod";
import { rateLimit } from "express-rate-limit";
import { requireAuth } from "../../../middlewares/auth.middleware.js";
import { requireTenant } from "../../../middlewares/tenant.middleware.js";
import { requireRole } from "../../../middlewares/role.middleware.js";
import { validate } from "../../../middlewares/validate.middleware.js";
import { chatWithSupportAgentController } from "./support.controller.js";


const router = Router({
    mergeParams: true
});


const chatSchema = z.object({
    body: z.object({
        message: z.string()
            .trim()
            .min(1)
            .max(2000)
    }).strict()
});


const chatLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many AI requests. Try again later."
    }
});


router.post(
    "/chat",
    requireAuth,
    requireTenant,
    requireRole("CUSTOMER"),
    chatLimiter,
    validate(chatSchema),
    chatWithSupportAgentController
);
export default router;