import mongoose from "mongoose";
import { AppError } from "../../utils/AppError.js";
import { findUserById, findByEmail } from "../users/user.repository.js";
import { 
    createOrganization, 
    findOrganizationBySlug, 
    findActiveOrganization, 
    updateOrganization,
    deactivateOrganization
} from "./organization.repository.js";

import { 
    createMembership, 
    findUserOrganizations, 
    findOrganizationMembers,
    findMembership,
    findMembershipById,
    updateMembershipRole,
    updateMembershipStatus
} from "../memberships/membership.repository.js";

import type { 
    CreateOrganizationInput, 
    UpdateOrganizationInput, 
    ListMembersQuery,
    AddMemberInput,
    UpdateMemberRoleInput,
    UpdateMemberStatusInput 
} from "./organization.validator.js";

import type { MembershipRole } from "../memberships/membership.types.js";
import { z } from "zod";
import { getCache, setCache, deleteCache } from "../../utils/cache.utils.js";



const organizationCacheSchema = z.object({
    id: z.string(),
    name: z.string(),
    slug: z.string(),
    description: z.string().nullable()
});


function getOrganizationCacheKey(
    organizationId: string
): string {
    return `resolveai:v1:organization:${organizationId}`;
}




export async function createOrganizationService(
    userId: string,
    input: CreateOrganizationInput
) {
    return await mongoose.connection.transaction(

        async (session) => {

            // 1. Verify user
            const user = await findUserById(userId).session(session);
            if (!user || !user.isActive) {
                throw new AppError(401, "Invalid user account");
            }

            // 2. Check duplicate slug
            const existingOrganization = await findOrganizationBySlug(input.slug) .session(session);
            if (existingOrganization) {
                throw new AppError(
                    409,
                    "Organization slug already exists"
                );
            }


            // 3. Create organization
            const organization = await createOrganization(
                input,
                session
            );


            // 4. Create OWNER membership
            const membership = await createMembership({
                userId: user._id,
                organizationId: organization._id,
                role: "OWNER"
            }, session);

            // 5. Return response data
            return {
                id: organization._id.toString(),
                name: organization.name,
                slug: organization.slug,
                description: organization.description ?? null,
                membership: {
                    id: membership._id.toString(),
                    role: membership.role,
                    status: membership.status
                }
            };
        }
    );
}



export async function getUserOrganizationsService( userId: string ) {

    const user = await findUserById(userId);
    if (!user || !user.isActive) {
        throw new AppError(401, "Invalid user account");
    }
    const memberships = await findUserOrganizations(userId);
    return memberships.flatMap((membership) => {
        const organization = membership.organizationId;
        if (!organization) {
            return [];
        }
        return [{
            id: organization._id.toString(),
            name: organization.name,
            slug: organization.slug,
            description: organization.description ?? null,
            membershipId: membership._id.toString(),
            role: membership.role,
            joinedAt: membership.joinedAt
        }];
    });
}



export async function getOrganizationService(
    organizationId: string
) {

    const cacheKey = getOrganizationCacheKey(organizationId);

    // 1. Check Redis
    const cachedData = await getCache(cacheKey);
    const result = organizationCacheSchema.safeParse(cachedData);


    // 2. Cache hit
    if (
        result.success &&
        result.data.id === organizationId
    ) {
        console.log("CACHE HIT");
        return result.data;
    }


    // 3. Cache miss
    console.log("CACHE MISS");


    // 4. Fetch from MongoDB
    const organization = await findActiveOrganization(organizationId);

    if (!organization) {
        throw new AppError(
            404,
            "Organization not found"
        );
    }


    // 5. Prepare response
    const data = {
        id: organization._id.toString(),
        name: organization.name,
        slug: organization.slug,
        description: organization.description ?? null
    };

    // 6. Store in Redis
    await setCache(cacheKey, data, 60);

    // 7. Return response
    return data;

}


export async function updateOrganizationService(
    organizationId: string,
    input: UpdateOrganizationInput
) {

    const organization = await updateOrganization(
        organizationId,
        input
    );

    if (!organization) {
        throw new AppError(
            404,
            "Organization not found"
        );
    }


    // Invalidate old cache
    await deleteCache(
        getOrganizationCacheKey(organizationId)
    );


    return {
        id: organization._id.toString(),
        name: organization.name,
        slug: organization.slug,
        description: organization.description ?? null
    };
}



