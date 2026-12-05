import mongoose from "mongoose";
import { getTicketService } from "./ticket.service.js";


export async function getTicket(req, res, next) {

    try {

        const { ticketId } = req.params;

        if (!mongoose.isObjectIdOrHexString(ticketId)) {

            return res.status(400).json({
                message: "Invalid ticket ID"
            });
        }

        const result = await getTicketService(
            ticketId,
            req.tenant
        );

        if (!result.success) {

            return res.status(result.statusCode).json({
                message: result.message
            });
        }

        return res.status(200).json({
            data: result.data
        });

    } catch (error) {

        next(error);
    }
}