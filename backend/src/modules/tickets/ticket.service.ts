import {
    createTicket,
    findTickets,
    findTicketById,
    findTicketForAssignment,
    assignTicket,
    findTicketForStatusUpdate,
    updateTicketStatus,
    updateTicketPriority
} from "./ticket.repository.js";

import type {
    CreateTicketInput,
    ListTicketsQuery,
    AssignTicketInput,
    UpdateTicketStatusInput,
    UpdateTicketPriorityInput
} from "./ticket.validator.js";

import { canTransition } from "./ticket.transitions.js";
import { findActiveMembership } from "../memberships/membership.repository.js";
import { findUserById } from "../users/user.repository.js";
import { AppError } from "../../utils/AppError.js";
import type { MembershipRole } from "../memberships/membership.types.js";
import { enqueueTicketClassification } from "../../queues/ticket.queue.js";
import { getTicketScope } from "./ticket.access.js";
import { emitTicketEvent } from "../../sockets/ticket.events.js";
import { notifyTicketUsers } from "../notifications/notification.service.js";
import { findRecentMessages } from "../messages/message.repository.js";
import { retrieveKnowledge } from "../knowledge/knowledge.retrieval.js";
import { generateReply } from "../ai/reply-generator.js";


export { getTicketScope } from "./ticket.access.js";


export async function createTicketService(
    organizationId: string,
    userId: string,
    input: CreateTicketInput
) {

    const ticket = await createTicket({
        organizationId,
        customerId: userId,
        subject: input.subject,
        description: input.description,
        priority: input.priority
    });


    // Add background classification job
    await enqueueTicketClassification({
        organizationId,
        ticketId: ticket._id.toString()
    })
    return {
        id: ticket._id.toString(),
        organizationId: ticket.organizationId.toString(),
        customerId: ticket.customerId.toString(),
        subject: ticket.subject,
        description: ticket.description,
        status: ticket.status,
        priority: ticket.priority,
        category: ticket.category ?? null,
        assignedTo: ticket.assignedTo?.toString() ?? null,
        createdAt: ticket.createdAt
    };
}




export async function getTicketsService(
    organizationId: string,
    userId: string,
    role: MembershipRole,
    query: ListTicketsQuery
) {

    const scope = getTicketScope(
        organizationId,
        userId,
        role
    );


    const { tickets, totalItems } =
        await findTickets(scope, query);


    const items = tickets.map((ticket) => ({

        id: ticket._id.toString(),
        subject: ticket.subject,
        description: ticket.description,
        status: ticket.status,
        priority: ticket.priority,

        customer: ticket.customerId ? {
            id: ticket.customerId._id.toString(),
            name: ticket.customerId.name,
            avatar: ticket.customerId.avatar ?? null
        } : null,

        assignedAgent: ticket.assignedTo ? {
            id: ticket.assignedTo._id.toString(),
            name: ticket.assignedTo.name,
            avatar: ticket.assignedTo.avatar ?? null
        } : null,

        createdAt: ticket.createdAt,
        updatedAt: ticket.updatedAt

    }));

    return {
        items,
        totalItems
    };

}





export async function getTicketByIdService(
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


    const ticket = await findTicketById(
        scope,
        ticketId
    );


    if (!ticket) {
        throw new AppError(404, "Ticket not found");
    }


    return {

        id: ticket._id.toString(),

        organizationId: ticket.organizationId.toString(),

        subject: ticket.subject,

        description: ticket.description,

        status: ticket.status,

        priority: ticket.priority,

        customer: ticket.customerId ? {
            id: ticket.customerId._id.toString(),
            name: ticket.customerId.name,
            avatar: ticket.customerId.avatar ?? null
        } : null,

        assignedAgent: ticket.assignedTo ? {
            id: ticket.assignedTo._id.toString(),
            name: ticket.assignedTo.name,
            avatar: ticket.assignedTo.avatar ?? null
        } : null,

        createdAt: ticket.createdAt,

        updatedAt: ticket.updatedAt

    };
}


export async function assignTicketService(
    organizationId: string,
    ticketId: string,
    actorRole: MembershipRole,
    input: AssignTicketInput
) {

    // 1. Verify permissions
    if (
        actorRole !== "OWNER" &&
        actorRole !== "ADMIN"
    ) {
        throw new AppError(
            403,
            "Insufficient permissions"
        );
    }


    // 2. Find ticket
    const ticket = await findTicketForAssignment(
        organizationId,
        ticketId
    );

    if (!ticket) {
        throw new AppError(404, "Ticket not found");
    }


    // 3. Check ticket status
    if (
        ticket.status === "RESOLVED" ||
        ticket.status === "CLOSED"
    ) {
        throw new AppError(
            409,
            "Cannot assign resolved or closed ticket"
        );
    }


    // 4. Verify agent membership
    const membership = await findActiveMembership(
        input.agentId,
        organizationId
    );

    if (!membership || membership.role !== "SUPPORT_AGENT") {
        throw new AppError(
            400,
            "Invalid support agent"
        );
    }


    // 5. Verify agent account
    const agent = await findUserById(input.agentId);
    if (!agent || !agent.isActive) {
        throw new AppError(
            400,
            "Support agent account is inactive or unavailable"
        );
    }


    // 6. Check existing assignment
    const currentAssignedTo = ticket.assignedTo?.toString() ?? null;

    if (currentAssignedTo === agent._id.toString()) {
        throw new AppError(
            409,
            "Ticket already assigned to this agent"
        );
    }


    // 7. Update assignment
    const updatedTicket = await assignTicket(
        organizationId,
        ticketId,
        agent._id.toString(),
        currentAssignedTo,
        ticket.status
    );


    if (!updatedTicket) {
        throw new AppError(
            409,
            "Ticket changed. Please retry"
        );
    }

    await emitTicketEvent(
        {
            name: "ticket:assigned",
            data: {
                organizationId,
                ticketId
            }
        },
        input.agentId
    );


    await notifyTicketUsers(
    organizationId,
    ticketId,
    {
        type: "TICKET_ASSIGNED",
        agentId: input.agentId
    }
);


    // 8. Return response
    return {
        id: updatedTicket._id.toString(),
        subject: updatedTicket.subject,
        status: updatedTicket.status,
        assignedTo: updatedTicket.assignedTo?.toString() ?? null,
        updatedAt: updatedTicket.updatedAt
    };
}









