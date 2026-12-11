import { AppError } from "../../utils/AppError.js";
import { createMessage, findMessages } from "./message.repository.js";
import { getTicketScope } from "../tickets/ticket.service.js";
import { findTicketForStatusUpdate } from "../tickets/ticket.repository.js";
import type { MembershipRole } from "../memberships/membership.types.js";
import type { SendMessageInput, ListMessagesQuery } from "./message.validator.js";
import { emitMessageCreated } from "../../sockets/message.events.js";
import { notifyTicketUsers } from "../notifications/notification.service.js";


function checkInternalNotePermission(
    role: MembershipRole
): void {

    if (
        role !== "OWNER" &&
        role !== "ADMIN" &&
        role !== "SUPPORT_AGENT"
    ) {
        throw new AppError(
            403,
            "Internal notes access denied"
        );
    }
    
}

async function verifyTicketAccess(
    organizationId: string,
    userId: string,
    role: MembershipRole,
    ticketId: string
) {

    const scope = getTicketScope(
        organizationId,
        userId,
        role
    );

    const ticket = await findTicketForStatusUpdate(
        scope,
        ticketId
    );

    if (!ticket) {
        throw new AppError(404, "Ticket not found");
    }

    return ticket;

}



export async function sendMessageService(
    organizationId: string,
    userId: string,
    role: MembershipRole,
    ticketId: string,
    input: SendMessageInput,
    isInternalNote: boolean = false
) {
    if (isInternalNote) {
        checkInternalNotePermission(role);
    }

    const ticket = await verifyTicketAccess(
        organizationId,
        userId,
        role,
        ticketId
    );


    if (
        ticket.status === "RESOLVED" ||
        ticket.status === "CLOSED"
    ) {
        throw new AppError(
            409,
            "Cannot send messages to resolved or closed ticket"
        );
    }




const message = await createMessage({
    organizationId,
    ticketId,
    senderId: userId,
    content: input.content
}, isInternalNote);


if (!isInternalNote) {

    await emitMessageCreated({
        organizationId,
        ticketId,
        messageId: message._id.toString()
    });


    await notifyTicketUsers(
        organizationId,
        ticketId,
        {
            type: "NEW_MESSAGE",
            senderId: userId
        }
    );

}


    return {
        id: message._id.toString(),
        ticketId: message.ticketId.toString(),
        content: message.content,
        sender: message.senderId ? {
            id: message.senderId._id.toString(),
            name: message.senderId.name,
            avatar: message.senderId.avatar ?? null
        } : null,
        createdAt: message.createdAt
    };
}



export async function getMessagesService(
    organizationId: string,
    userId: string,
    role: MembershipRole,
    ticketId: string,
    query: ListMessagesQuery,
    isInternalNote: boolean = false
) {
    if (isInternalNote) {
        checkInternalNotePermission(role);
    }

    await verifyTicketAccess(
        organizationId,
        userId,
        role,
        ticketId
    );

const { messages, totalItems } =
    await findMessages(
        organizationId,
        ticketId,
        query,
        isInternalNote
    );

    const items = messages.map((message) => ({

        id: message._id.toString(),

        ticketId: message.ticketId.toString(),

        content: message.content,

        sender: message.senderId ? {
            id: message.senderId._id.toString(),
            name: message.senderId.name,
            avatar: message.senderId.avatar ?? null
        } : null,

        createdAt: message.createdAt

    }));


    return {
        items,
        totalItems
    };

}