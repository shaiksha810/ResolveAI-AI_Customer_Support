import { Queue } from "bullmq";

import { redis } from "../config/redis.config.js";


export const KNOWLEDGE_QUEUE_NAME =
    "resolveai-knowledge-ingestion";


export type KnowledgeJobData = {

    organizationId: string;

    documentId: string;

};


let knowledgeQueue: Queue<KnowledgeJobData> | undefined;


export async function enqueueKnowledgeIngestion(
    data: KnowledgeJobData
): Promise<void> {

    if (redis.status !== "ready") {
        throw new Error("Redis unavailable");
    }


    const queue = knowledgeQueue ??= new Queue<
        KnowledgeJobData,
        any,
        string,
        KnowledgeJobData,
        any,
        string
    >(
            KNOWLEDGE_QUEUE_NAME,
            {
                // BullMQ may resolve a different ioredis version than the app.
                connection: redis as any,

                defaultJobOptions: {

                    attempts: 3,

                    backoff: {
                        type: "exponential",
                        delay: 2000
                    },

                    removeOnComplete: true,

                    removeOnFail: true

                }
            }
        );

    await queue.add(
        "ingest-document",
        data,
        {
            jobId: `knowledge-${data.organizationId}-${data.documentId}`
        }
    );

}


export async function closeKnowledgeQueue(): Promise<void> {

    await knowledgeQueue?.close();

    knowledgeQueue = undefined;

}