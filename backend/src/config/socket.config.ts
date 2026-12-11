import { Server } from "socket.io";

import type { Server as HttpServer } from "node:http";

import { logger } from "./logger.config.js";

import { config } from "./app.config.js";

import {
    authenticateSocket
} from "../middlewares/socketAuth.middleware.js";

import type {

    AppSocketServer,
    ClientToServerEvents,
    ServerToClientEvents,
    InterServerEvents,
    SocketData

} from "../types/socket.types.js";

import {

    userRoom,
    registerRoomHandlers

} from "../sockets/room.handlers.js";

import {
    initializeSocketAdapter
} from "./socket-adapter.config.js";


let io: AppSocketServer | undefined;


// Initialize Socket.io

export async function initializeSocket(
    httpServer: HttpServer
): Promise<void> {


    const allowedOrigins = [config.appOrigin];


    if (config.nodeEnv !== "production") {

        allowedOrigins.push(
            "http://localhost:5173",
            "http://127.0.0.1:5173"
        );

    }


    io = new Server<

        ClientToServerEvents,
        ServerToClientEvents,
        InterServerEvents,
        SocketData

    >(httpServer, {

        cors: {

            origin: allowedOrigins

        },


        allowRequest: (req, callback) => {

            const origin = req.headers.origin;


            const isAllowed =
                !origin ||
                allowedOrigins.includes(origin);


            callback(null, isAllowed);

        }

    });


    await initializeSocketAdapter(io);


    // Authenticate socket connections

    io.use(authenticateSocket);


    io.on("connection", socket => {


        socket.join(
            userRoom(socket.data.userId)
        );


        registerRoomHandlers(socket);


        logger.info(

            {
                socketId: socket.id,
                userId: socket.data.userId
            },

            "Authenticated socket connected"

        );


        // Disconnect socket when access token expires

        const remainingTime =
            socket.data.expiresAt - Date.now();


        const expiryTimer = setTimeout(() => {

            socket.disconnect(true);

        }, Math.max(0, remainingTime));


        socket.on("disconnect", reason => {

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


    logger.info(

        { allowedOrigins },

        "Socket.io initialized"

    );

}


// Close Socket.io server

export async function closeSocketServer(): Promise<void> {

    const currentIo = io;


    if (!currentIo) return;


    await new Promise<void>((resolve, reject) => {

        currentIo.close(error => {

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


// Get initialized Socket.io server

export function getSocketServer():
    AppSocketServer | undefined {

    return io;

}