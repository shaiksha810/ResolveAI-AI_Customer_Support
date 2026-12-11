import { useState } from "react";
import type { FormEvent } from "react";

import { useQuery, useMutation } from "@tanstack/react-query";

import { getMembers } from "../../features/organizations/organization.api";
import { assignTicket } from "../../features/features/ticket.api";
import { getErrorMessage } from "../../features/auth/auth.api";

import { queryClient } from "../../app/queryClient";
import { useAppSelector } from "../../app/hooks";

import type { Ticket } from "../../types/ticket.types";


type Props = {
    organizationId: string;
    ticket: Ticket;
    onClose: () => void;
};


export default function AssignTicketForm({
    organizationId,
    ticket,
    onClose
}: Props) {

    const userId = useAppSelector(
        state => state.auth.user?.id
    );

    const [agentId, setAgentId] = useState("");
    const [page, setPage] = useState(1);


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


    const agents = (membersQuery.data?.items ?? [])
        .filter(member =>
            member.role === "SUPPORT_AGENT" &&
            member.status === "ACTIVE" &&
            member.user?.isActive !== false &&
            member.user != null
        );


    const mutation = useMutation({

        mutationFn: () => assignTicket(
            organizationId,
            ticket.id,
            agentId
        ),

        onSuccess: async () => {

            await queryClient.invalidateQueries({
                queryKey: [
                    "tickets",
                    userId,
                    organizationId
                ]
            });

            onClose();

        }

    });


    function handleSubmit(event: FormEvent<HTMLFormElement>) {

        event.preventDefault();

        if (!agentId) return;

        mutation.mutate();

    }


    function changePage(nextPage: number) {

        setAgentId("");
        setPage(nextPage);

    }


    return (

        <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >

            <h2 className="text-xl font-semibold">
                Assign Ticket
            </h2>

            <p className="text-slate-500 text-sm">
                {ticket.subject}
            </p>

            <p className="text-sm">
                Current agent: {ticket.assignedAgent?.name ?? "Unassigned"}
            </p>


            {membersQuery.isPending && (
                <p>Loading support agents...</p>
            )}


            {membersQuery.isError && (
                <p className="text-red-600 text-sm">
                    {getErrorMessage(membersQuery.error)}
                </p>
            )}


            <label htmlFor="support-agent" className="block text-sm font-medium">
                Support agent
            </label>

            <select
                id="support-agent"
                value={agentId}
                onChange={event => setAgentId(event.target.value)}
                disabled={membersQuery.isPending || mutation.isPending}
                className="w-full border border-slate-300 rounded-lg px-4 py-3"
            >

                <option value="">
                    Select support agent
                </option>

                {agents.map(agent => (

                    <option
                        key={agent.membershipId}
                        value={agent.user!.id}
                        disabled={
                            agent.user!.id === ticket.assignedAgent?.id
                        }
                    >
                        {agent.user!.name} — {agent.user!.email}
                    </option>

                ))}

            </select>


            {membersQuery.isSuccess && agents.length === 0 && (

                <p className="text-sm text-slate-500">
                    No active support agents on this members page.
                </p>

            )}


            <div className="flex items-center gap-3 text-sm">

                <button
                    type="button"
                    disabled={page === 1 || mutation.isPending}
                    onClick={() => changePage(page - 1)}
                    className="border rounded-lg px-3 py-2 disabled:opacity-40"
                >
                    Previous
                </button>

                <span>Page {page}</span>

                <button
                    type="button"
                    disabled={
                        !membersQuery.data?.pagination.hasNextPage ||
                        mutation.isPending
                    }
                    onClick={() => changePage(page + 1)}
                    className="border rounded-lg px-3 py-2 disabled:opacity-40"
                >
                    Next
                </button>

            </div>


            {mutation.isError && (

                <p role="alert" className="text-red-600 text-sm">
                    {getErrorMessage(mutation.error)}
                </p>

            )}


            <div className="flex gap-3">

                <button
                    type="submit"
                    disabled={!agentId || mutation.isPending}
                    className="bg-brand-600 text-white px-5 py-3 rounded-lg disabled:opacity-50"
                >

                    {mutation.isPending
                        ? "Assigning..."
                        : "Assign ticket"}

                </button>

                <button
                    type="button"
                    onClick={onClose}
                    disabled={mutation.isPending}
                    className="border border-slate-300 rounded-lg px-5 py-3"
                >
                    Cancel
                </button>

            </div>

        </form>

    );

}