import type {MembershipRole} from "../modules/memberships/membership.types.js";

export {};

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
            };
            tenant?: {
                organizationId: string;
                membershipId: string;
                role: MembershipRole;
            };
        }
    }
}