export async function getOrganizationMembersService(
    organizationId: string,
    query: ListMembersQuery
) {

    const { members, totalItems } =
        await findOrganizationMembers(
            organizationId,
            query
        );


    const items = members.map((membership) => {
        const user = membership.userId;

        return {
            membershipId: membership._id.toString(),
            user: user ? {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                avatar: user.avatar ?? null,
                isActive: user.isActive
            } : null,
            role: membership.role,
            status: membership.status,
            joinedAt: membership.joinedAt
        };
    })
    return {
        items,
        totalItems
    };
}



function checkRolePermission(
    actorRole: MembershipRole,
    targetRole: MembershipRole
): void {

    if (
        actorRole !== "OWNER" &&
        actorRole !== "ADMIN"
    ) {
        throw new AppError(403, "Insufficient permissions");
    }
    if (targetRole === "OWNER") {
        throw new AppError(403, "Cannot manage owner role");
    }
    if (
        actorRole === "ADMIN" &&
        targetRole === "ADMIN"
    ) {
        throw new AppError(
            403,
            "Only owners can manage admins"
        );
    }

}



export async function addMemberService(
    organizationId: string,
    actorRole: MembershipRole,
    input: AddMemberInput
) {

    checkRolePermission(actorRole, input.role);


    const user = await findByEmail(input.email);

    if (!user || !user.isActive) {
        throw new AppError(404, "Active user not found");
    }


    const existingMembership = await findMembership(
        user._id.toString(),
        organizationId
    );

    if (existingMembership) {
        throw new AppError(
            409,
            "User already has a membership"
        );
    }


    const membership = await createMembership({
        userId: user._id,
        organizationId,
        role: input.role
    });


    return {
        membershipId: membership._id.toString(),
        user: {
            id: user._id.toString(),
            name: user.name,
            email: user.email
        },
        role: membership.role,
        status: membership.status

    };

}




export async function updateMemberRoleService(
    organizationId: string,
    membershipId: string,
    actorRole: MembershipRole,
    input: UpdateMemberRoleInput
) {

    const membership = await findMembershipById(
        organizationId,
        membershipId
    );

    if (!membership) {
        throw new AppError(404, "Membership not found");
    }


    if (membership.status !== "ACTIVE") {
        throw new AppError(409, "Membership is not active");
    }


    checkRolePermission(
        actorRole,
        membership.role
    );

    checkRolePermission(
        actorRole,
        input.role
    );


    const updatedMembership = await updateMembershipRole(
        organizationId,
        membershipId,
        membership.role,
        input.role
    );

    if (!updatedMembership) {
        throw new AppError(
            409,
            "Membership changed. Please retry"
        );
    }

    return {
        membershipId: updatedMembership._id.toString(),
        userId: updatedMembership.userId.toString(),
        role: updatedMembership.role,
        status: updatedMembership.status
    };

}


export async function updateMemberStatusService(
    organizationId: string,
    membershipId: string,
    actorRole: MembershipRole,
    input: UpdateMemberStatusInput
) {

    const membership = await findMembershipById(
        organizationId,
        membershipId
    );

    if (!membership) {
        throw new AppError(404, "Membership not found");
    }


    checkRolePermission(
        actorRole,
        membership.role
    );


    if (membership.status === "REMOVED") {
        throw new AppError(
            409,
            "Removed membership cannot be modified"
        );

    }


    if (membership.status === input.status) {
        throw new AppError(
            409,
            "Membership already has this status"
        );

    }


    const updatedMembership = await updateMembershipStatus(
        organizationId,
        membershipId,
        membership.role,
        membership.status,
        input.status
    );


    if (!updatedMembership) {
        throw new AppError(
            409,
            "Membership changed. Please retry"
        );
    }


    return {
        membershipId: updatedMembership._id.toString(),
        userId: updatedMembership.userId.toString(),
        role: updatedMembership.role,
        status: updatedMembership.status
    };

}



export async function deactivateOrganizationService(
    organizationId: string,
    actorRole: MembershipRole
) {

    if (actorRole !== "OWNER") {
        throw new AppError(
            403,
            "Only owner can deactivate organization"
        );
    }


    const organization = await deactivateOrganization(organizationId);


    if (!organization) {
        throw new AppError(
            409,
            "Organization unavailable or already deactivated"
        );
    }


    await deleteCache(
    getOrganizationCacheKey(organizationId)
);

    return {
        id: organization._id.toString(),
        name: organization.name,
        slug: organization.slug,
        isActive: organization.isActive
    };

}