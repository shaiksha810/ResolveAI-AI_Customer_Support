import { Worker, UnrecoverableError } from "bullmq";
import { Redis } from "ioredis";
import { z } from "zod";
import { config } from "../config/app.config.js";
import { logger } from "../config/logger.config.js";
import { connectDB, disconnectDB } from "../config/db.config.js";
import { findTicketForAssignment, updateTicketCategory as persistTicketCategory } from "../modules/tickets/ticket.repository.js";
import { findActiveOrganization } from "../modules/organizations/organization.repository.js";
import { TICKET_QUEUE_NAME } from "../queues/ticket-job.types.js";
import type { TicketJobData } from "../queues/ticket-job.types.js";
import type { TicketCategory } from "../modules/tickets/ticket.types.js";
import { classifyTicket } from "../modules/ai/ticket-classifier.js";


const jobDataSchema = z.object({

    organizationId: z.string().regex(/^[a-fA-F0-9]{24}$/),
    ticketId: z.string() .regex(/^[a-fA-F0-9]{24}$/)

});


async function startWorker() {

    await connectDB();


    const connection = new Redis(config.redisUrl, {
        maxRetriesPerRequest: null
    });


    connection.on("error", () => {
        logger.warn("Worker Redis connection error");
    });


    const worker = new Worker<TicketJobData>(

        TICKET_QUEUE_NAME,
        async (job) => {
            const result = jobDataSchema.safeParse(job.data);
            if (
                !result.success ||
                job.name !== "classify-ticket"
            ) {
                throw new UnrecoverableError("Invalid ticket job");
            }

            const { organizationId, ticketId } = result.data;

            const organization = await findActiveOrganization(organizationId);

            if (!organization) {
                return { skipped: true };
            }


            const ticket = await findTicketForAssignment(
                organizationId,
                ticketId
            );


            if (!ticket || ticket.category != null) {
                return { skipped: true };
            }


            const category = await classifyTicket(
                ticket.subject,
                ticket.description
            );


            const update = await updateTicketCategory(
                organizationId,
                ticketId,
                category
            );


            return {
                ticketId,
                category,
                updated: update.modifiedCount === 1
            };

        },

        {
            // BullMQ may resolve a separate ioredis version, so bridge the
            // structurally compatible client across the duplicate types.
            connection: connection as never,
            concurrency: 2
        }

    );


    worker.on("completed", (job, result) => {
        logger.info(
            { jobId: job.id, result },
            "Ticket classification job completed"
        );
    });

    worker.on("failed", (job) => {
        logger.error(
            {
                jobId: job?.id,
                attemptsMade: job?.attemptsMade
            },
            "Classification attempt failed"
        );
    });

    worker.on("error", (error) => {
        logger.error(
            { errorName: error.name },
            "Worker error"
        );

    });

    logger.info("Ticket worker started");

    let isShuttingDown = false;

    async function shutdown() {
        if (isShuttingDown) return;
        isShuttingDown = true;
        try {
            await worker.close();
        } finally {
            connection.disconnect();
            await disconnectDB();
        }
    }


    process.once("SIGINT", () => {
        shutdown().catch(() => process.exit(1));
    });

    process.once("SIGTERM", () => {
        shutdown().catch(() => process.exit(1));
    });

}


startWorker().catch(async () => {
    logger.fatal("Worker startup failed");
    try {
        await disconnectDB();
    } finally {
        process.exit(1);
    }
});

function updateTicketCategory(
    organizationId: string,
    ticketId: string,
    category: TicketCategory
) {
    return persistTicketCategory(organizationId, ticketId, category);
}
