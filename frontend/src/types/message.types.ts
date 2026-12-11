import type { Pagination } from "./organization.types";
import type { TicketUser } from "./ticket.types";

export type Message = {
    id: string;
    ticketId: string;
    content: string;
    sender: TicketUser | null;
    createdAt: string;
};

export type ConversationType = "messages" | "notes";

export type PaginatedMessages = {
    items: Message[];
    pagination: Pagination;
};