import { useQuery } from "@tanstack/react-query";

import {
    Ticket,
    CircleDot,
    Clock,
    CheckCircle
} from "lucide-react";

import { getTickets } from "../../features/features/ticket.api";
import { useAppSelector } from "../../app/hooks";


export default function TicketStats({
    organizationId
}: {
    organizationId: string;
}) {

    const userId = useAppSelector(
        state => state.auth.user?.id
    );


    const { data, isPending, isError } = useQuery({

        queryKey: [
            "tickets",
            userId,
            organizationId,
            "stats"
        ],

        queryFn: async () => {

            const [total, open, inProgress, resolved] =
                await Promise.all([

                    getTickets(organizationId, {
                        page: 1,
                        limit: 1
                    }),

                    getTickets(organizationId, {
                        page: 1,
                        limit: 1,
                        status: "OPEN"
                    }),

                    getTickets(organizationId, {
                        page: 1,
                        limit: 1,
                        status: "IN_PROGRESS"
                    }),

                    getTickets(organizationId, {
                        page: 1,
                        limit: 1,
                        status: "RESOLVED"
                    })

                ]);

            return {
                total: total.pagination.totalItems,
                open: open.pagination.totalItems,
                inProgress: inProgress.pagination.totalItems,
                resolved: resolved.pagination.totalItems
            };

        }

    });


    const stats = [
        {
            label: "Total Tickets",
            value: data?.total,
            icon: Ticket,
            color: "text-brand-600"
        },
        {
            label: "Open",
            value: data?.open,
            icon: CircleDot,
            color: "text-blue-600"
        },
        {
            label: "In Progress",
            value: data?.inProgress,
            icon: Clock,
            color: "text-amber-600"
        },
        {
            label: "Resolved",
            value: data?.resolved,
            icon: CheckCircle,
            color: "text-green-600"
        }
    ];


    return (

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">

            {stats.map(stat => {

                const Icon = stat.icon;

                return (

                    <div
                        key={stat.label}
                        className="bg-white border border-slate-200 rounded-xl p-5"
                    >

                        <Icon size={24} className={stat.color} />

                        <p className="text-sm text-slate-500 mt-4">
                            {stat.label}
                        </p>

                        <h2 className="text-3xl font-bold mt-2">
                            {isPending
                                ? "..."
                                : isError
                                    ? "—"
                                    : stat.value ?? 0}
                        </h2>

                    </div>

                );

            })}

        </div>

    );

}