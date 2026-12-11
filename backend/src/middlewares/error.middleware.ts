import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { AppError } from "../utils/AppError.js";
import { errorResponse } from "../utils/apiResponse.js";
import { MulterError } from "multer";


export function errorHandler(error: unknown, req: Request, res: Response, next: NextFunction): void {

    if (process.env.NODE_ENV === "development") {
    console.error(error);
    }

    if (res.headersSent) {
        next(error);
        return;
    }

    if (error instanceof MulterError) {

    const statusCode =
        error.code === "LIMIT_FILE_SIZE" ? 413 : 400;

    res.status(statusCode).json({
        success: false,
        message: error.message
    });

    return;

}

    let statusCode = 500;
    let message = "Internal server error";


    // Custom application errors
    if (error instanceof AppError) {

        statusCode = error.statusCode;
        message = error.message;

    }


    // Mongoose validation errors
    else if (error instanceof mongoose.Error.ValidationError) {

        statusCode = 400;
        message = "Invalid input data";

    }


    // Invalid ObjectId or casting errors
    else if (error instanceof mongoose.Error.CastError) {

        statusCode = 400;
        message = "Invalid field value";

    }


    // MongoDB duplicate key errors
    else if (
        error instanceof mongoose.mongo.MongoServerError
        && error.code === 11000
    ) {

        statusCode = 409;
        message = "Record already exists";

    }


    // Invalid JSON request body
    else if (
        error instanceof SyntaxError
        && "type" in error
        && error.type === "entity.parse.failed"
    ) {

        statusCode = 400;
        message = "Invalid JSON body";

    }


   if (statusCode >= 500) {

    req.log.error(
        {
            statusCode,

            errorName: error instanceof Error
                ? error.name
                : "UnknownError"
        },

        "Request processing failed"
    );

}

    res.status(statusCode).json(
        errorResponse(message)
    );

}