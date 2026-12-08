import { randomBytes, createHash } from "node:crypto";
import jwt from "jsonwebtoken";
import { config } from "../config/app.config.js";
import { AppError } from "./AppError.js";
import { accessTokenPayloadSchema } from "../modules/auth/auth.types.js";
import type { AccessTokenPayload } from "../modules/auth/auth.types.js";


// 1. Generate access token
export function generateAccessToken( userId: string ): string {

    return jwt.sign(
        {
            tokenType: "access"
        },
        config.jwtAccessSecret,
        {
            algorithm: "HS256",
            subject: userId,
            expiresIn: config.jwtAccessExpiresIn,
            issuer: "resolveai",
            audience: "resolveai-api"
        }
    );

}


// 2. Verify access token
export function verifyAccessToken(token: string): AccessTokenPayload {

    try {

        const decoded = jwt.verify(
            token,
            config.jwtAccessSecret,
            {
                algorithms: ["HS256"],
                issuer: "resolveai",
                audience: "resolveai-api"
            }
        );

        return accessTokenPayloadSchema.parse(decoded);

    } catch {

        throw new AppError(
            401,
            "Invalid or expired access token"
        );

    }

}


// 3. Generate refresh token (existing)
export function generateRefreshToken(): string {
    return randomBytes(32).toString("hex");
}


// 4. Hash refresh token (existing)
export function hashToken(token: string): string {
    return createHash("sha256")
        .update(token)
        .digest("hex");
}


// 5. Session expiration (existing)

export function getSessionExpiry(): Date {
    return new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
    );
}