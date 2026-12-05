import { findAllTickets } from "./ticket.repository.js";


export async function getTickets() {

    const tickets = await findAllTickets();

    const openTickets = tickets.filter(ticket => ticket.status === "OPEN").length;

    return {
        tickets,
        totalTickets: tickets.length,
        openTickets
    };

}