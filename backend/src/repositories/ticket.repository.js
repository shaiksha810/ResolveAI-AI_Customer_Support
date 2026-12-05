import Ticket from "../models/ticket.model.js";


export async function getOrganizationTickets(organizationId) {

    const tickets = await Ticket.find({
        organizationId: organizationId
    });

    return tickets;
}


export async function getAssignedTickets(organizationId, agentId) {

    const tickets = await Ticket.find({
        organizationId: organizationId,
        assignedTo: agentId
    });

    return tickets;
}


export async function getCustomerTickets(organizationId, customerId) {

    const tickets = await Ticket.find({
        organizationId: organizationId,
        customerId: customerId
    });

    return tickets;
}



export async function findTicketById(
    ticketId,
    organizationId
) {

    return await Ticket.findOne({
        _id: ticketId,
        organizationId: organizationId
    });
}