export async function updateTicketStatusService(
    organizationId: string,
    userId: string,
    role: MembershipRole,
    ticketId: string,
    input: UpdateTicketStatusInput
) {

    // 1. Check role permission
    if (
        role !== "OWNER" &&
        role !== "ADMIN" &&
        role !== "SUPPORT_AGENT"
    ) {
        throw new AppError(
            403,
            "Insufficient permissions"
        );
    }


    // 2. Generate access scope
    const scope = getTicketScope(
        organizationId,
        userId,
        role
    );


    // 3. Find accessible ticket
    const ticket = await findTicketForStatusUpdate(
        scope,
        ticketId
    );

    if (!ticket) {
        throw new AppError(404, "Ticket not found");
    }


    // 4. Validate status transition
    if (!canTransition(ticket.status, input.status)) {
        throw new AppError(
            409,
            `Cannot change status from ${ticket.status} to ${input.status}`
        );

    }


    // 5. Atomic update
    const updatedTicket = await updateTicketStatus(
        scope,
        ticketId,
        ticket.status,
        input.status
    );


    if (!updatedTicket) {
        throw new AppError(
            409,
            "Ticket changed or access changed. Please retry"
        );
    }

    await emitTicketEvent({
        name: "ticket:status-updated",
        data: {
            organizationId,
            ticketId
        }
    });

    // 6. Return response
    return {
        id: updatedTicket._id.toString(),
        subject: updatedTicket.subject,
        previousStatus: ticket.status,
        status: updatedTicket.status,
        updatedAt: updatedTicket.updatedAt
    };

}





export async function updateTicketPriorityService(
    organizationId: string,
    userId: string,
    role: MembershipRole,
    ticketId: string,
    input: UpdateTicketPriorityInput
) {

    // 1. Check permissions

    if (
        role !== "OWNER" &&
        role !== "ADMIN" &&
        role !== "SUPPORT_AGENT"
    ) {
        throw new AppError(
            403,
            "Insufficient permissions"
        );
    }


    // 2. Generate access scope
    const scope = getTicketScope(
        organizationId,
        userId,
        role
    );


    // 3. Find accessible ticket
    const ticket = await findTicketForStatusUpdate(
        scope,
        ticketId
    );

    if (!ticket) {
        throw new AppError(404, "Ticket not found");
    }


    // 4. Validate ticket status
    if (
        ticket.status === "RESOLVED" ||
        ticket.status === "CLOSED"
    ) {
        throw new AppError(
            409,
            "Cannot update priority of resolved or closed ticket"
        );
    }


    // 5. Prevent same priority update
    if (ticket.priority === input.priority) {
        throw new AppError(
            409,
            "Ticket already has this priority"
        );
    }


    // 6. Atomic update
    const updatedTicket = await updateTicketPriority(
        scope,
        ticketId,
        ticket.priority,
        input.priority,
        ticket.status
    );


    if (!updatedTicket) {
        throw new AppError(
            409,
            "Ticket changed. Please retry"
        );
    }

    await emitTicketEvent({
        name: "ticket:priority-updated",
        data: {
            organizationId,
            ticketId
        }
    });

    // 7. Return response
    return {
        id: updatedTicket._id.toString(),
        subject: updatedTicket.subject,
        previousPriority: ticket.priority,
        priority: updatedTicket.priority,
        status: updatedTicket.status,
        updatedAt: updatedTicket.updatedAt
    };

}









export async function suggestTicketReplyService(
    organizationId: string,
    userId: string,
    role: MembershipRole,
    ticketId: string
) {

    if (
        role !== "OWNER" &&
        role !== "ADMIN" &&
        role !== "SUPPORT_AGENT"
    ) {
        throw new AppError(403, "Insufficient permissions");
    }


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


    if (
        ticket.status === "RESOLVED" ||
        ticket.status === "CLOSED"
    ) {
        throw new AppError(
            409,
            "Ticket is not open for replies"
        );
    }


    const messages = await findRecentMessages(
        organizationId,
        ticketId
    );


    const customerId = ticket.customerId.toString();


    const conversation = messages.map(message => ({

        role: message.senderId.toString() === customerId
            ? "customer" as const
            : "support" as const,

        content: message.content.slice(0, 1000)

    }));


    const latestCustomerMessage = messages
        .filter(message =>
            message.senderId.toString() === customerId
        )
        .at(-1);


    const query = [
        ticket.subject,
        latestCustomerMessage?.content ?? ticket.description
    ].join("\n").slice(0, 1000);


    const knowledge = await retrieveKnowledge(
        organizationId,
        query
    );


    const reply = await generateReply({
        subject: ticket.subject,
        description: ticket.description,
        conversation,
        knowledge
    });

    return {
        ticketId: ticket._id.toString(),
        suggestedReply: reply
    };
}