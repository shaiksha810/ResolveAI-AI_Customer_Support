import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middlewares/auth.middleware.js";
import { requireTenant } from "../../middlewares/tenant.middleware.js";
import { requireRole } from "../../middlewares/role.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { uploadPDF } from "../../middlewares/upload.middleware.js";

import {
    uploadKnowledgeController,
    getKnowledgeDocumentsController,
    processKnowledgeController,
    deleteKnowledgeController
} from "./knowledge.controller.js";

import { rateLimit } from "express-rate-limit";
import { askKnowledgeController } from "./knowledge.controller.js";


const router = Router({
    mergeParams: true
});


const uploadKnowledgeSchema = z.object({

    body: z.object({

        title: z.string().trim().min(3).max(200)

    }).strict()

});


const listKnowledgeSchema = z.object({

    query: z.object({

        page: z.coerce.number()
            .int().min(1).max(10000).default(1),

        limit: z.coerce.number()
            .int().min(1).max(100).default(20)

    }).strict()

});

const searchKnowledgeSchema = z.object({
    body: z.object({
        question: z.string()
            .trim()
            .min(3)
            .max(1000)
    }).strict()
});


router.post(
    "/",
    requireAuth,
    requireTenant,
    requireRole("OWNER", "ADMIN"),
    uploadPDF.single("file"),
    validate(uploadKnowledgeSchema),
    uploadKnowledgeController
);


router.get(
    "/",
    requireAuth,
    requireTenant,
    requireRole("OWNER", "ADMIN"),
    validate(listKnowledgeSchema),
    getKnowledgeDocumentsController
);

const processKnowledgeSchema = z.object({

    params: z.object({

        documentId: z.string()
            .regex(/^[a-fA-F0-9]{24}$/)

    })

});


router.post(
    "/:documentId/process",
    requireAuth,
    requireTenant,
    requireRole("OWNER", "ADMIN"),
    validate(processKnowledgeSchema),
    processKnowledgeController
);

const aiLimiter = rateLimit({

    windowMs: 60 * 1000,

    limit: 10,

    standardHeaders: "draft-8",

    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many AI requests. Please try again later."
    }

});


router.post(
    "/ask",
    requireAuth,
    requireTenant,
    requireRole(
        "OWNER",
        "ADMIN",
        "SUPPORT_AGENT",
        "CUSTOMER"
    ),
    aiLimiter,
    validate(searchKnowledgeSchema),
    askKnowledgeController
);


router.delete(
    "/:documentId",
    requireAuth,
    requireTenant,
    requireRole("OWNER", "ADMIN"),
    validate(processKnowledgeSchema),
    deleteKnowledgeController
);


export default router;