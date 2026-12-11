import { useState } from "react";

import {
    NavLink,
    useParams,
    useOutletContext
} from "react-router";

import {
    useQuery,
    useMutation
} from "@tanstack/react-query";

import {
    ArrowLeft,
    User,
    Headphones,
    RefreshCw
} from "lucide-react";

import {
    getTicketById,
    updateTicketStatus,
    updateTicketPriority
} from "../features/features/ticket.api";

import { getErrorMessage } from "../features/auth/auth.api";

import { useAppSelector } from "../app/hooks";
import { queryClient } from "../app/queryClient";

import TicketConversation from "../components/tickets/TicketConversation";
import AssignTicketForm from "../components/tickets/AssignTicketForm";

import { TICKET_PRIORITIES } from "../types/ticket.types";

import type {
    TicketStatus,
    TicketPriority
} from "../types/ticket.types";

import type { Organization } from "../types/organization.types";


const statusTransitions: Record<TicketStatus, TicketStatus[]> = {

    OPEN: ["IN_PROGRESS"],

    IN_PROGRESS: ["PENDING", "RESOLVED"],

    PENDING: ["IN_PROGRESS"],

    RESOLVED: ["CLOSED", "IN_PROGRESS"],

    CLOSED: []

};


const selectClass =
    "border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white disabled:opacity-50";


export default function TicketDetailsPage() {

    const organization = useOutletContext<Organization>();

    const { ticketId } = useParams();


    if (!ticketId || !/^[a-fA-F0-9]{24}$/.test(ticketId)) {
        return (
            <p className="text-red-600">
                Invalid ticket ID
            </p>
        );
    }


    return (

        <TicketDetailsContent
            key={`${organization.id}-${ticketId}`}
            organization={organization}
            ticketId={ticketId}
        />

    );

}



