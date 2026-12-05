import { findTicketById } from "./ticket.repository.js";


export async function getTicketService(ticketId, context) {

    const allowedRoles = ["OWNER", "ADMIN"];

    if (!allowedRoles.includes(context.role)) {

        return {
            success: false,
            statusCode: 403,
            message: "Insufficient permissions"
        };
    }

    const ticket = await findTicketById(
        ticketId,
        context.organizationId
    );

    if (!ticket) {

        return {
            success: false,
            statusCode: 404,
            message: "Ticket not found"
        };
    }

    return {
        success: true,
        data: ticket
    };
}
