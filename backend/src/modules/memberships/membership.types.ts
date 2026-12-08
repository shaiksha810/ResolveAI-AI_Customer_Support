export const MEMBERSHIP_ROLES = [
    "OWNER",
    "ADMIN",
    "SUPPORT_AGENT",
    "CUSTOMER"
] as const;


export const MEMBERSHIP_STATUSES = [
    "ACTIVE",
    "SUSPENDED",
    "REMOVED"
] as const;


export type MembershipRole = (typeof MEMBERSHIP_ROLES)[number];


export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];