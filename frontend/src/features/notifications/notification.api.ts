import { api } from "../../lib/axios";

import type { ApiResponse } from "../../lib/axios";
import type { Pagination } from "../../types/organization.types";


export type Notification = {
    id: string;
    ticketId: string;
    type: "TICKET_ASSIGNED" | "NEW_MESSAGE";
    isRead: boolean;
    createdAt: string;
};


export type PaginatedNotifications = {
    items: Notification[];
    pagination: Pagination;
    unreadCount: number;
};


export async function getNotifications(
    organizationId: string,
    page: number
): Promise<PaginatedNotifications> {

    const response = await api.get<
        ApiResponse<PaginatedNotifications>
    >(`/organizations/${organizationId}/notifications`, {
        params: {
            page,
            limit: 10
        }
    });

    return response.data.data;
}


export async function markNotificationAsRead(
    organizationId: string,
    notificationId: string
) {

    const response = await api.patch(
        `/organizations/${organizationId}/notifications/${notificationId}/read`
    );

    return response.data;
}