import { z } from "zod";

import type { AppSocket } from "../types/socket.types.js";

import { AppError } from "../utils/AppError.js";

import { findUserById }
    from "../modules/users/user.repository.js";

import { findActiveMembership }
    from "../modules/memberships/membership.repository.js";

import { findActiveOrganization }
    from "../modules/organizations/organization.repository.js";

import { getTicketScope }
    from "../modules/tickets/ticket.access.js";

import { findTicketForStatusUpdate }
    from "../modules/tickets/ticket.repository.js";

    import type { MembershipRole }
    from "../modules/memberships/membership.types.js";




    const objectIdSchema = z.string()
    .regex(/^[a-fA-F0-9]{24}$/)
    .transform(value => value.toLowerCase());


const roomRequestSchema = z.discriminatedUnion(
    "type",
    [
        z.object({
            type: z.literal("organization"),
            organizationId: objectIdSchema
        }).strict(),

        z.object({
            type: z.literal("ticket"),
            organizationId: objectIdSchema,
            ticketId: objectIdSchema
        }).strict()
    ]
);





export function userRoom(userId: string): string {

    return `user:${userId}`;

}


export function organizationRoom(
    organizationId: string
): string {

    return `organization:${organizationId}`;

}


export function ticketRoom(
    organizationId: string,
    ticketId: string
): string {

    return `ticket:${organizationId}:${ticketId}`;

}






export async function verifyMembership(
    userId: string,
    organizationId: string
): Promise<{ role: MembershipRole }> {
    const user = await findUserById(userId);

    if (!user || !user.isActive) {
        throw new AppError(403, "User access denied");
    }


    const organization =
        await findActiveOrganization(organizationId);

    const membership =
        await findActiveMembership(
            userId,
            organizationId
        );


    if (!organization || !membership) {
        throw new AppError(
            403,
            "Organization access denied"
        );
    }


    return { role: membership.role };

}






export function registerRoomHandlers(
    socket: AppSocket
): void {

    socket.on("room:join", async (payload) => {

        try {

            const data = roomRequestSchema.parse(payload);

            const userId = socket.data.userId;


            const membership = await verifyMembership(
                userId,
                data.organizationId
            );


            let room: string;


            if (data.type === "organization") {

                room = organizationRoom(
                    data.organizationId
                );

            } else {

                const scope = getTicketScope(
                    data.organizationId,
                    userId,
                    membership.role
                );


                const ticket =
                    await findTicketForStatusUpdate(
                        scope,
                        data.ticketId
                    );


                if (!ticket) {
                    throw new AppError(
                        404,
                        "Ticket not found"
                    );
                }


                room = ticketRoom(
                    data.organizationId,
                    data.ticketId
                );

            }


            if (!socket.connected) return;

            if (Date.now() >= socket.data.expiresAt) {
                socket.disconnect(true);
                return;
            }


            await socket.join(room);


            socket.emit("room:result", {
                success: true,
                action: "join",
                room
            });

        } catch (error) {

            socket.emit("room:result", {
                success: false,
                action: "join",
                message: error instanceof AppError
                    ? error.message
                    : "Unable to join room"
            });

        }

    });


    socket.on("room:leave", async (payload) => {

        try {

            const data = roomRequestSchema.parse(payload);


            const room = data.type === "organization"

                ? organizationRoom(data.organizationId)

                : ticketRoom(
                    data.organizationId,
                    data.ticketId
                );


            await socket.leave(room);


            socket.emit("room:result", {
                success: true,
                action: "leave",
                room
            });

        } catch {

            socket.emit("room:result", {
                success: false,
                action: "leave",
                message: "Unable to leave room"
            });

        }

    });

}