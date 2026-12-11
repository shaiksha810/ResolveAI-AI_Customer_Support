import Ticket from "./ticket.model.js";
import type { CreateTicketInput, ListTicketsQuery } from "./ticket.validator.js";
import type { Types } from "mongoose";
import type { TicketStatus, TicketPriority } from "./ticket.types.js";
import type { TicketCategory } from "./ticket.types.js";



type CreateTicketData = CreateTicketInput & {
    organizationId: string;
    customerId: string;
};


export function createTicket( input: CreateTicketData ) {
    return Ticket.create({
        organizationId: input.organizationId,
        customerId: input.customerId,
        subject: input.subject,
        description: input.description,
        priority: input.priority,
        status: "OPEN",
        assignedTo: null
    });
}

export async function findTickets(
    scope: TicketScope,
    query: ListTicketsQuery
) {

    const {
        page,
        limit,
        status,
        priority,
        search
    } = query;


    const pattern = search
        ? new RegExp(
            search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
            "i"
        )
        : undefined;


    const filter = {
        ...scope,
        ...(status ? { status } : {}),
        ...(priority ? { priority } : {}),
        ...(pattern ? {
            $or: [
                { subject: pattern },
                { description: pattern }
            ]
        } : {})
    };


    const skip = (page - 1) * limit;
    const [tickets, totalItems] = await Promise.all([
        Ticket.find(filter)
            .sort({ createdAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit)
            .populate<{
                customerId: PopulatedUser | null;
                assignedTo: PopulatedUser | null;
            }>([
                {
                    path: "customerId",
                    select: "name avatar"
                },
                {
                    path: "assignedTo",
                    select: "name avatar"
                }
            ])
            .lean(),
        Ticket.countDocuments(filter)
    ]);

    return {
        tickets,
        totalItems
    };
}


export type TicketScope = {
    organizationId: string;
    customerId?: string;
    assignedTo?: string;
};


type PopulatedUser = {
    _id: Types.ObjectId;
    name: string;
    avatar?: string | null;
};



export function findTicketById(
    scope: TicketScope,
    ticketId: string
) {
    return Ticket.findOne({
        ...scope,
        _id: ticketId

    })
    .populate<{
        customerId: PopulatedUser | null;
        assignedTo: PopulatedUser | null;
    }>([
        {
            path: "customerId",
            select: "name avatar"
        },
        {
            path: "assignedTo",
            select: "name avatar"
        }
    ])
    .lean();
}



export function findTicketForAssignment(
    organizationId: string,
    ticketId: string
) {
    return Ticket.findOne({
        _id: ticketId,
        organizationId
    });
}


export function assignTicket(
    organizationId: string,
    ticketId: string,
    agentId: string,
    currentAssignedTo: string | null,
    currentStatus: TicketStatus
) {

    return Ticket.findOneAndUpdate(

        {
            _id: ticketId,
            organizationId,
            assignedTo: currentAssignedTo,
            status: currentStatus
        },

        {
            $set: {
                assignedTo: agentId
            }
        },

        {
            returnDocument: "after",
            runValidators: true
        }
    );
}





export function findTicketForStatusUpdate(
    scope: TicketScope,
    ticketId: string
) {
    return Ticket.findOne({
        ...scope,
        _id: ticketId
    });
}


export function updateTicketStatus(
    scope: TicketScope,
    ticketId: string,
    currentStatus: TicketStatus,
    newStatus: TicketStatus
) {

    return Ticket.findOneAndUpdate(

        {
            ...scope,
            _id: ticketId,
            status: currentStatus
        },

        {
            $set: {
                status: newStatus
            }
        },

        {
            returnDocument: "after",
            runValidators: true
        }

    );
}




export function updateTicketPriority(
    scope: TicketScope,
    ticketId: string,
    currentPriority: TicketPriority,
    newPriority: TicketPriority,
    currentStatus: TicketStatus
) {

    return Ticket.findOneAndUpdate(

        {
            ...scope,
            _id: ticketId,
            priority: currentPriority,
            status: currentStatus
        },

        {
            $set: {
                priority: newPriority
            }
        },

        {
            returnDocument: "after",
            runValidators: true
        }

    );

}



export function updateTicketCategory(
    organizationId: string,
    ticketId: string,
    category: TicketCategory
) {

    return Ticket.updateOne(

        {
            _id: ticketId,
            organizationId,
            category: null
        },

        {
            $set: {
                category
            }
        },

        {
            runValidators: true
        }

    );

}

export function findAccessibleTicketIds(
    scope: TicketScope
) {

    return Ticket.distinct("_id", scope);

}