import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware.js";
import { requireTenant } from "../../middlewares/tenant.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { rateLimit } from "express-rate-limit";

import { 
    createTicketSchema, 
    listTicketsSchema,
    getTicketSchema,
    updateTicketStatusSchema,
    updateTicketPrioritySchema, 
} from "./ticket.validator.js";


import { 
    createTicketController, 
    getTicketsController,
    getTicketByIdController,
    updateTicketStatusController,
    updateTicketPriorityController,
    suggestTicketReplyController
} from "./ticket.controller.js";

import { requireRole } from "../../middlewares/role.middleware.js";
import { assignTicketSchema } from "./ticket.validator.js";
import { assignTicketController } from "./ticket.controller.js";

import {
    sendMessageSchema,
    listMessagesSchema
} from "../messages/message.validator.js";

import {
    sendMessageController,
    getMessagesController,
    createInternalNoteController,
    getInternalNotesController
} from "../messages/message.controller.js";


const router = Router({ mergeParams: true });


router.post(
    "/",
    requireAuth,
    requireTenant,
    validate(createTicketSchema),
    createTicketController
);



router.get(
    "/",
    requireAuth,
    requireTenant,
    validate(listTicketsSchema),
    getTicketsController
);



router.get(
    "/:ticketId",
    requireAuth,
    requireTenant,
    validate(getTicketSchema),
    getTicketByIdController
);



router.patch(
    "/:ticketId/assign",
    requireAuth,
    requireTenant,
    requireRole("OWNER", "ADMIN"),
    validate(assignTicketSchema),
    assignTicketController
);


router.patch(
    "/:ticketId/status",
    requireAuth,
    requireTenant,
    requireRole(
        "OWNER",
        "ADMIN",
        "SUPPORT_AGENT"
    ),
    validate(updateTicketStatusSchema),
    updateTicketStatusController
);



router.patch(
    "/:ticketId/priority",
    requireAuth,
    requireTenant,
    requireRole(
        "OWNER",
        "ADMIN",
        "SUPPORT_AGENT"
    ),
    validate(updateTicketPrioritySchema),
    updateTicketPriorityController
);



router.post(
    "/:ticketId/messages",
    requireAuth,
    requireTenant,
    validate(sendMessageSchema),
    sendMessageController
);


router.get(
    "/:ticketId/messages",
    requireAuth,
    requireTenant,
    validate(listMessagesSchema),
    getMessagesController
);



router.post(
    "/:ticketId/notes",
    requireAuth,
    requireTenant,
    requireRole("OWNER", "ADMIN", "SUPPORT_AGENT"),
    validate(sendMessageSchema),
    createInternalNoteController
);


router.get(
    "/:ticketId/notes",
    requireAuth,
    requireTenant,
    requireRole("OWNER", "ADMIN", "SUPPORT_AGENT"),
    validate(listMessagesSchema),
    getInternalNotesController
);


const replyLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many AI reply requests"
    }
});


router.post(
    "/:ticketId/ai-reply",
    requireAuth,
    requireTenant,
    requireRole(
        "OWNER",
        "ADMIN",
        "SUPPORT_AGENT"
    ),
    replyLimiter,
    validate(getTicketSchema),
    suggestTicketReplyController
);



export default router;