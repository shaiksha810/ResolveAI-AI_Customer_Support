import type { AppSocket } from "../types/socket.types.js";

import { verifyAccessToken } from "../utils/token.utils.js";

import { findUserById } from "../modules/users/user.repository.js";


export async function authenticateSocket(
    socket: AppSocket,
    next: (error?: Error) => void
): Promise<void> {

    try {

        const authToken = socket.handshake.auth.token;
        const authorization = socket.handshake.headers.authorization;


        const token =
            typeof authToken === "string"
                ? authToken
                : authorization?.match(/^Bearer\s+(\S+)$/i)?.[1];


        if (!token) {
            return next(new Error("Access token required"));
        }

        const payload = verifyAccessToken(token);


        if (
            !payload ||
            typeof payload.sub !== "string" ||
            !("exp" in payload) ||
            typeof payload.exp !== "number"
        ) {
            return next(new Error("Invalid access token"));
        }

        const user = await findUserById(payload.sub);

        if (!user || !user.isActive) {
            return next(new Error("User access denied"));
        }

        socket.data.userId = user._id.toString();
        socket.data.expiresAt = payload.exp * 1000;
        next();
    } catch {
        next(new Error("Socket authentication failed"));
    }
}