import { useState } from "react";
import type { FormEvent } from "react";

import { NavLink, useOutletContext } from "react-router";
import { useQuery } from "@tanstack/react-query";

import { Plus, Search, RefreshCw } from "lucide-react";

import { getTickets } from "../features/features/ticket.api";
import { getErrorMessage } from "../features/auth/auth.api";

import { useAppSelector } from "../app/hooks";
import { queryClient } from "../app/queryClient";

import TicketStats from "../components/tickets/TicketStats";
import CreateTicketForm from "../components/tickets/CreateTicketForm";
import AssignTicketForm from "../components/tickets/AssignTicketForm";
import PageState from "../components/PageState";

import {
    TICKET_PRIORITIES,
    TICKET_STATUSES
} from "../types/ticket.types";

import type {
    TicketStatus,
    TicketPriority
} from "../types/ticket.types";

import type { Organization } from "../types/organization.types";


const priorityColors: Record<TicketPriority, string> = {
    LOW: "bg-slate-100 text-slate-600",
    MEDIUM: "bg-blue-50 text-blue-600",
    HIGH: "bg-orange-50 text-orange-600",
    URGENT: "bg-red-50 text-red-600"
};

const statusColors: Record<TicketStatus, string> = {
    OPEN: "bg-blue-50 text-blue-600",
    IN_PROGRESS: "bg-amber-50 text-amber-600",
    PENDING: "bg-purple-50 text-purple-600",
    RESOLVED: "bg-green-50 text-green-600",
    CLOSED: "bg-slate-100 text-slate-600"
};

const inputClass =
    "border border-slate-300 rounded-lg px-3 py-3 outline-none bg-white focus:ring-2 focus:ring-brand-500 text-sm";


export default function TicketsPage() {

    const organization = useOutletContext<Organization>();

    return (
        <TicketsContent
            key={organization.id}
            organization={organization}
        />
    );

}



