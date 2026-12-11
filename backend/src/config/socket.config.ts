import { Server, Socket } from "socket.io";
import type { Server as HttpServer } from "node:http";
import { logger } from "./logger.config.js";
import { config } from "./app.config.js";
import { authenticateSocket } from "../middlewares/socketAuth.middleware.js";
import type {
    AppSocketServer,
    ClientToServerEvents,
    ServerToClientEvents,
    InterServerEvents,
    SocketData
} from "../types/socket.types.js";

import { userRoom, registerRoomHandlers } from "../sockets/room.handlers.js";
import { initializeSocketAdapter } from "./socket-adapter.config.js";


let io: AppSocketServer | undefined;


export async function initializeSocket(
    httpServer: HttpServer
): Promise<void> {
    io = new Server<
        ClientToServerEvents,
        ServerToClientEvents,
        InterServerEvents,
        SocketData
    >(httpServer, {

        cors: {
            origin: "http://localhost:5173"
        },

        allowRequest: (_req, callback) => {
            callback(null, config.nodeEnv === "development");
        }

    });

    await initializeSocketAdapter(io);

    io.use(authenticateSocket);


    io.on("connection", (socket) => {


        socket.join(userRoom(socket.data.userId));
        registerRoomHandlers(socket);

        logger.info(
            {
                socketId: socket.id,
                userId: socket.data.userId
            },
            "Authenticated socket connected"
        );


        const remainingTime = socket.data.expiresAt - Date.now();

        const expiryTimer = setTimeout(() => {
            socket.disconnect(true);
        }, Math.max(0, remainingTime));

        socket.on("disconnect", (reason) => {
            clearTimeout(expiryTimer);
            logger.info(
                {
                    socketId: socket.id,
                    userId: socket.data.userId,
                    reason
                },
                "Socket disconnected"
            );

        });

    });
    logger.info("Socket.io initialized");
}





export async function closeSocketServer(): Promise<void> {
    if (!io) return;


    await new Promise<void>((resolve, reject) => {

        io!.close((error) => {
            if (error) {
                reject(error);
                return;
            }
            resolve();
        });
    });

    io = undefined;
    logger.info("Socket.io server closed");
}



export function getSocketServer():
    AppSocketServer | undefined {
    return io;
}