function TicketDetailsContent({
    organization,
    ticketId
}: {
    organization: Organization;
    ticketId: string;
}) {

    const organizationId = organization.id;

    const userId = useAppSelector(
        state => state.auth.user?.id
    );

    const [showAssignForm, setShowAssignForm] =
        useState(false);


    const isStaff =
        organization.role !== "CUSTOMER";

    const canAssign =
        organization.role === "OWNER" ||
        organization.role === "ADMIN";


    const ticketsQueryKey = [
        "tickets",
        userId,
        organizationId
    ];


    // Retrieve ticket details

    const ticketQuery = useQuery({

        queryKey: [
            ...ticketsQueryKey,
            "detail",
            ticketId
        ],

        queryFn: () =>
            getTicketById(
                organizationId,
                ticketId
            )

    });


    // Update ticket status

    const statusMutation = useMutation({

        mutationFn: (status: TicketStatus) =>
            updateTicketStatus(
                organizationId,
                ticketId,
                status
            ),

        onSuccess: async () => {

            await queryClient.invalidateQueries({
                queryKey: ticketsQueryKey
            });

        }

    });


    // Update ticket priority

    const priorityMutation = useMutation({

        mutationFn: (priority: TicketPriority) =>
            updateTicketPriority(
                organizationId,
                ticketId,
                priority
            ),

        onSuccess: async () => {

            await queryClient.invalidateQueries({
                queryKey: ticketsQueryKey
            });

        }

    });


    function handleStatusChange(status: TicketStatus) {

        if (
            status === "CLOSED" &&
            !window.confirm(
                "Close this ticket permanently?"
            )
        ) {
            return;
        }

        statusMutation.mutate(status);

    }


    const ticketsPath =
        `/organizations/${organizationId}/tickets`;


    if (ticketQuery.isPending) {
        return <p>Loading ticket...</p>;
    }


    if (ticketQuery.isError) {

        return (

            <div>

                <p className="text-red-600">
                    {getErrorMessage(ticketQuery.error)}
                </p>

                <NavLink
                    to={ticketsPath}
                    className="inline-block mt-4 text-brand-600"
                >
                    Back to tickets
                </NavLink>

            </div>

        );

    }


    const ticket = ticketQuery.data;

    const allowedStatuses =
        statusTransitions[ticket.status];

    const isClosed =
        ticket.status === "CLOSED";

    const isResolved =
        ticket.status === "RESOLVED";

    const isUpdating =
        statusMutation.isPending ||
        priorityMutation.isPending;


    return (

        <div className="space-y-6 max-w-5xl mx-auto">

            {/* Back navigation */}

            <NavLink
                to={ticketsPath}
                className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-brand-600"
            >

                <ArrowLeft size={18} />
                Back to tickets

            </NavLink>


            {/* Ticket Information */}

            <section className="bg-white border border-slate-200 rounded-xl p-6">

                <div className="flex justify-between items-start gap-4">

                    <div className="min-w-0">

                        <p className="text-sm text-slate-500">

                            Ticket #{ticket.id.slice(-6).toUpperCase()}

                        </p>

                        <h1 className="text-2xl font-bold mt-2 wrap-break-word">

                            {ticket.subject}

                        </h1>

                    </div>


                    <button
                        onClick={() => {

                            ticketQuery.refetch();

                            queryClient.invalidateQueries({
                                queryKey: [
                                    "ticket-messages",
                                    userId,
                                    organizationId,
                                    ticketId
                                ]
                            });

                        }}
                        disabled={ticketQuery.isFetching}
                        aria-label="Refresh ticket"
                        className="border rounded-lg p-2"
                    >

                        <RefreshCw
                            size={20}
                            className={
                                ticketQuery.isFetching
                                    ? "animate-spin"
                                    : ""
                            }
                        />

                    </button>

                </div>


                {/* Status, priority and category */}

                <div className="flex flex-wrap gap-2 mt-4">

                    <span className="bg-indigo-50 text-brand-600 text-xs font-medium px-3 py-1.5 rounded-full">

                        {ticket.status.replaceAll("_", " ")}

                    </span>

                    <span className="bg-orange-50 text-orange-700 text-xs font-medium px-3 py-1.5 rounded-full">

                        {ticket.priority}

                    </span>

                    <span className="bg-slate-100 text-slate-600 text-xs font-medium px-3 py-1.5 rounded-full">

                        {ticket.category ?? "Unclassified"}

                    </span>

                </div>


                <div className="mt-6">

                    <h2 className="font-semibold text-sm">
                        Description
                    </h2>

                    <p className="mt-2 text-slate-600 whitespace-pre-wrap break-words">

                        {ticket.description}

                    </p>

                </div>


                {/* Customer and assigned agent */}

                <div className="grid sm:grid-cols-2 gap-4 mt-6 border-t pt-5 border-slate-200">

                    <div className="flex items-center gap-3">

                        <div className="bg-slate-100 rounded-full p-3">
                            <User size={20} />
                        </div>

                        <div>

                            <p className="text-xs text-slate-500">
                                Customer
                            </p>

                            <p className="font-medium">
                                {ticket.customer?.name ?? "Unknown customer"}
                            </p>

                        </div>

                    </div>


                    <div className="flex items-center gap-3">

                        <div className="bg-indigo-50 rounded-full p-3 text-brand-600">
                            <Headphones size={20} />
                        </div>

                        <div>

                            <p className="text-xs text-slate-500">
                                Assigned agent
                            </p>

                            <p className="font-medium">

                                {ticket.assignedAgent?.name ?? "Unassigned"}

                            </p>

                        </div>

                    </div>

                </div>

            </section>


            {/* Staff controls */}

            {isStaff && (

                <section className="bg-white border border-slate-200 rounded-xl p-5">

                    <h2 className="font-semibold mb-4">
                        Ticket actions
                    </h2>


                    <div className="flex flex-wrap items-end gap-4">

                        <div>

                            <label htmlFor="ticket-status" className="block text-xs text-slate-500 mb-2">
                                Update status
                            </label>

                            <select
                                id="ticket-status"
                                value={ticket.status}
                                disabled={isClosed || isUpdating}
                                onChange={event =>
                                    handleStatusChange(
                                        event.target.value as TicketStatus
                                    )
                                }
                                className={selectClass}
                            >

                                <option value={ticket.status} disabled>

                                    {ticket.status.replaceAll("_", " ")}

                                </option>

                                {allowedStatuses.map(status => (

                                    <option key={status} value={status}>

                                        {status.replaceAll("_", " ")}

                                    </option>

                                ))}

                            </select>

                        </div>


                        <div>

                            <label htmlFor="ticket-priority" className="block text-xs text-slate-500 mb-2">
                                Update priority
                            </label>

                            <select
                                id="ticket-priority"
                                value={ticket.priority}
                                disabled={
                                    isClosed ||
                                    isResolved ||
                                    isUpdating
                                }
                                onChange={event =>
                                    priorityMutation.mutate(
                                        event.target.value as TicketPriority
                                    )
                                }
                                className={selectClass}
                            >

                                {TICKET_PRIORITIES.map(priority => (

                                    <option
                                        key={priority}
                                        value={priority}
                                        disabled={priority === ticket.priority}
                                    >
                                        {priority}
                                    </option>

                                ))}

                            </select>

                        </div>


                        {canAssign && !isClosed && !isResolved && (

                            <button
                                onClick={() =>
                                    setShowAssignForm(!showAssignForm)
                                }
                                className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm"
                            >

                                {ticket.assignedAgent
                                    ? "Reassign ticket"
                                    : "Assign ticket"}

                            </button>

                        )}

                    </div>


                    {isUpdating && (

                        <p className="text-sm text-slate-500 mt-3">
                            Updating ticket...
                        </p>

                    )}


                    {statusMutation.isError && (

                        <p className="text-red-600 text-sm mt-3">

                            {getErrorMessage(statusMutation.error)}

                        </p>

                    )}


                    {priorityMutation.isError && (

                        <p className="text-red-600 text-sm mt-3">

                            {getErrorMessage(priorityMutation.error)}

                        </p>

                    )}

                </section>

            )}


            {canAssign &&
                showAssignForm &&
                !isClosed &&
                !isResolved && (

                <AssignTicketForm
                    organizationId={organizationId}
                    ticket={ticket}
                    onClose={() => setShowAssignForm(false)}
                />

            )}


            {/* Public conversation and private notes */}

            <TicketConversation
                organization={organization}
                ticket={ticket}
            />

        </div>

    );

}