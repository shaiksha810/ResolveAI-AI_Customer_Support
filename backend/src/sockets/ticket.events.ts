import { getSocketServer }
    from "../config/socket.config.js";

import { logger }
    from "../config/logger.config.js";

import { AppError } from "../utils/AppError.js";

import {
    ticketRoom,
    userRoom,
    verifyMembership
} from "./room.handlers.js";

import { getTicketScope }
    from "../modules/tickets/ticket.access.js";

import { findTicketForStatusUpdate }
    from "../modules/tickets/ticket.repository.js";

import type {
    TicketUpdatedEvent,
    TicketUpdateEventName,
    MessageCreatedEvent
} from "../types/socket.types.js";


type TicketEvent =
    | {
        name: TicketUpdateEventName;
        data: TicketUpdatedEvent;
    }
    | {
        name: "message:created";
        data: MessageCreatedEvent;
    };


export async function emitTicketEvent(
    event: TicketEvent,
    assignedUserId?: string
): Promise<void> {

    try {

        const io = getSocketServer();

        if (!io) return;


        const organizationId =
            event.data.organizationId.toLowerCase();

        const ticketId =
            event.data.ticketId.toLowerCase();


        const room = ticketRoom(
            organizationId,
            ticketId
        );


        const rooms = [room];


        if (assignedUserId) {

            rooms.push(
                userRoom(assignedUserId.toLowerCase())
            );

        }


        const sockets =
            await io.in(rooms).fetchSockets();


        for (const socket of sockets) {

            try {

                if (Date.now() >= socket.data.expiresAt) {

                    await socket.leave(room);

                    continue;

                }


                const userId = socket.data.userId;


                const membership = await verifyMembership(
                    userId,
                    organizationId
                );


                const scope = getTicketScope(
                    organizationId,
                    userId,
                    membership.role
                );


                const ticket =
                    await findTicketForStatusUpdate(
                        scope,
                        ticketId
                    );


                if (!ticket) {

                    await socket.leave(room);

                    continue;

                }


                if (Date.now() >= socket.data.expiresAt) {
                    continue;
                }


                if (event.name === "message:created") {

                    socket.emit(event.name, event.data);

                } else {

                    socket.emit(event.name, event.data);

                }

            } catch (error) {

                if (error instanceof AppError) {

                    await socket.leave(room);

                } else {

                    logger.warn(
                        "Recipient verification failed"
                    );

                }

            }

        }

    } catch {

        logger.warn("Ticket event emission failed");

    }

}