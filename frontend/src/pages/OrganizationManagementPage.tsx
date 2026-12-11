import { useState } from "react";
import type { FormEvent } from "react";

import { useOutletContext } from "react-router";

import {
    useQuery,
    useMutation
} from "@tanstack/react-query";

import {
    Settings,
    UserPlus,
    Users
} from "lucide-react";

import {
    getOrganizationDetails,
    updateOrganization,
    getMembers,
    addMember,
    updateMemberRole,
    updateMemberStatus
} from "../features/organizations/organization.api";

import { getErrorMessage } from "../features/auth/auth.api";
import { queryClient } from "../app/queryClient";
import { useAppSelector } from "../app/hooks";

import type {
    Organization,
    AssignableRole,
    MembershipStatus,
    Member
} from "../types/organization.types";


type MemberUpdate =
    | {
        type: "role";
        membershipId: string;
        role: AssignableRole;
    }
    | {
        type: "status";
        membershipId: string;
        status: MembershipStatus;
    };


const inputClass =
    "w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-brand-500";

const selectClass =
    "border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white";

const buttonClass =
    "bg-brand-600 hover:bg-brand-700 text-white px-4 py-3 rounded-lg disabled:opacity-50";


// Check whether current user can access management

export default function OrganizationManagementPage() {

    const organization = useOutletContext<Organization>();

    if (
        organization.role !== "OWNER" &&
        organization.role !== "ADMIN"
    ) {
        return (
            <p className="text-red-600">
                You do not have permission to manage this organization.
            </p>
        );
    }

    return (
        <ManagementContent
            key={organization.id}
            organization={organization}
        />
    );

}


// Actual management page

