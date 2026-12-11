import type { CreateTicketInput } from "./ticket.types";

export type ChatMessage = {
    role: "user" | "assistant";
    content: string;
};

export type TicketDraft = CreateTicketInput;

export type ChatbotResponse =
    | {
        reply: string;
        confirmationRequired: true;
        ticketDraft: TicketDraft;
    }
    | {
        reply: string;
        confirmationRequired: false;
        ticketDraft: null;
    };