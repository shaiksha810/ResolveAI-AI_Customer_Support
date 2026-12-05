import type { Ticket } from "./ticket.types.js";


const tickets: Ticket[] = [
    {
        id: "1",
        subject: "Refund not received",
        status: "OPEN"
    },
    {
        id: "2",
        subject: "Unable to login",
        status: "IN_PROGRESS"
    },
    {
        id: "3",
        subject: "Payment issue",
        status: "RESOLVED"
    }
];


export async function findAllTickets(): Promise<Ticket[]> {

    return tickets;

}