import type { Request, Response, NextFunction } from "express";
import type { RegisterInput } from "./auth.validator.js";
import type { LoginInput } from "./auth.validator.js";
import { successResponse } from "../../utils/apiResponse.js";
import { config } from "../../config/app.config.js";
import { 
    getCurrentUser,
    refreshUser, 
    loginUser, 
    registerUser, 
    logoutUser, 
    logoutAllDevices } from "./auth.service.js";
import { AppError } from "../../utils/AppError.js";



function setRefreshCookie(res: Response, token: string, expiresAt: Date): void {
    res.cookie("refreshToken", token, {
        httpOnly: true,
        secure: config.nodeEnv === "production",
        sameSite: "lax",
        expires: expiresAt,
        path: "/api/auth"
    });
}

function clearRefreshCookie(res: Response): void {
    res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: config.nodeEnv === "production",
        sameSite: "lax",
        path: "/api/auth"
    });
}


export async function registerController(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const input: RegisterInput = res.locals.validated.body;
        const user = await registerUser(input);

        res.status(201).json(
            successResponse(
                "User registered successfully",
                user
            )
        );
    } catch (error) {
        next(error);
    }
}


export async function loginController(req: Request, res: Response, next: NextFunction): Promise<void> {

    try {
        const input: LoginInput = res.locals.validated.body;
        const result = await loginUser(input);

        setRefreshCookie(
            res,
            result.refreshToken,
            result.expiresAt
        );

        res.setHeader("Cache-Control", "no-store");
        res.status(200).json(
            successResponse("Login successful", {
                user: result.user,
                accessToken: result.accessToken
            })
        );

    } catch (error) {
        next(error);
    }
}



export async function refreshController(req: Request, res: Response, next: NextFunction): Promise<void> {

    try {
        res.setHeader("Cache-Control", "no-store");
        const refreshToken: unknown = req.cookies?.refreshToken;

        if (typeof refreshToken !== "string" || !/^[a-f0-9]{64}$/.test(refreshToken)) {
            throw new AppError(
                401,
                "Invalid or missing refresh token"
            );
        }

        const result = await refreshUser(refreshToken);
        setRefreshCookie(
            res,
            result.refreshToken,
            result.expiresAt
        );

        res.status(200).json(
            successResponse(
                "Token refreshed successfully",
                {
                    accessToken: result.accessToken
                }
            )
        );
    } catch (error) {
        next(error);
    }
}


export async function logoutController(req: Request,res: Response,next: NextFunction): Promise<void> {
    try {
        const refreshToken: unknown = req.cookies?.refreshToken;
        if (typeof refreshToken === "string" && /^[a-f0-9]{64}$/.test(refreshToken)) {
            await logoutUser(refreshToken);
        }
        clearRefreshCookie(res);
        res.setHeader("Cache-Control", "no-store");
        res.status(200).json(
            successResponse("Logout successful", null)
        );
    } catch (error) {
        next(error);
    }
}



export async function logoutAllController(req: Request,res: Response,next: NextFunction): Promise<void> {
    try {
        const userId = req.user?.id;
        if (!userId) {
            throw new AppError(401, "Unauthorized");
        }
        await logoutAllDevices(userId);
        clearRefreshCookie(res);
        res.setHeader("Cache-Control", "no-store");
        res.status(200).json(
            successResponse(
                "Logged out from all devices",
                null
            )
        );
    } catch (error) {
        next(error);
    }
}


export async function getMeController(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const userId = req.user?.id;
        if (!userId) {
            throw new AppError(401, "Unauthorized");
        }
        const user = await getCurrentUser(userId);
        res.setHeader("Cache-Control", "no-store");
        res.status(200).json(
            successResponse(
                "User profile fetched successfully",
                user
            )
        );
    } catch (error) {
        next(error);
    }
}