import { Router } from "express";
import { z } from "zod";

import { requireAuth }
    from "../../middlewares/auth.middleware.js";

import { requireTenant }
    from "../../middlewares/tenant.middleware.js";

import { validate }
    from "../../middlewares/validate.middleware.js";

import {
    getNotificationsController,
    markNotificationReadController
} from "./notification.controller.js";


const router = Router({
    mergeParams: true
});


const listNotificationsSchema = z.object({

    query: z.object({

        page: z.coerce.number()
            .int().min(1).max(10000).default(1),

        limit: z.coerce.number()
            .int().min(1).max(100).default(20)

    }).strict()

});


const markReadSchema = z.object({

    params: z.object({

        notificationId: z.string()
            .regex(/^[a-fA-F0-9]{24}$/)

    })

});


router.get(
    "/",
    requireAuth,
    requireTenant,
    validate(listNotificationsSchema),
    getNotificationsController
);


router.patch(
    "/:notificationId/read",
    requireAuth,
    requireTenant,
    validate(markReadSchema),
    markNotificationReadController
);


export default router;