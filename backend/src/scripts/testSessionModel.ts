import { Types } from "mongoose";

import Session from "../modules/sessions/session.model.js";

import {
    generateRefreshToken,
    hashToken,
    getSessionExpiry
} from "../utils/token.utils.js";

const refreshToken = generateRefreshToken();

const tokenHash = hashToken(refreshToken);


const session = new Session({
    userId: new Types.ObjectId(),
    tokenHash,
    expiresAt: getSessionExpiry()
});


await session.validate();


console.log("Session valid:", true);


console.log(
    "Token length:",
    refreshToken.length
);


console.log(
    "Token and hash are different:",
    refreshToken !== tokenHash
);


console.log(
    "Hash verification:",
    hashToken(refreshToken) === session.tokenHash
);


console.log(
    "Session expired:",
    session.expiresAt <= new Date()
);


// Simulate an expired session

session.expiresAt = new Date(
    Date.now() - 1000
);


console.log(
    "Session expired after modification:",
    session.expiresAt <= new Date()
);