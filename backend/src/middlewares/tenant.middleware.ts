    import type {Request,Response,NextFunction} from "express";
import { AppError } from "../utils/AppError.js"
import { findUserById } from "../modules/users/user.repository.js";
import { findActiveMembership } from "../modules/memberships/membership.repository.js";
import { findActiveOrganization } from "../modules/organizations/organization.repository.js";


export async function requireTenant(req: Request,res: Response,next: NextFunction): Promise<void> {

    try {

        // 1. Get authenticated user ID
        const userId = req.user?.id;
        if (!userId) {
            throw new AppError(401, "Unauthorized");
        }

        // 2. Get organization ID
        const organizationId = req.params.organizationId;
        if (
            typeof organizationId !== "string" ||
            !/^[a-fA-F0-9]{24}$/.test(organizationId)
        ) {
            throw new AppError(400, "Invalid organization ID");
        }

        // 3. Verify active user
        const user = await findUserById(userId);
        if (!user || !user.isActive) {
            throw new AppError(401, "Invalid user account");
        }


        // 4. Verify active membership
        const membership = await findActiveMembership(
            userId,
            organizationId
        );
        if (!membership) {
            throw new AppError(403, "Organization access denied");
        }

        // 5. Verify active organization
        const organization = await findActiveOrganization(
            organizationId
        );
        if (!organization) {
            throw new AppError(403, "Organization access denied");
        }

        // 6. Attach verified tenant context
        req.tenant = {
            organizationId: organization._id.toString(),
            membershipId: membership._id.toString(),
            role: membership.role
        };

        // 7. Continue request
        next();

    } catch (error) {
        next(error);
    }

}