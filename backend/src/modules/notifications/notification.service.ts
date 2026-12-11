import { AppError } from "../../utils/AppError.js";
import { logger } from "../../config/logger.config.js";

import { getSocketServer }
    from "../../config/socket.config.js";

import {
    userRoom,
    verifyMembership
} from "../../sockets/room.handlers.js";

import { getTicketScope }
    from "../tickets/ticket.access.js";

import {
    findAccessibleTicketIds,
    findTicketForAssignment,
    findTicketForStatusUpdate
} from "../tickets/ticket.repository.js";

import {
    createNotification,
    findNotifications,
    markNotificationRead
} from "./notification.repository.js";

import type {
    NotificationScope
} from "./notification.repository.js";

import type {
    MembershipRole
} from "../memberships/membership.types.js";





type NotificationEvent =
    | {
        type: "TICKET_ASSIGNED";
        agentId: string;
    }
    | {
        type: "NEW_MESSAGE";
        senderId: string;
    };


export async function notifyTicketUsers(
    organizationId: string,
    ticketId: string,
    event: NotificationEvent
): Promise<void> {

    try {

        const ticket = await findTicketForAssignment(
            organizationId,
            ticketId
        );

        if (!ticket) return;


        const agentId =
            ticket.assignedTo?.toString();


        if (
            event.type === "TICKET_ASSIGNED" &&
            agentId !== event.agentId
        ) {
            return;
        }


        const recipients =
            event.type === "TICKET_ASSIGNED"

                ? [event.agentId]

                : [
                    ticket.customerId.toString(),
                    agentId
                ].filter(id => id !== event.senderId);


        for (const userId of new Set(recipients)) {

            if (!userId) continue;

            try {

                const membership = await verifyMembership(
                    userId,
                    organizationId
                );

                const scope = getTicketScope(
                    organizationId,
                    userId,
                    membership.role
                );

                const accessibleTicket =
                    await findTicketForStatusUpdate(
                        scope,
                        ticketId
                    );

                if (!accessibleTicket) continue;


                await createNotification({
                    organizationId,
                    recipientId: userId,
                    ticketId,
                    type: event.type
                });


                const io = getSocketServer();

                if (!io) continue;


                const sockets = await io
                    .in(userRoom(userId))
                    .fetchSockets();


                for (const socket of sockets) {

                    if (
                        Date.now() < socket.data.expiresAt
                    ) {
                        socket.emit("notification:created");
                    }

                }

            } catch {

                logger.warn(
                    "Recipient notification failed"
                );

            }

        }

    } catch {

        logger.warn("Notification creation failed");

    }

}







async function getNotificationScope(
    organizationId: string,
    userId: string,
    role: MembershipRole
): Promise<NotificationScope> {

    const ticketScope = getTicketScope(
        organizationId,
        userId,
        role
    );

    const ticketIds =
        await findAccessibleTicketIds(ticketScope) as NotificationScope["ticketId"]["$in"];

    return {
        organizationId,
        recipientId: userId,
        ticketId: {
            $in: ticketIds
        }
    };

}






export async function getNotificationsService(
    organizationId: string,
    userId: string,
    role: MembershipRole,
    page: number,
    limit: number
) {

    const scope = await getNotificationScope(
        organizationId,
        userId,
        role
    );

    const result = await findNotifications(
        scope,
        page,
        limit
    );

    const items = result.notifications.map(note => ({

        id: note._id.toString(),

        ticketId: note.ticketId.toString(),

        type: note.type,

        isRead: note.isRead,

        createdAt: note.createdAt

    }));

    return {
        items,
        totalItems: result.totalItems,
        unreadCount: result.unreadCount
    };

}






export async function markNotificationReadService(
    organizationId: string,
    userId: string,
    role: MembershipRole,
    notificationId: string
): Promise<void> {

    const scope = await getNotificationScope(
        organizationId,
        userId,
        role
    );

    const updated = await markNotificationRead(
        scope,
        notificationId
    );

    if (!updated) {
        throw new AppError(
            404,
            "Notification not found"
        );
    }

}