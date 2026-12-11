import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/axios";
import { useAppSelector } from "../../app/hooks";

import type { ApiResponse } from "../../lib/axios";

import type {
    Organization,
    OrganizationDetails,
    MembershipRole,
    MembershipStatus,
    AssignableRole,
    CreateOrganizationInput,
    UpdateOrganizationInput,
    PaginatedMembers
} from "../../types/organization.types";


type OrganizationSummary = {
    id?: string;
    _id?: string;
    name: string;
    slug: string;
};


type MembershipResponse = {
    id?: string;
    role: MembershipRole;
    organization?: OrganizationSummary;
    organizationId?: OrganizationSummary | string;
    name?: string;
    slug?: string;
};


// Get user's organizations

export async function getOrganizations(): Promise<Organization[]> {

    const response = await api.get<
        ApiResponse<MembershipResponse[]>
    >("/organizations");

    return response.data.data.map(item => {

        const organization =
            item.organization ??
            (
                typeof item.organizationId === "object"
                    ? item.organizationId
                    : undefined
            );

        const id =
            organization?.id ??
            organization?._id ??
            (
                typeof item.organizationId === "string"
                    ? item.organizationId
                    : item.id
            );

        const name = organization?.name ?? item.name;
        const slug = organization?.slug ?? item.slug;

        if (!id || !name || !slug) {
            throw new Error("Invalid organization response");
        }

        return {
            id,
            name,
            slug,
            role: item.role
        };

    });

}


// Create organization

export async function createOrganization(
    input: CreateOrganizationInput
) {
    const response = await api.post("/organizations", input);

    return response.data;
}


// Get organization details

export async function getOrganizationDetails(
    organizationId: string
): Promise<OrganizationDetails> {

    const response = await api.get<
        ApiResponse<OrganizationDetails>
    >(`/organizations/${organizationId}`);

    return response.data.data;

}


// Update organization

export async function updateOrganization(
    organizationId: string,
    input: UpdateOrganizationInput
) {
    const response = await api.patch(
        `/organizations/${organizationId}`,
        input
    );

    return response.data;
}


// Get members

export async function getMembers(
    organizationId: string,
    page: number
): Promise<PaginatedMembers> {

    const response = await api.get<
        ApiResponse<PaginatedMembers>
    >(`/organizations/${organizationId}/members`, {
        params: {
            page,
            limit: 10
        }
    });

    return response.data.data;

}


// Add member

export async function addMember(
    organizationId: string,
    input: {
        email: string;
        role: AssignableRole;
    }
) {
    const response = await api.post(
        `/organizations/${organizationId}/members`,
        input
    );

    return response.data;
}


// Update member role

export async function updateMemberRole(
    organizationId: string,
    membershipId: string,
    role: AssignableRole
) {
    const response = await api.patch(
        `/organizations/${organizationId}/members/${membershipId}/role`,
        { role }
    );

    return response.data;
}


// Update member status

export async function updateMemberStatus(
    organizationId: string,
    membershipId: string,
    status: MembershipStatus
) {
    const response = await api.patch(
        `/organizations/${organizationId}/members/${membershipId}/status`,
        { status }
    );

    return response.data;
}


// Organization query hook

export function useOrganizations() {

    const userId = useAppSelector(
        state => state.auth.user?.id
    );

    return useQuery({

        queryKey: ["organizations", userId],

        queryFn: getOrganizations,

        enabled: Boolean(userId)

    });

}