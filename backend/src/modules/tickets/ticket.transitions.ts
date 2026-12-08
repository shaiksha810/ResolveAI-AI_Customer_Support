import type { TicketStatus } from "./ticket.types.js";


const ALLOWED_TRANSITIONS: Record<
    TicketStatus,
    readonly TicketStatus[]
> = {

    OPEN: ["IN_PROGRESS"],

    IN_PROGRESS: ["PENDING", "RESOLVED"],

    PENDING: ["IN_PROGRESS"],

    RESOLVED: ["CLOSED", "IN_PROGRESS"],

    CLOSED: []

};


export function canTransition(
    currentStatus: TicketStatus,
    nextStatus: TicketStatus
): boolean {

    return ALLOWED_TRANSITIONS[currentStatus]
        .includes(nextStatus);

}