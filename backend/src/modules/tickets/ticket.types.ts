export const TICKET_STATUSES = [
    "OPEN",
    "IN_PROGRESS",
    "PENDING",
    "RESOLVED",
    "CLOSED"
] as const;


export const TICKET_PRIORITIES = [
    "LOW",
    "MEDIUM",
    "HIGH",
    "URGENT"
] as const;


export type TicketStatus = (typeof TICKET_STATUSES)[number];
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];




// Retain this for our existing sample API
export interface Ticket {
    id: string;
    subject: string;
    status: TicketStatus;
}


export const TICKET_CATEGORIES = [
    "PAYMENT",
    "ACCOUNT",
    "TECHNICAL",
    "GENERAL"
] as const;


export type TicketCategory = (typeof TICKET_CATEGORIES)[number];