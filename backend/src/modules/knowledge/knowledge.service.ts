import { AppError } from "../../utils/AppError.js";
import { savePDF, deletePDF } from "./knowledge.storage.js";
import { createKnowledgeDocument, findKnowledgeDocuments } from "./knowledge.repository.js";
import { enqueueKnowledgeIngestion } from "../../queues/knowledge.queue.js";
import { logger } from "../../config/logger.config.js";
import { findKnowledgeDocumentById, markKnowledgeDeleting, deleteKnowledgeDocument } from "./knowledge.repository.js";
import { getKnowledgeIndex } from "../../config/pinecone.config.js";


export async function uploadKnowledgeService(
    organizationId: string,
    userId: string,
    title: string,
    file: Express.Multer.File
) {

    const signature = file.buffer
        .subarray(0, 5)
        .toString("ascii");

    if (signature !== "%PDF-") {
        throw new AppError(400, "Invalid PDF file");
    }


    const storageKey = await savePDF(file.buffer);


    try {

        const document = await createKnowledgeDocument({

            organizationId,

            uploadedBy: userId,

            title,

            originalName: file.originalname,

            storageKey

        });


        try {

    await enqueueKnowledgeIngestion({

        organizationId,

        documentId: document._id.toString()

    });

} catch {

    logger.warn(
        { documentId: document._id.toString() },
        "Knowledge ingestion could not be queued"
    );

}


        return {

            id: document._id.toString(),

            title: document.title,

            originalName: document.originalName,

            status: document.status,

            chunkCount: document.chunkCount,

            createdAt: document.createdAt

        };

    } catch (error) {

        await deletePDF(storageKey).catch(() => {});

        throw error;

    }

}


export async function getKnowledgeDocumentsService(
    organizationId: string,
    page: number,
    limit: number
) {

    const { documents, totalItems } =
        await findKnowledgeDocuments(
            organizationId,
            page,
            limit
        );


    const items = documents.map(document => ({

        id: document._id.toString(),

        title: document.title,

        originalName: document.originalName,

        status: document.status,

        chunkCount: document.chunkCount,

        createdAt: document.createdAt

    }));


    return {
        items,
        totalItems
    };

}




export async function processKnowledgeService(
    organizationId: string,
    documentId: string
): Promise<void> {

    const document = await findKnowledgeDocumentById(
        organizationId,
        documentId
    );

    if (!document) {

        throw new AppError(404, "Document not found");

    }


    if (
        document.status !== "PENDING" &&
        document.status !== "FAILED"
    ) {

        throw new AppError(
            409,
            "Document cannot be queued in its current status"
        );

    }


    try {

        await enqueueKnowledgeIngestion({
            organizationId,
            documentId
        });

    } catch {

        throw new AppError(
            503,
            "Document processing service unavailable"
        );

    }

}







export async function deleteKnowledgeService(
    organizationId: string,
    documentId: string
): Promise<void> {

    const document = await markKnowledgeDeleting(
        organizationId,
        documentId
    );

    if (!document) {

        const existing = await findKnowledgeDocumentById(
            organizationId,
            documentId
        );

        if (!existing) {
            throw new AppError(404, "Document not found");
        }

        throw new AppError(
            409,
            "Document is currently processing"
        );
    }


    try {

        const index = getKnowledgeIndex(
            organizationId
        );

        await index.documents.delete({
            filter: {
                documentId: {
                    $eq: document._id.toString()
                }
            }
        });


        await deletePDF(document.storageKey);


        await deleteKnowledgeDocument(
            organizationId,
            documentId
        );

    } catch (error) {

        logger.error(
            { error, documentId },
            "Knowledge deletion failed"
        );

        throw new AppError(
            503,
            "Document deletion failed. Please retry."
        );

    }

}