import { Queue, type ConnectionOptions } from "bullmq";
import { Redis } from "ioredis";
import { config } from "../config/app.config.js";
import { logger } from "../config/logger.config.js";
import { TICKET_QUEUE_NAME } from "./ticket-job.types.js";
import type { TicketJobData } from "./ticket-job.types.js";
import Ticket from "../modules/tickets/ticket.model.js";
import type { TicketCategory } from "../modules/tickets/ticket.types.js";


const connection = new Redis(config.redisUrl, {
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    connectTimeout: 3000,
    commandTimeout: 2000
});


connection.on("error", () => {
    logger.warn("Queue Redis connection error");
});


let ticketQueue: Queue<TicketJobData> | undefined;

export async function enqueueTicketClassification(
    data: TicketJobData
): Promise<void> {

    if (connection.status !== "ready") {

        logger.warn(
            { ticketId: data.ticketId },
            "Classification skipped: Redis unavailable"
        );

        return;
    }


    try {

        if (!ticketQueue) {

            ticketQueue = new Queue<
                TicketJobData,
                any,
                string,
                TicketJobData,
                any,
                string
            >(
                TICKET_QUEUE_NAME,
                {
                    connection: connection as unknown as ConnectionOptions,

                    defaultJobOptions: {

                        attempts: 3,

                        backoff: {
                            type: "exponential",
                            delay: 2000
                        },

                        removeOnComplete: 100,

                        removeOnFail: 500

                    }
                }
            );

            ticketQueue.on("error", () => {
                logger.warn("Ticket queue error");
            });

        }

        await ticketQueue.add(
            "classify-ticket",
            data,
            {
                jobId: `classify-${data.organizationId}-${data.ticketId}`
            }
        );

        logger.info(
            { ticketId: data.ticketId },
            "Classification job enqueued"
        );

    } catch {
        logger.warn(
            { ticketId: data.ticketId },
            "Classification job enqueue failed"
        );
    }
}


export async function closeTicketQueue(): Promise<void> {
    try {
        if (ticketQueue) {
            await ticketQueue.close();
        }
    } finally {
        connection.disconnect();
    }
}






export function updateTicketCategory(
    organizationId: string,
    ticketId: string,
    category: TicketCategory
) {
    return Ticket.updateOne(
        {
            _id: ticketId,
            organizationId,
            category: null
        },

        {
            $set: {
                category
            }
        },

        {
            runValidators: true
        }

    );
}