function ManagementContent({
    organization
}: {
    organization: Organization;
}) {

    const organizationId = organization.id;

    const userId = useAppSelector(
        state => state.auth.user?.id
    );

    const [email, setEmail] = useState("");

    const [role, setRole] =
        useState<AssignableRole>("SUPPORT_AGENT");

    const [page, setPage] = useState(1);


    const availableRoles: AssignableRole[] =
        organization.role === "OWNER"
            ? ["ADMIN", "SUPPORT_AGENT", "CUSTOMER"]
            : ["SUPPORT_AGENT", "CUSTOMER"];


    // Organization details query

    const detailsQuery = useQuery({

        queryKey: ["organization", userId, organizationId],

        queryFn: () => getOrganizationDetails(
            organizationId
        )

    });


    // Members query

    const membersQuery = useQuery({

        queryKey: [
            "members",
            userId,
            organizationId,
            page
        ],

        queryFn: () => getMembers(
            organizationId,
            page
        )

    });


    // Update organization mutation

    const settingsMutation = useMutation({

        mutationFn: (input: {
            name: string;
            description: string;
        }) => updateOrganization(
            organizationId,
            input
        ),

        onSuccess: async () => {

            await Promise.all([

                queryClient.invalidateQueries({
                    queryKey: ["organizations", userId]
                }),

                queryClient.invalidateQueries({
                    queryKey: [
                        "organization",
                        userId,
                        organizationId
                    ]
                })

            ]);

        }

    });


    // Add member mutation

    const addMemberMutation = useMutation({

        mutationFn: (addMemberInput: {
    email: string;
    role: AssignableRole;
}) =>
            addMember(
                organizationId,
                addMemberInput
            ),

        onSuccess: async () => {

            setEmail("");

            setPage(1);

            await queryClient.invalidateQueries({
                queryKey: [
                    "members",
                    userId,
                    organizationId
                ]
            });

        }

    });


    // Role and status update mutation

    const memberUpdateMutation = useMutation({

        mutationFn: (input: MemberUpdate) => {

            if (input.type === "role") {

                return updateMemberRole(
                    organizationId,
                    input.membershipId,
                    input.role
                );

            }

            return updateMemberStatus(
                organizationId,
                input.membershipId,
                input.status
            );

        },

        onSuccess: async () => {

            await queryClient.invalidateQueries({
                queryKey: [
                    "members",
                    userId,
                    organizationId
                ]
            });

        }

    });


    function handleSettingsSubmit(
        event: FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        settingsMutation.mutate({

            name: String(
                formData.get("name") ?? ""
            ).trim(),

            description: String(
                formData.get("description") ?? ""
            ).trim()

        });

    }


    function handleAddMember(
        event: FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        addMemberMutation.mutate({
            email: email.trim(),
            role
        });

    }


    function canManageMember(member: Member): boolean {

        if (member.role === "OWNER") {
            return false;
        }

        if (member.status === "REMOVED") {
            return false;
        }

        if (
            organization.role === "ADMIN" &&
            member.role === "ADMIN"
        ) {
            return false;
        }

        return true;

    }


    function handleStatusChange(
        member: Member,
        status: MembershipStatus
    ) {

        if (member.status === status) return;

        if (status === "REMOVED") {

            const confirmed = window.confirm(
                "Remove this member? This action cannot be undone."
            );

            if (!confirmed) return;

        }

        memberUpdateMutation.mutate({
            type: "status",
            membershipId: member.membershipId,
            status
        });

    }


    const members = membersQuery.data?.items ?? [];

    const pagination = membersQuery.data?.pagination;


    return (

        <div className="space-y-8">

            <div>

                <h1 className="text-3xl font-bold">
                    Organization Management
                </h1>

                <p className="text-slate-500 mt-2">
                    Manage workspace settings and team members.
                </p>

            </div>


            {/* Organization Settings */}

            <section className="bg-white border border-slate-200 rounded-xl p-6">

                <h2 className="flex items-center gap-2 text-xl font-semibold">

                    <Settings size={22} />

                    Organization settings

                </h2>


                {detailsQuery.isPending && (
                    <p className="mt-4">Loading settings...</p>
                )}


                {detailsQuery.isError && (
                    <p className="mt-4 text-red-600">
                        {getErrorMessage(detailsQuery.error)}
                    </p>
                )}


                {detailsQuery.data && (

                    <form
                        onSubmit={handleSettingsSubmit}
                        className="mt-6 space-y-5 max-w-xl"
                    >

                        <div>

                            <label className="block text-sm font-medium mb-2">
                                Organization name
                            </label>

                            <input
                                name="name"
                                defaultValue={detailsQuery.data.name}
                                required
                                className={inputClass}
                            />

                        </div>


                        <div>

                            <label className="block text-sm font-medium mb-2">
                                Slug
                            </label>

                            <input
                                value={detailsQuery.data.slug}
                                disabled
                                className={`${inputClass} bg-slate-100`}
                            />

                        </div>


                        <div>

                            <label className="block text-sm font-medium mb-2">
                                Description
                            </label>

                            <textarea
                                name="description"
                                defaultValue={
                                    detailsQuery.data.description ?? ""
                                }
                                rows={3}
                                className={inputClass}
                            />

                        </div>


                        {settingsMutation.isError && (
                            <p className="text-red-600 text-sm">
                                {getErrorMessage(settingsMutation.error)}
                            </p>
                        )}


                        {settingsMutation.isSuccess && (
                            <p className="text-green-600 text-sm">
                                Settings updated successfully
                            </p>
                        )}


                        <button
                            disabled={settingsMutation.isPending}
                            className={buttonClass}
                        >

                            {settingsMutation.isPending
                                ? "Saving..."
                                : "Save changes"}

                        </button>

                    </form>

                )}

            </section>


            {/* Add Member */}

            <section className="bg-white border border-slate-200 rounded-xl p-6">

                <h2 className="flex items-center gap-2 text-xl font-semibold">

                    <UserPlus size={22} />

                    Add member

                </h2>


                <form
                    onSubmit={handleAddMember}
                    className="grid sm:grid-cols-[1fr_auto_auto] gap-3 mt-6"
                >

                    <input
                        type="email"
                        value={email}
                        onChange={event => setEmail(event.target.value)}
                        placeholder="Member email address"
                        required
                        className={inputClass}
                    />


                    <select
                        value={role}
                        onChange={event =>
                            setRole(event.target.value as AssignableRole)
                        }
                        className={selectClass}
                    >

                        {availableRoles.map(item => (

                            <option key={item} value={item}>
                                {item}
                            </option>

                        ))}

                    </select>


                    <button
                        disabled={addMemberMutation.isPending}
                        className={buttonClass}
                    >

                        {addMemberMutation.isPending
                            ? "Adding..."
                            : "Add member"}

                    </button>

                </form>


                {addMemberMutation.isError && (
                    <p className="text-red-600 text-sm mt-3">
                        {getErrorMessage(addMemberMutation.error)}
                    </p>
                )}


                {addMemberMutation.isSuccess && (
                    <p className="text-green-600 text-sm mt-3">
                        Member added successfully
                    </p>
                )}

            </section>


            {/* Members Table */}

            <section className="bg-white border border-slate-200 rounded-xl p-6">

                <h2 className="flex items-center gap-2 text-xl font-semibold">

                    <Users size={22} />

                    Team members

                </h2>


                {membersQuery.isPending && (
                    <p className="mt-4">Loading members...</p>
                )}


                {membersQuery.isError && (
                    <p className="mt-4 text-red-600">
                        {getErrorMessage(membersQuery.error)}
                    </p>
                )}


                {memberUpdateMutation.isError && (
                    <p className="mt-4 text-red-600">
                        {getErrorMessage(memberUpdateMutation.error)}
                    </p>
                )}


                {membersQuery.isSuccess && members.length === 0 && (
                    <p className="mt-4 text-slate-500">
                        No members found.
                    </p>
                )}


                <div className="overflow-x-auto mt-6">

                    <table className="w-full text-left text-sm">

                        <thead className="bg-slate-50 text-slate-500">

                            <tr>

                                <th className="p-4">Member</th>
                                <th className="p-4">Role</th>
                                <th className="p-4">Status</th>

                            </tr>

                        </thead>


                        <tbody>

                            {members.map(member => (

                                <tr
                                    key={member.membershipId}
                                    className="border-b border-slate-100"
                                >

                                    <td className="p-4">

                                        <p className="font-medium">
                                            {member.user?.name ?? "Unknown user"}
                                        </p>

                                        <p className="text-slate-500 text-xs mt-1">
                                            {member.user?.email}
                                        </p>

                                    </td>


                                    <td className="p-4">

                                        {canManageMember(member) &&
                                        member.status === "ACTIVE" ? (

                                            <select

                                                value={member.role}

                                                disabled={
                                                    memberUpdateMutation.isPending
                                                }

                                                onChange={event =>
                                                    memberUpdateMutation.mutate({

                                                        type: "role",

                                                        membershipId:
                                                            member.membershipId,

                                                        role:
                                                            event.target.value as AssignableRole

                                                    })
                                                }

                                                className={selectClass}

                                            >

                                                {availableRoles.map(item => (

                                                    <option
                                                        key={item}
                                                        value={item}
                                                    >
                                                        {item}
                                                    </option>

                                                ))}

                                            </select>

                                        ) : (

                                            <span>{member.role}</span>

                                        )}

                                    </td>


                                    <td className="p-4">

                                        {canManageMember(member) ? (

                                            <select

                                                value={member.status}

                                                disabled={
                                                    memberUpdateMutation.isPending
                                                }

                                                onChange={event =>
                                                    handleStatusChange(
                                                        member,
                                                        event.target.value as MembershipStatus
                                                    )
                                                }

                                                className={selectClass}

                                            >

                                                <option value="ACTIVE">
                                                    ACTIVE
                                                </option>

                                                <option value="SUSPENDED">
                                                    SUSPENDED
                                                </option>

                                                <option value="REMOVED">
                                                    REMOVED
                                                </option>

                                            </select>

                                        ) : (

                                            <span>{member.status}</span>

                                        )}

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>


                {/* Pagination */}

                {pagination && (

                    <div className="flex items-center justify-between mt-5">

                        <p className="text-sm text-slate-500">

                            Page {pagination.page} of{" "}
                            {Math.max(1, pagination.totalPages)}

                        </p>


                        <div className="flex gap-2">

                            <button

                                disabled={page === 1}

                                onClick={() =>
                                    setPage(previous => previous - 1)
                                }

                                className="border rounded-lg px-4 py-2 disabled:opacity-40"

                            >
                                Previous
                            </button>


                            <button

                                disabled={!pagination.hasNextPage}

                                onClick={() =>
                                    setPage(previous => previous + 1)
                                }

                                className="border rounded-lg px-4 py-2 disabled:opacity-40"

                            >
                                Next
                            </button>

                        </div>

                    </div>

                )}

            </section>

        </div>

    );

}