function TicketsContent({
    organization
}: {
    organization: Organization;
}) {

    const organizationId = organization.id;

    const userId = useAppSelector(
        state => state.auth.user?.id
    );

    const [page, setPage] = useState(1);

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");

    const [status, setStatus] =
        useState<TicketStatus | "">("");

    const [priority, setPriority] =
        useState<TicketPriority | "">("");

    const [showCreateForm, setShowCreateForm] =
        useState(false);

    const [selectedTicketId, setSelectedTicketId] =
        useState<string | null>(null);


    const canAssign =
        organization.role === "OWNER" ||
        organization.role === "ADMIN";

    const canCreate =
        organization.role === "CUSTOMER";


    const ticketsQueryKey = [
        "tickets",
        userId,
        organizationId
    ];


    const ticketsQuery = useQuery({

        queryKey: [
            ...ticketsQueryKey,
            page,
            search,
            status,
            priority
        ],

        queryFn: () => getTickets(
            organizationId,
            {
                page,
                limit: 10,
                search: search || undefined,
                status: status || undefined,
                priority: priority || undefined
            }
        )

    });


    const tickets = ticketsQuery.data?.items ?? [];

    const pagination = ticketsQuery.data?.pagination;

    const selectedTicket = tickets.find(
        ticket => ticket.id === selectedTicketId
    );


    function changePage(nextPage: number) {

        setPage(nextPage);
        setSelectedTicketId(null);

    }


    function handleSearch(
        event: FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        setSearch(searchInput.trim());
        changePage(1);

    }


    function resetFilters() {

        setSearchInput("");
        setSearch("");
        setStatus("");
        setPriority("");
        changePage(1);

    }


    return (

        <div className="space-y-6">


            {/* Header */}

            <div className="flex flex-wrap justify-between items-center gap-4">

                <div>

                    <h1 className="text-2xl md:text-3xl font-bold">
                        Support Tickets
                    </h1>

                    <p className="text-sm text-slate-500 mt-2">
                        Manage and track customer support requests.
                    </p>

                </div>


                <div className="flex items-center gap-3">

                    <button
                        type="button"
                        onClick={() =>
                            queryClient.invalidateQueries({
                                queryKey: ticketsQueryKey
                            })
                        }
                        disabled={ticketsQuery.isFetching}
                        aria-label="Refresh tickets"
                        className="bg-white border border-slate-200 rounded-lg p-3"
                    >

                        <RefreshCw
                            size={20}
                            className={
                                ticketsQuery.isFetching
                                    ? "motion-safe:animate-spin"
                                    : ""
                            }
                        />

                    </button>


                    {canCreate && (

                        <button
                            type="button"
                            onClick={() => setShowCreateForm(true)}
                            className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-3 rounded-lg text-sm"
                        >

                            <Plus size={18} />
                            New Ticket

                        </button>

                    )}

                </div>

            </div>


            {/* Ticket Statistics */}

            <TicketStats organizationId={organizationId} />


            {/* Forms */}

            {canCreate && showCreateForm && (

                <CreateTicketForm
                    organizationId={organizationId}
                    onClose={() => setShowCreateForm(false)}
                />

            )}


            {canAssign && selectedTicket && (

                <AssignTicketForm
                    key={selectedTicket.id}
                    organizationId={organizationId}
                    ticket={selectedTicket}
                    onClose={() => setSelectedTicketId(null)}
                />

            )}


            {/* Search and Filters */}

            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row gap-3">

                <form
                    onSubmit={handleSearch}
                    className="flex flex-1 min-w-0"
                >

                    <input
                        value={searchInput}
                        onChange={event =>
                            setSearchInput(event.target.value)
                        }
                        placeholder="Search tickets..."
                        aria-label="Search tickets"
                        className={`${inputClass} flex-1 min-w-0 rounded-r-none`}
                    />

                    <button
                        type="submit"
                        aria-label="Search"
                        className="bg-brand-600 text-white px-4 rounded-r-lg"
                    >
                        <Search size={18} />
                    </button>

                </form>


                <div className="grid grid-cols-2 lg:flex gap-3">

                    <select
                        value={status}
                        aria-label="Filter by status"
                        onChange={event => {

                            setStatus(
                                event.target.value as TicketStatus | ""
                            );

                            changePage(1);

                        }}
                        className={`${inputClass} min-w-0`}
                    >

                        <option value="">All Statuses</option>

                        {TICKET_STATUSES.map(item => (

                            <option key={item} value={item}>
                                {item.replaceAll("_", " ")}
                            </option>

                        ))}

                    </select>


                    <select
                        value={priority}
                        aria-label="Filter by priority"
                        onChange={event => {

                            setPriority(
                                event.target.value as TicketPriority | ""
                            );

                            changePage(1);

                        }}
                        className={`${inputClass} min-w-0`}
                    >

                        <option value="">All Priorities</option>

                        {TICKET_PRIORITIES.map(item => (

                            <option key={item} value={item}>
                                {item}
                            </option>

                        ))}

                    </select>

                </div>


                <button
                    type="button"
                    onClick={resetFilters}
                    className="text-brand-600 text-sm font-medium px-2 py-2"
                >
                    Reset filters
                </button>

            </div>


            {/* Reusable Loading State */}

            {ticketsQuery.isPending && (

                <PageState
                    type="loading"
                    variant="table"
                />

            )}


            {/* Reusable Error State */}

            {ticketsQuery.isError && (

                <PageState
                    type="error"
                    message={getErrorMessage(ticketsQuery.error)}
                    onRetry={() => ticketsQuery.refetch()}
                />

            )}


            {/* Reusable Empty State */}

            {ticketsQuery.isSuccess &&
                tickets.length === 0 && (

                <PageState
                    type="empty"
                    title="No tickets found"
                    description="There are no tickets matching your current filters."
                />

            )}


            {/* Responsive Ticket Table */}

            {ticketsQuery.isSuccess &&
                tickets.length > 0 && (

                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">

                    <div className="overflow-x-auto">

                        <table className="w-full text-left text-sm whitespace-nowrap">

                            <thead className="bg-slate-50 text-slate-500">

                                <tr>

                                    <th className="p-4">Ticket</th>
                                    <th className="p-4">Category</th>
                                    <th className="p-4">Priority</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Assigned Agent</th>
                                    <th className="p-4">Created</th>

                                    {canAssign && (
                                        <th className="p-4">Actions</th>
                                    )}

                                </tr>

                            </thead>


                            <tbody>

                                {tickets.map(ticket => (

                                    <tr
                                        key={ticket.id}
                                        className="border-t border-slate-100 hover:bg-slate-50"
                                    >

                                        <td className="p-4">

                                            <NavLink
                                                to={`/organizations/${organizationId}/tickets/${ticket.id}`}
                                                className="block max-w-48 sm:max-w-xs truncate font-semibold text-brand-600 hover:underline"
                                            >

                                                {ticket.subject}

                                            </NavLink>

                                            <p className="text-xs text-slate-500 mt-1">
                                                #{ticket.id.slice(-6).toUpperCase()}
                                            </p>

                                        </td>


                                        <td className="p-4 text-slate-600">

                                            {ticket.category ?? "Unclassified"}

                                        </td>


                                        <td className="p-4">

                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${priorityColors[ticket.priority]}`}>

                                                {ticket.priority}

                                            </span>

                                        </td>


                                        <td className="p-4">

                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[ticket.status]}`}>

                                                {ticket.status.replaceAll("_", " ")}

                                            </span>

                                        </td>


                                        <td className="p-4">

                                            {ticket.assignedAgent?.name ?? "Unassigned"}

                                        </td>


                                        <td className="p-4 text-slate-500">

                                            {new Date(ticket.createdAt)
                                                .toLocaleDateString("en-IN")}

                                        </td>


                                        {canAssign && (

                                            <td className="p-4">

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedTicketId(ticket.id)
                                                    }
                                                    disabled={
                                                        ticket.status === "RESOLVED" ||
                                                        ticket.status === "CLOSED"
                                                    }
                                                    className="text-brand-600 font-medium disabled:text-slate-400"
                                                >

                                                    {ticket.assignedAgent
                                                        ? "Reassign"
                                                        : "Assign"}

                                                </button>

                                            </td>

                                        )}

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                </div>

            )}


            {/* Responsive Pagination */}

            {pagination && (

                <div className="flex flex-wrap items-center justify-between gap-4">

                    <p className="text-sm text-slate-500">

                        {pagination.totalItems} tickets · Page{" "}
                        {pagination.page} of{" "}
                        {Math.max(1, pagination.totalPages)}

                    </p>


                    <div className="flex gap-2">

                        <button
                            type="button"
                            disabled={page === 1 || ticketsQuery.isFetching}
                            onClick={() => changePage(page - 1)}
                            className="bg-white border border-slate-200 px-4 py-2 rounded-lg text-sm disabled:opacity-40"
                        >
                            Previous
                        </button>


                        <button
                            type="button"
                            disabled={
                                !pagination.hasNextPage ||
                                ticketsQuery.isFetching
                            }
                            onClick={() => changePage(page + 1)}
                            className="bg-white border border-slate-200 px-4 py-2 rounded-lg text-sm disabled:opacity-40"
                        >
                            Next
                        </button>

                    </div>

                </div>

            )}

        </div>

    );

}