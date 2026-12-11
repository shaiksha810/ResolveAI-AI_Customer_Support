import { Worker } from "bullmq";

import { Redis } from "ioredis";

import { config } from "../config/app.config.js";

import { logger } from "../config/logger.config.js";

import {
    connectDB,
    disconnectDB
} from "../config/db.config.js";

import {
    KNOWLEDGE_QUEUE_NAME
} from "../queues/knowledge.queue.js";

import type {
    KnowledgeJobData
} from "../queues/knowledge.queue.js";

import {
    findKnowledgeDocumentById,
    claimKnowledgeProcessing,
    updateKnowledgeStatus
} from "../modules/knowledge/knowledge.repository.js";

import {
    ingestKnowledgeDocument
} from "../modules/knowledge/knowledge.ingestion.js";

import {
    findActiveOrganization
} from "../modules/organizations/organization.repository.js";


async function startWorker(): Promise<void> {

    await connectDB();


    const connection = new Redis(config.redisUrl, {

        maxRetriesPerRequest: null

    });


    const worker = new Worker<KnowledgeJobData>(

        KNOWLEDGE_QUEUE_NAME,

        async job => {

            const { organizationId, documentId } =
                job.data;


            const document = await findKnowledgeDocumentById(
                organizationId,
                documentId
            );


            if (
                !document ||
                document.status === "READY" ||
                document.status === "DELETING"
            ) {
                return;
            }


            const { title, storageKey } = document;


            try {

                const result = await claimKnowledgeProcessing(
                    organizationId,
                    documentId
                );

                if (result.matchedCount === 0) {
                    return;
                }

                const organization =
                    await findActiveOrganization(organizationId);

                if (!organization) {
                    throw new Error("Organization unavailable");
                }


                const chunkCount = await ingestKnowledgeDocument(

                    organizationId,

                    documentId,

                    document.title,

                    document.storageKey

                );


                await updateKnowledgeStatus(
                    organizationId,
                    documentId,
                    "READY",
                    chunkCount
                );

            } catch (error) {

                const finalAttempt =
                    job.attemptsMade + 1 >=
                    (job.opts.attempts ?? 1);


                if (finalAttempt) {

                    await updateKnowledgeStatus(
                        organizationId,
                        documentId,
                        "FAILED"
                    )

                }


                throw error;

            }

        },

        {
            connection: connection as any,
            concurrency: 1
        }

    );


    worker.on("completed", job => {

        logger.info(
            { jobId: job.id },
            "Knowledge ingestion completed"
        );

    });


    worker.on("failed", (job, error) => {

        logger.error(
            {
                jobId: job?.id,
                error: error.message
            },
            "Knowledge ingestion failed"
        );

    });


    worker.on("error", error => {

        logger.error(
            { error: error.message },
            "Knowledge worker error"
        );

    });


    let shuttingDown = false;


    async function shutdown() {

        if (shuttingDown) return;

        shuttingDown = true;

        try {

            await worker.close();

        } finally {

            connection.disconnect();

            await disconnectDB();

        }

    }


    process.once("SIGINT", shutdown);

    process.once("SIGTERM", shutdown);


    logger.info("Knowledge worker started");

}


startWorker().catch(error => {

    logger.error(
        { error: error.message },
        "Knowledge worker startup failed"
    );

    process.exit(1);

});