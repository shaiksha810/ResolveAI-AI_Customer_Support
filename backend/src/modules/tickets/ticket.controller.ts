import type { Request, Response, NextFunction } from "express";
import { getTickets } from "./ticket.service.js";
import { successResponse } from "../../utils/apiResponse.js";


export async function getTicketsController(req: Request, res: Response, next: NextFunction) {

    try {

        const result = await getTickets();

        res.status(200).json(
            successResponse(
                "Tickets fetched successfully",
                result
            )
        );

    } catch (error) {

        next(error);

    }

}