import { Router } from "express";

import { getTicket } from "./ticket.controller.js";

import { requireAuth } from "../../middlewares/requireAuth.js";
import { requireTenant } from "../../middlewares/requireTenant.js";
import { requireRole } from "../../middlewares/requireRole.js";


const router = Router();


router.get(
    "/organizations/:organizationId/tickets/:ticketId",
    requireAuth,
    requireTenant,
    requireRole("OWNER", "ADMIN"),
    getTicket
);


export default router;