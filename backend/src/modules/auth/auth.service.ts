import { findByEmail, createUser } from "../users/user.repository.js";
import type { RegisterInput } from "./auth.validator.js";
import { AppError } from "../../utils/AppError.js";
import { findByEmailWithPassword } from "../users/user.repository.js";
import { createSession } from "../sessions/session.repository.js";
import type { LoginInput } from "./auth.validator.js";
import { generateAccessToken, generateRefreshToken, hashToken, getSessionExpiry } from "../../utils/token.utils.js";
import {findActiveSession,rotateSessionToken} from "../sessions/session.repository.js";
import {findUserById} from "../users/user.repository.js";
import {deleteSession,deleteAllUserSessions} from "../sessions/session.repository.js";


export async function registerUser(input: RegisterInput) {
    const existingUser = await findByEmail(input.email);
    if (existingUser) {
        throw new AppError(
            409,
            "Email already registered"
        );
    }
    const user = await createUser(input);
    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        createdAt: user.createdAt
    };
}



export async function loginUser(input: LoginInput) {

    // 1. Find user
    const user = await findByEmailWithPassword(input.email);


    // 2. Check user availability
    if (!user || !user.isActive) {
        throw new AppError(401, "Invalid credentials");
    }


    // 3. Verify password
    const isPasswordValid = await user.comparePassword(input.password);
    if (!isPasswordValid) {
        throw new AppError(401, "Invalid credentials");
    }


    // 4. Generate tokens
    const accessToken = generateAccessToken(
        user._id.toString()
    );
    const refreshToken = generateRefreshToken();
    const expiresAt = getSessionExpiry();


    // 5. Store session
    await createSession({
        userId: user._id,
        tokenHash: hashToken(refreshToken),
        expiresAt
    });


    // 6. Return login result
    return {
        user: {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            avatar: user.avatar
        },
        accessToken,
        refreshToken,
        expiresAt
    };

}



export async function refreshUser(refreshToken: string) {

    // 1. Hash the incoming refresh token
    const oldTokenHash = hashToken(refreshToken);

    // 2. Find active session
    const session = await findActiveSession(oldTokenHash);
    if (!session) {
        throw new AppError(
            401,
            "Invalid or expired refresh token"
        );
    }

    // 3. Verify user account
    const user = await findUserById(session.userId);
    if (!user || !user.isActive) {
        throw new AppError(401, "Invalid session");
    }

    // 4. Generate new tokens
    const accessToken = generateAccessToken(
        user._id.toString()
    );
    const newRefreshToken = generateRefreshToken();
    const newTokenHash = hashToken(newRefreshToken);

    // 5. Atomically rotate refresh token
    const updatedSession = await rotateSessionToken(
        oldTokenHash,
        newTokenHash
    );

    if (!updatedSession) {
        throw new AppError(
            401,
            "Invalid or expired refresh token"
        );
    }

    // 6. Return new tokens
    return {
        accessToken,
        refreshToken: newRefreshToken,
        expiresAt: updatedSession.expiresAt
    };

}




export async function logoutUser(refreshToken: string): Promise<void> {
    const tokenHash = hashToken(refreshToken);
    await deleteSession(tokenHash);
}

export async function logoutAllDevices(userId: string): Promise<void> {
    await deleteAllUserSessions(userId);
}



export async function getCurrentUser(userId: string) {
    const user = await findUserById(userId);
    if (!user || !user.isActive) {
        throw new AppError(401, "Invalid user account");
    }
    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        avatar: user.avatar ?? null,
        createdAt: user.createdAt
    }
}