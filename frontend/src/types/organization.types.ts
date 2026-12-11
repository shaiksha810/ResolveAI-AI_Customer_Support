export type MembershipRole =
    | "OWNER"
    | "ADMIN"
    | "SUPPORT_AGENT"
    | "CUSTOMER";


export type AssignableRole = Exclude<MembershipRole, "OWNER">;


export type MembershipStatus =
    | "ACTIVE"
    | "SUSPENDED"
    | "REMOVED";


export type Organization = {
    id: string;
    name: string;
    slug: string;
    role: MembershipRole;
};


export type OrganizationDetails = {
    id: string;
    name: string;
    slug: string;
    description: string | null;
};


export type CreateOrganizationInput = {
    name: string;
    slug: string;
    description: string;
};


export type UpdateOrganizationInput = {
    name: string;
    description: string;
};


export type Member = {
    membershipId: string;

    user: {
        id: string;
        name: string;
        email: string;
        avatar?: string | null;
        isActive: boolean;
    } | null;

    role: MembershipRole;
    status: MembershipStatus;
    joinedAt: string;
};


export type Pagination = {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
};


export type PaginatedMembers = {
    items: Member[];
    pagination: Pagination;
};