import type {
    Request,
    Response,
    NextFunction
} from "express";

import { AppError } from "../../utils/AppError.js";

import {
    successResponse,
    paginatedResponse
} from "../../utils/apiResponse.js";

import {
    getNotificationsService,
    markNotificationReadService
} from "./notification.service.js";


export async function getNotificationsController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        const userId = req.user?.id;
        const tenant = req.tenant;

        if (!userId) {
            throw new AppError(401, "Unauthorized");
        }

        if (!tenant) {
            throw new AppError(403, "Tenant required");
        }

        const { page, limit } =
            res.locals.validated.query;


        const { items, totalItems, unreadCount } =
            await getNotificationsService(
                tenant.organizationId,
                userId,
                tenant.role,
                page,
                limit
            );


        const response = paginatedResponse(
            "Notifications fetched successfully",
            items,
            page,
            limit,
            totalItems
        );


        res.setHeader("Cache-Control", "no-store");

        res.status(200).json({
            ...response,
            data: {
                ...response.data,
                unreadCount
            }
        });

    } catch (error) {
        next(error);
    }

}


export async function markNotificationReadController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        const userId = req.user?.id;
        const tenant = req.tenant;

        if (!userId) {
            throw new AppError(401, "Unauthorized");
        }

        if (!tenant) {
            throw new AppError(403, "Tenant required");
        }

        const { notificationId } =
            res.locals.validated.params;


        await markNotificationReadService(
            tenant.organizationId,
            userId,
            tenant.role,
            notificationId
        );


        res.status(200).json(
            successResponse(
                "Notification marked as read",
                null
            )
        );

    } catch (error) {
        next(error);
    }

}