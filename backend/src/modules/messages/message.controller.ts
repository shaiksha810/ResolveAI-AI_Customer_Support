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
    sendMessageService,
    getMessagesService
} from "./message.service.js";

import type {
    SendMessageInput,
    ListMessagesQuery
} from "./message.validator.js";






export async function sendMessageController(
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
            throw new AppError(403, "Tenant access required");
        }

        const ticketId: string =
            res.locals.validated.params.ticketId;

        const input: SendMessageInput =
            res.locals.validated.body;


        const message = await sendMessageService(
            tenant.organizationId,
            userId,
            tenant.role,
            ticketId,
            input
        );


        res.status(201).json(
            successResponse(
                "Message sent successfully",
                message
            )
        );

    } catch (error) {
        next(error);
    }

}





export async function getMessagesController(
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
            throw new AppError(403, "Tenant access required");
        }

        const ticketId: string =
            res.locals.validated.params.ticketId;

        const query: ListMessagesQuery =
            res.locals.validated.query;


        const { items, totalItems } =
            await getMessagesService(
                tenant.organizationId,
                userId,
                tenant.role,
                ticketId,
                query
            );


        res.setHeader("Cache-Control", "no-store");

        res.status(200).json(
            paginatedResponse(
                "Messages fetched successfully",
                items,
                query.page,
                query.limit,
                totalItems
            )
        );

    } catch (error) {
        next(error);
    }

}



export async function createInternalNoteController(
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
            throw new AppError(403, "Tenant access required");
        }

        const ticketId: string =
            res.locals.validated.params.ticketId;

        const input: SendMessageInput =
            res.locals.validated.body;


        const note = await sendMessageService(
            tenant.organizationId,
            userId,
            tenant.role,
            ticketId,
            input,
            true
        );


        res.status(201).json(
            successResponse(
                "Internal note created successfully",
                note
            )
        );

    } catch (error) {
        next(error);
    }

}





export async function getInternalNotesController(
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
            throw new AppError(403, "Tenant access required");
        }

        const ticketId: string =
            res.locals.validated.params.ticketId;

        const query: ListMessagesQuery =
            res.locals.validated.query;


        const { items, totalItems } =
            await getMessagesService(
                tenant.organizationId,
                userId,
                tenant.role,
                ticketId,
                query,
                true
            );


        res.setHeader("Cache-Control", "no-store");

        res.status(200).json(
            paginatedResponse(
                "Internal notes fetched successfully",
                items,
                query.page,
                query.limit,
                totalItems
            )
        );

    } catch (error) {
        next(error);
    }

}