import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { 
    createOrganizationSchema, 
    updateOrganizationSchema,
    listMembersSchema,
    addMemberSchema,
    updateMemberRoleSchema,
    updateMemberStatusSchema
} from "./organization.validator.js";
import { 
    createOrganizationController, 
    getUserOrganizationsController,
    getOrganizationController,
    updateOrganizationController,
    getOrganizationMembersController,
    addMemberController,
    updateMemberRoleController,
    updateMemberStatusController,
    deactivateOrganizationController
} from "./organization.controller.js";    
import { requireTenant } from "../../middlewares/tenant.middleware.js";
import { requireRole } from "../../middlewares/role.middleware.js";
import ticketRouter from "../tickets/ticket.routes.js";
import notificationRouter from "../notifications/notification.routes.js";
import knowledgeRouter from "../knowledge/knowledge.routes.js";
import supportAgentRouter from "../ai/agents/support.routes.js";




const router = Router();



// Create organization
router.post(
    "/",
    requireAuth,
    validate(createOrganizationSchema),
    createOrganizationController
);


// Get user's organizations
router.get(
    "/",
    requireAuth,
    getUserOrganizationsController
);


// Get single organization
router.get(
    "/:organizationId",
    requireAuth,
    requireTenant,
    getOrganizationController
);


// Update organization
router.patch(
    "/:organizationId",
    requireAuth,
    requireTenant,
    requireRole("OWNER", "ADMIN"),
    validate(updateOrganizationSchema),
    updateOrganizationController
);


router.get(
    "/:organizationId/members",
    requireAuth,
    requireTenant,
    requireRole("OWNER", "ADMIN"),
    validate(listMembersSchema),
    getOrganizationMembersController
);


router.post(
    "/:organizationId/members",
    requireAuth,
    requireTenant,
    requireRole("OWNER", "ADMIN"),
    validate(addMemberSchema),
    addMemberController
);


router.patch(
    "/:organizationId/members/:membershipId/role",
    requireAuth,
    requireTenant,
    requireRole("OWNER", "ADMIN"),
    validate(updateMemberRoleSchema),
    updateMemberRoleController
);



router.patch(
    "/:organizationId/members/:membershipId/status",
    requireAuth,
    requireTenant,
    requireRole("OWNER", "ADMIN"),
    validate(updateMemberStatusSchema),
    updateMemberStatusController
);



router.patch(
    "/:organizationId/deactivate",
    requireAuth,
    requireTenant,
    requireRole("OWNER"),
    deactivateOrganizationController
);


router.use("/:organizationId/tickets", ticketRouter);

router.use(
    "/:organizationId/notifications",
    notificationRouter
);


router.use(
    "/:organizationId/knowledge",
    knowledgeRouter
);

router.use(
    "/:organizationId/ai",
    supportAgentRouter
);




export default router;