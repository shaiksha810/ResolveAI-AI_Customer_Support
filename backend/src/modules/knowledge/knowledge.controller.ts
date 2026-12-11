import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../utils/AppError.js";
import { successResponse, paginatedResponse } from "../../utils/apiResponse.js";
import {
    uploadKnowledgeService,
    getKnowledgeDocumentsService,
    processKnowledgeService,
    deleteKnowledgeService
} from "./knowledge.service.js";

import { generateKnowledgeAnswer } from "./knowledge.rag.js";


export async function uploadKnowledgeController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        const tenant = req.tenant;
        const userId = req.user?.id;

        if (!userId) {
            throw new AppError(401, "Unauthorized");
        }

        if (!tenant) {
            throw new AppError(403, "Tenant required");
        }

        if (!req.file) {
            throw new AppError(400, "PDF file is required");
        }


        const { title } = res.locals.validated.body;


        const document = await uploadKnowledgeService(
            tenant.organizationId,
            userId,
            title,
            req.file
        );


        res.status(201).json(
            successResponse(
                "Document uploaded successfully",
                document
            )
        );

    } catch (error) {
        next(error);
    }

}


export async function getKnowledgeDocumentsController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        const tenant = req.tenant;

        if (!tenant) {
            throw new AppError(403, "Tenant required");
        }

        const { page, limit } =
            res.locals.validated.query;


        const { items, totalItems } =
            await getKnowledgeDocumentsService(
                tenant.organizationId,
                page,
                limit
            );


        res.setHeader("Cache-Control", "no-store");

        res.status(200).json(
            paginatedResponse(
                "Documents fetched successfully",
                items,
                page,
                limit,
                totalItems
            )
        );

    } catch (error) {
        next(error);
    }

}




export async function processKnowledgeController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        if (!req.tenant) {
            throw new AppError(403, "Tenant required");
        }

        const { documentId } =
            res.locals.validated.params;


        await processKnowledgeService(
            req.tenant.organizationId,
            documentId
        );


        res.status(202).json(
            successResponse(
                "Document queued for processing",
                null
            )
        );

    } catch (error) {

        next(error);

    }

}





export async function askKnowledgeController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        if (!req.tenant) {
            throw new AppError(403, "Tenant required");
        }


        const { question } =
            res.locals.validated.body;


        const result = await generateKnowledgeAnswer(
            req.tenant.organizationId,
            question
        );


        res.setHeader("Cache-Control", "no-store");

        res.status(200).json(
            successResponse(
                "AI answer generated successfully",
                result
            )
        );
    } catch (error) {
        next(error);
    }

}






export async function deleteKnowledgeController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {

    try {

        if (!req.tenant) {
            throw new AppError(403, "Tenant required");
        }

        const { documentId } =
            res.locals.validated.params;

        await deleteKnowledgeService(
            req.tenant.organizationId,
            documentId
        );

        res.status(200).json(
            successResponse(
                "Document deleted successfully",
                null
            )
        );

    } catch (error) {
        next(error);
    }

}