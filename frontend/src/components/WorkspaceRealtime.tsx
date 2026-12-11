import { useEffect } from "react";
import { useMatch } from "react-router";
import { io } from "socket.io-client";

import { useAppSelector } from "../app/hooks";
import { store } from "../app/store";
import { queryClient } from "../app/queryClient";

import { api } from "../lib/axios";


type TicketEvent = {
    organizationId: string;
    ticketId: string;
};


type RoomResult =
    | {
        success: true;
        action: "join" | "leave";
        room: string;
    }
    | {
        success: false;
        action: "join" | "leave";
        message: string;
    };


export default function WorkspaceRealtime({
    organizationId
}: {
    organizationId: string;
}) {

    const { user, accessToken } = useAppSelector(
        state => state.auth
    );

    const userId = user?.id;


    const match = useMatch(
        "/organizations/:organizationId/tickets/:ticketId"
    );

    const ticketId = match?.params.ticketId;


    useEffect(() => {

        if (!userId || !accessToken) {
            return;
        }

        const socket = io({
            autoConnect: false,

            auth: {
                token: accessToken
            },

            reconnection: true,

            reconnectionDelay: 1000
        });


        let active = true;
        let recoveryAttempted = false;


        // Refresh ticket queries

        function refreshTickets() {

            void queryClient.invalidateQueries({
                queryKey: [
                    "tickets",
                    userId,
                    organizationId
                ]
            });

        }


        // Refresh notification queries

        function refreshNotifications() {

            void queryClient.invalidateQueries({
                queryKey: [
                    "notifications",
                    userId
                ]
            });

        }


        // Synchronize workspace data

        function syncWorkspace() {

            refreshTickets();
            refreshNotifications();

            void queryClient.invalidateQueries({
                queryKey: [
                    "ticket-messages",
                    userId,
                    organizationId
                ]
            });

            void queryClient.invalidateQueries({
                queryKey: [
                    "organizations",
                    userId
                ]
            });

        }


        // Recover expired socket authentication

        function recoverConnection() {

            if (!active || recoveryAttempted) {
                return;
            }

            const auth = store.getState().auth;

            if (
                auth.user?.id !== userId ||
                auth.accessToken !== accessToken
            ) {
                return;
            }

            recoveryAttempted = true;

            void api.get("/auth/me")
                .then(() => {

                    const currentAuth =
                        store.getState().auth;

                    if (
                        active &&
                        currentAuth.user?.id === userId &&
                        currentAuth.accessToken === accessToken &&
                        !socket.connected
                    ) {
                        socket.connect();
                    }

                })
                .catch(() => {
                    // Existing Axios interceptor handles auth errors.
                });

        }


        // Connection established

        socket.on("connect", () => {

            if (
                ticketId &&
                /^[a-fA-F0-9]{24}$/.test(ticketId)
            ) {

                socket.emit("room:join", {
                    type: "ticket",
                    organizationId,
                    ticketId
                });

            }

            syncWorkspace();

        });


        // Room joining result

        socket.on("room:result", (result: RoomResult) => {

            if (!result.success) {

                console.warn(
                    "Ticket room access denied:",
                    result.message
                );

                return;
            }

            if (result.action === "join") {
                syncWorkspace();
            }

        });


        // New public message

        socket.on("message:created", (event: TicketEvent) => {

            if (event.organizationId !== organizationId) {
                return;
            }

            void queryClient.invalidateQueries({
                queryKey: [
                    "ticket-messages",
                    userId,
                    organizationId,
                    event.ticketId,
                    "messages"
                ]
            });

        });


        // Ticket assignment, status and priority changes

        function handleTicketUpdate(event: TicketEvent) {

            if (event.organizationId !== organizationId) {
                return;
            }

            refreshTickets();

        }


        socket.on(
            "ticket:assigned",
            handleTicketUpdate
        );

        socket.on(
            "ticket:status-updated",
            handleTicketUpdate
        );

        socket.on(
            "ticket:priority-updated",
            handleTicketUpdate
        );


        // Personal notification event

        socket.on("notification:created", () => {

            refreshNotifications();
            refreshTickets();

        });


        // Server disconnected the socket

        socket.on("disconnect", reason => {

            if (reason === "io server disconnect") {
                recoverConnection();
            }

        });


        socket.on("connect_error", () => {

            if (!socket.active) {
                recoverConnection();
            }

        });


        // Start connection after registering listeners

        socket.connect();


        // Fallback synchronization for missed events

        const syncTimer = window.setInterval(
            syncWorkspace,
            60000
        );


        // Cleanup

        return () => {

            active = false;

            window.clearInterval(syncTimer);

            socket.removeAllListeners();

            socket.disconnect();

        };

    }, [userId, accessToken, organizationId, ticketId]);


    return null;

}