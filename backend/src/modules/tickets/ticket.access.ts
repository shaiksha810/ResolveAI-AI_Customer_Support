import { AppError } from "../../utils/AppError.js";

import type { MembershipRole }
    from "../memberships/membership.types.js";

import type { TicketScope }
    from "./ticket.repository.js";


export function getTicketScope(
    organizationId: string,
    userId: string,
    role: MembershipRole
): TicketScope {

    switch (role) {

        case "OWNER":
        case "ADMIN":
            return { organizationId };

        case "SUPPORT_AGENT":
            return {
                organizationId,
                assignedTo: userId
            };

        case "CUSTOMER":
            return {
                organizationId,
                customerId: userId
            };

        default:
            throw new AppError(
                403,
                "Insufficient permissions"
            );

    }

}