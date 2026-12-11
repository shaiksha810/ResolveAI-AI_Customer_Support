import { api } from "../../lib/axios";

import type { ApiResponse } from "../../lib/axios";
import type { ChatbotResponse } from "../../types/chatbot.types";

export async function sendChatbotMessage(
    organizationId: string,
    message: string
): Promise<ChatbotResponse> {

    const response = await api.post<
        ApiResponse<ChatbotResponse>
    >(
        `/organizations/${organizationId}/ai/chat`,
        { message },
        {
            timeout: 60000
        }
    );

    return response.data.data;

}