import { useState } from "react";
import { NavLink } from "react-router";

import {
    useQuery,
    useMutation
} from "@tanstack/react-query";

import {
    Bell,
    Check,
    Ticket,
    MessageCircle
} from "lucide-react";

import {
    getNotifications,
    markNotificationAsRead
} from "../features/notifications/notification.api";

import { getErrorMessage } from "../features/auth/auth.api";

import { useAppSelector } from "../app/hooks";
import { queryClient } from "../app/queryClient";


export default function NotificationBell({
    organizationId
}: {
    organizationId: string;
}) {

    const userId = useAppSelector(
        state => state.auth.user?.id
    );

    const [isOpen, setIsOpen] = useState(false);
    const [page, setPage] = useState(1);


    const notificationQueryKey = [
        "notifications",
        userId,
        organizationId
    ];


    const notificationsQuery = useQuery({

        queryKey: [...notificationQueryKey, page],

        queryFn: () => getNotifications(
            organizationId,
            page
        ),

        enabled: Boolean(userId)

    });


    const markReadMutation = useMutation({

        mutationFn: (notificationId: string) =>
            markNotificationAsRead(
                organizationId,
                notificationId
            ),

        onSuccess: async () => {

            await queryClient.invalidateQueries({
                queryKey: notificationQueryKey
            });

        }

    });


    const notifications =
        notificationsQuery.data?.items ?? [];

    const unreadCount =
        notificationsQuery.data?.unreadCount ?? 0;

    const pagination =
        notificationsQuery.data?.pagination;


    return (

        <div className="relative">

            {/* Notification Bell */}

            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                aria-label={`Notifications, ${unreadCount} unread`}
                aria-expanded={isOpen}
                className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >

                <Bell size={23} />

                {unreadCount > 0 && (

                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-semibold min-w-5 h-5 px-1 rounded-full flex items-center justify-center">

                        {unreadCount > 99
                            ? "99+"
                            : unreadCount}

                    </span>

                )}

            </button>


            {/* Notification Dropdown */}

            {isOpen && (

                <div className="absolute right-0 top-12 w-[min(22rem,calc(100vw-2rem))] bg-white border border-slate-200 rounded-xl shadow-lg z-50">

                    <div className="p-4 border-b border-slate-200">

                        <h2 className="font-semibold">
                            Notifications
                        </h2>

                        <p className="text-xs text-slate-500 mt-1">
                            {unreadCount} unread notifications
                        </p>

                    </div>


                    <div className="max-h-96 overflow-y-auto">

                        {notificationsQuery.isPending && (

                            <p className="p-5 text-sm text-slate-500">
                                Loading notifications...
                            </p>

                        )}


                        {notificationsQuery.isError && (

                            <div className="p-4 text-sm text-red-600">

                                {getErrorMessage(notificationsQuery.error)}

                                <button
                                    onClick={() => notificationsQuery.refetch()}
                                    className="block underline mt-2"
                                >
                                    Try again
                                </button>

                            </div>

                        )}


                        {notificationsQuery.isSuccess &&
                            notifications.length === 0 && (

                            <div className="p-8 text-center">

                                <Bell
                                    size={30}
                                    className="mx-auto text-slate-300"
                                />

                                <p className="mt-3 text-sm text-slate-500">
                                    No notifications yet.
                                </p>

                            </div>

                        )}


                        {notificationsQuery.isSuccess &&
                            notifications.map(notification => {

                            const isAssignment =
                                notification.type === "TICKET_ASSIGNED";

                            return (

                                <div
                                    key={notification.id}
                                    className={`flex items-start gap-3 p-4 border-b border-slate-100 ${
                                        notification.isRead
                                            ? "bg-white"
                                            : "bg-indigo-50"
                                    }`}
                                >

                                    <div className="bg-white p-2 rounded-lg text-brand-600">

                                        {isAssignment
                                            ? <Ticket size={18} />
                                            : <MessageCircle size={18} />}

                                    </div>


                                    <div className="flex-1 min-w-0">

                                        <p className="text-sm font-medium">

                                            {isAssignment
                                                ? "Ticket assigned to you"
                                                : "New message on your ticket"}

                                        </p>

                                        <p className="text-xs text-slate-500 mt-1">

                                            {new Date(notification.createdAt)
                                                .toLocaleString("en-IN")}

                                        </p>

                                        <NavLink
                                            to={`/organizations/${organizationId}/tickets/${notification.ticketId}`}
                                            onClick={() => setIsOpen(false)}
                                            className="text-brand-600 text-xs inline-block mt-2 hover:underline"
                                        >
                                            View ticket
                                        </NavLink>

                                    </div>


                                    {!notification.isRead && (

                                        <button
                                            type="button"
                                            onClick={() =>
                                                markReadMutation.mutate(
                                                    notification.id
                                                )
                                            }
                                            disabled={markReadMutation.isPending}
                                            title="Mark as read"
                                            aria-label="Mark notification as read"
                                            className="text-brand-600 p-2 hover:bg-white rounded-lg disabled:opacity-50"
                                        >
                                            <Check size={18} />
                                        </button>

                                    )}

                                </div>

                            );

                        })}

                    </div>


                    {markReadMutation.isError && (

                        <p className="p-3 text-red-600 text-xs">

                            {getErrorMessage(markReadMutation.error)}

                        </p>

                    )}


                    {pagination && pagination.totalPages > 1 && (

                        <div className="flex justify-between items-center p-3 text-xs">

                            <button
                                disabled={page === 1}
                                onClick={() => setPage(page - 1)}
                                className="border rounded-md px-3 py-2 disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <span>
                                {page} / {pagination.totalPages}
                            </span>

                            <button
                                disabled={!pagination.hasNextPage}
                                onClick={() => setPage(page + 1)}
                                className="border rounded-md px-3 py-2 disabled:opacity-40"
                            >
                                Next
                            </button>

                        </div>

                    )}

                </div>

            )}

        </div>

    );

}