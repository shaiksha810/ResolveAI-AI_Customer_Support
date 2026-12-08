import type {
    Request,
    Response,
    NextFunction
} from "express";

import { AppError } from "../utils/AppError.js";


export function notFoundHandler(
    req: Request,
    res: Response,
    next: NextFunction
): void {

    next(new AppError(404, "Route not found"));

}