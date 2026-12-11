import type { Server, Socket } from "socket.io";


export type SocketData = {
    userId: string;
    expiresAt: number;
};


export type RoomRequest =
    | {
        type: "organization";
        organizationId: string;
    }
    | {
        type: "ticket";
        organizationId: string;
        ticketId: string;
    };


export type RoomResult =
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


export type ClientToServerEvents = {

    "room:join": (data: RoomRequest) => void;

    "room:leave": (data: RoomRequest) => void;

};

export type ServerToClientEvents = {
    "notification:created": () => void;
    "room:result": (data: RoomResult) => void;
    "message:created": (data: MessageCreatedEvent) => void;
    "ticket:assigned": (data: TicketUpdatedEvent) => void;
    "ticket:status-updated": (data: TicketUpdatedEvent) => void;
    "ticket:priority-updated": (data: TicketUpdatedEvent) => void;
};


export type InterServerEvents = Record<never, never>;


export type AppSocket = Socket<
    ClientToServerEvents,
    ServerToClientEvents,
    InterServerEvents,
    SocketData
>;


export type AppSocketServer = Server<
    ClientToServerEvents,
    ServerToClientEvents,
    InterServerEvents,
    SocketData
>;

export type MessageCreatedEvent = {
    organizationId: string;
    ticketId: string;
    messageId: string;
};




export type TicketUpdatedEvent = {
    organizationId: string;
    ticketId: string;
};


export type TicketUpdateEventName =
    | "ticket:assigned"
    | "ticket:status-updated"
    | "ticket:priority-updated";