import type { Pagination } from "./organization.types";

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

export type TicketStatus =
    (typeof TICKET_STATUSES)[number];

export type TicketPriority =
    (typeof TICKET_PRIORITIES)[number];

export type TicketCategory =
    | "PAYMENT"
    | "ACCOUNT"
    | "TECHNICAL"
    | "GENERAL";

export type TicketUser = {
    id: string;
    name: string;
    avatar?: string | null;
};

export type Ticket = {
    id: string;
    subject: string;
    description: string;
    status: TicketStatus;
    priority: TicketPriority;
    category: TicketCategory | null;
    customer: TicketUser | null;
    assignedAgent: TicketUser | null;
    createdAt: string;
    updatedAt: string;
};

export type CreateTicketInput = {
    subject: string;
    description: string;
    priority: TicketPriority;
};

export type TicketFilters = {
    page: number;
    limit: number;
    search?: string;
    status?: TicketStatus;
    priority?: TicketPriority;
};

export type PaginatedTickets = {
    items: Ticket[];
    pagination: Pagination;
};