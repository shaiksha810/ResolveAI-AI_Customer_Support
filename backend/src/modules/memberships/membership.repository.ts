import Membership from "./membership.model.js"
import type { Types,ClientSession } from "mongoose";
import type { MembershipRole, MembershipStatus } from "./membership.types.js";
import { findMatchingUserIds } from "../users/user.repository.js";
import type { ListMembersQuery } from "../organizations/organization.validator.js";


export function findActiveMembership(userId: string,organizationId: string) {
    return Membership.findOne({
        userId,
        organizationId,
        status: "ACTIVE"
    });
}



type CreateMembershipInput = {
    userId: string | Types.ObjectId;
    organizationId: string | Types.ObjectId;
    role: MembershipRole;

};


export async function createMembership(
    input: CreateMembershipInput,
    session?: ClientSession
) {

    const membership = new Membership({
        userId: input.userId,
        organizationId: input.organizationId,
        role: input.role,
        status: "ACTIVE"
    });

    return await membership.save(session === undefined ? {} : { session });
}


type PopulatedOrganization = {
    _id: Types.ObjectId;
    name: string;
    slug: string;
    description?: string;
};


export function findUserOrganizations(userId: string) {
    return Membership.find({
        userId,
        status: "ACTIVE"
    })
    .populate<{
        organizationId: PopulatedOrganization | null
    }>({
        path: "organizationId",
        match: { isActive: true },
        select: "name slug description"
    })
    .sort({
        joinedAt: -1,
        _id: -1
    })
    .lean();
}



type PopulatedUser = {
    _id: Types.ObjectId;
    name: string;
    email: string;
    avatar?: string | null;
    isActive: boolean;
};


export async function findOrganizationMembers(
    organizationId: string,
    query: ListMembersQuery
) {

    const { page, limit, role, status, search } = query;
    const baseFilter = {
        organizationId,
        ...(role ? { role } : {}),
        ...(status ? { status } : {})
    };
    let matchingUserIds: Types.ObjectId[] | undefined;
    if (search) {
        const memberUserIds = await Membership.distinct(
            "userId",
            baseFilter
        );
        matchingUserIds = await findMatchingUserIds(
            memberUserIds,
            search
        );
    }

    const filter = {
        ...baseFilter,
        ...(matchingUserIds !== undefined
            ? { userId: { $in: matchingUserIds } }
            : {})

    }
    const skip = (page - 1) * limit;

    const [members, totalItems] = await Promise.all([
        Membership.find(filter)
            .sort({ joinedAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit)
            .populate<{
                userId: PopulatedUser | null
            }>({
                path: "userId",
                select: "name email avatar isActive"
            })
            .lean(),
        Membership.countDocuments(filter)
    ]);
    return {
        members,
        totalItems
    };

}



export function findMembership(
    userId: string,
    organizationId: string
) {

    return Membership.findOne({
        userId,
        organizationId
    });

}




export function findMembershipById(
    organizationId: string,
    membershipId: string
) {

    return Membership.findOne({
        _id: membershipId,
        organizationId
    });

}



export function updateMembershipRole(
    organizationId: string,
    membershipId: string,
    currentRole: MembershipRole,
    newRole: MembershipRole
) {

    return Membership.findOneAndUpdate(

        {
            _id: membershipId,
            organizationId,
            role: currentRole,
            status: "ACTIVE"
        },

        {
            $set: {
                role: newRole
            }
        },

        {
            returnDocument: "after",
            runValidators: true
        }

    );

}





export function updateMembershipStatus(
    organizationId: string,
    membershipId: string,
    currentRole: MembershipRole,
    currentStatus: MembershipStatus,
    newStatus: MembershipStatus
) {

    return Membership.findOneAndUpdate(
        {
            _id: membershipId,
            organizationId,
            role: currentRole,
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