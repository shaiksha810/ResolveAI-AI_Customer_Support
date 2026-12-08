import type {Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/token.utils.js";
import { AppError } from "../utils/AppError.js";


export function requireAuth(
    req: Request,
    res: Response,
    next: NextFunction
): void {

    try {

        const authorization = req.headers.authorization;
        const [scheme, token, extra] = (authorization ?? "").trim().split(/\s+/);

        if (
            scheme?.toLowerCase() !== "bearer" ||
            !token ||
            extra !== undefined
        ) {

            res.setHeader("WWW-Authenticate", "Bearer");
            throw new AppError(
                401,
                "Access token required"
            );

        }


        const payload = verifyAccessToken(token);


        req.user = {
            id: payload.sub
        };


        next();

    } catch (error) {
        res.setHeader("WWW-Authenticate", "Bearer");
        next(error);

    }

}