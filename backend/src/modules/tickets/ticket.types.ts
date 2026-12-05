export type TicketStatus = | "OPEN"| "IN_PROGRESS"| "PENDING"| "RESOLVED"| "CLOSED"


export interface Ticket {

    id: string;
    subject: string;
    status: TicketStatus;

}