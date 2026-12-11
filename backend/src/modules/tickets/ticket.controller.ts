import type {Request, Response, NextFunction } from "express";
import { AppError } from "../../utils/AppError.js";
import { successResponse, paginatedResponse } from "../../utils/apiResponse.js";
import { 
    createTicketService, 
    getTicketsService, 
    getTicketByIdService,
    assignTicketService,
    updateTicketStatusService,
    updateTicketPriorityService,
    suggestTicketReplyService
} from "./ticket.service.js";

import type { 
    CreateTicketInput, 
    ListTicketsQuery, 
    AssignTicketInput,
    UpdateTicketStatusInput,
    UpdateTicketPriorityInput 
} from "./ticket.validator.js";


export async function createTicketController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        const userId = req.user?.id;
        const organizationId = req.tenant?.organizationId;

        if (!userId) throw new AppError(401, "Unauthorized");
        if (!organizationId) throw new AppError(403, "Tenant access required");

        const input: CreateTicketInput = res.locals.validated.body;

        const ticket = await createTicketService(
            organizationId,
            userId,
            input
        );


        res.status(201).json(
            successResponse(
                "Ticket created successfully",
                ticket
            )
        );

    } catch (error) {
        next(error);
    }
}




export async function getTicketsController(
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


        const query: ListTicketsQuery = res.locals.validated.query;


        const { items, totalItems } =
            await getTicketsService(
                tenant.organizationId,
                userId,
                tenant.role,
                query
            );


        res.setHeader("Cache-Control", "no-store");

        res.status(200).json(
            paginatedResponse(
                "Tickets fetched successfully",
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






export async function getTicketByIdController(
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

        const ticketId: string = res.locals.validated.params.ticketId;

        const ticket = await getTicketByIdService(
            tenant.organizationId,
            userId,
            tenant.role,
            ticketId

        )

        res.setHeader("Cache-Control", "no-store");

        res.status(200).json(
            successResponse(
                "Ticket fetched successfully",
                ticket
            )
        );
    } catch (error) {
        next(error);
    }

}





export async function assignTicketController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {
        const tenant = req.tenant;
        if (!tenant) {
            throw new AppError(
                403,
                "Tenant access required"
            );
        }

        const ticketId: string = res.locals.validated.params.ticketId;
        const input: AssignTicketInput = res.locals.validated.body;

        const ticket = await assignTicketService(
            tenant.organizationId,
            ticketId,
            tenant.role,
            input
        );

        res.status(200).json(
            successResponse(
                "Ticket assigned successfully",
                ticket
            )
        );
    } catch (error) {
        next(error);
    }
}



export async function updateTicketStatusController(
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


        const ticketId: string = res.locals.validated.params.ticketId;
        const input: UpdateTicketStatusInput = res.locals.validated.body;

        const ticket = await updateTicketStatusService(
            tenant.organizationId,
            userId,
            tenant.role,
            ticketId,
            input
        );


        res.status(200).json(
            successResponse(
                "Ticket status updated successfully",
                ticket
            )
        );

    } catch (error) {
        next(error);
    }
}





export async function updateTicketPriorityController(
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


        const ticketId: string = res.locals.validated.params.ticketId;
        const input: UpdateTicketPriorityInput = res.locals.validated.body;

        const ticket = await updateTicketPriorityService(
            tenant.organizationId,
            userId,
            tenant.role,
            ticketId,
            input
        );

        res.status(200).json(
            successResponse(
                "Ticket priority updated successfully",
                ticket
            )
        );
    } catch (error) {
        next(error);
    }

}



export async function suggestTicketReplyController(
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


        const { ticketId } = res.locals.validated.params;

        const result = await suggestTicketReplyService(
            tenant.organizationId,
            userId,
            tenant.role,
            ticketId

        );
        res.setHeader("Cache-Control", "no-store");

        res.status(200).json(
            successResponse(
                "AI reply generated successfully",
                result
            )
        );

    } catch (error) {
        next(error);
    }
}