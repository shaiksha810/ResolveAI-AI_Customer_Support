import { api } from "../../lib/axios";

import type { ApiResponse } from "../../lib/axios";

import type {
    ConversationType,
    PaginatedMessages,
    Message
} from "../../types/message.types";


export async function getMessages(
    organizationId: string,
    ticketId: string,
    type: ConversationType,
    page: number
): Promise<PaginatedMessages> {

    const response = await api.get<
        ApiResponse<PaginatedMessages>
    >(
        `/organizations/${organizationId}/tickets/${ticketId}/${type}`,
        {
            params: {
                page,
                limit: 20
            }
        }
    );

    return response.data.data;
}


export async function sendMessage(
    organizationId: string,
    ticketId: string,
    type: ConversationType,
    content: string
): Promise<Message> {

    const response = await api.post<ApiResponse<Message>>(
        `/organizations/${organizationId}/tickets/${ticketId}/${type}`,
        { content }
    );

    return response.data.data;
}