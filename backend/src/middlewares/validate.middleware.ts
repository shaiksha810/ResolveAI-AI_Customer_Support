import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { AppError } from "../utils/AppError.js";

export function validate(schema: ZodType): RequestHandler {

    return (req, res, next) => {

        const result = schema.safeParse({
            body: req.body,
            params: req.params,
            query: req.query
        });

        if (!result.success) {

            const issue = result.error.issues[0];

            const message = issue
                ? `${issue.path.join(".")}: ${issue.message}`
                : "Invalid request data";

            next(new AppError(400, message));

            return;
        }

        res.locals.validated = result.data;

        next();

    };

}