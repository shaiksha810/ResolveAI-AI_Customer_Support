import { api } from "../../lib/axios";
import type { ApiResponse } from "../../lib/axios";

import type {
    Ticket,
    TicketFilters,
    CreateTicketInput,
    PaginatedTickets,
    TicketStatus,
    TicketPriority
} from "../../types/ticket.types";


export async function getTickets(
    organizationId: string,
    filters: TicketFilters
): Promise<PaginatedTickets> {

    const response = await api.get<
        ApiResponse<PaginatedTickets>
    >(`/organizations/${organizationId}/tickets`, {
        params: filters
    });

    return response.data.data;
}


export async function getTicketById(
    organizationId: string,
    ticketId: string
): Promise<Ticket> {

    const response = await api.get<ApiResponse<Ticket>>(
        `/organizations/${organizationId}/tickets/${ticketId}`
    );

    return response.data.data;
}


export async function createTicket(
    organizationId: string,
    input: CreateTicketInput
) {

    const response = await api.post(
        `/organizations/${organizationId}/tickets`,
        input
    );

    return response.data;
}


export async function assignTicket(
    organizationId: string,
    ticketId: string,
    agentId: string
) {

    const response = await api.patch(
        `/organizations/${organizationId}/tickets/${ticketId}/assign`,
        { agentId }
    );

    return response.data;
}


export async function updateTicketStatus(
    organizationId: string,
    ticketId: string,
    status: TicketStatus
) {

    const response = await api.patch(
        `/organizations/${organizationId}/tickets/${ticketId}/status`,
        { status }
    );

    return response.data;
}


export async function updateTicketPriority(
    organizationId: string,
    ticketId: string,
    priority: TicketPriority
) {

    const response = await api.patch(
        `/organizations/${organizationId}/tickets/${ticketId}/priority`,
        { priority }
    );

    return response.data;
}


export async function generateAIReply(
    organizationId: string,
    ticketId: string
): Promise<string> {

    const response = await api.post<
        ApiResponse<{
            ticketId: string;
            suggestedReply: string;
        }>
    >(
        `/organizations/${organizationId}/tickets/${ticketId}/ai-reply`,
        undefined,
        {
            timeout: 60000
        }
    );

    return response.data.data.suggestedReply;
}