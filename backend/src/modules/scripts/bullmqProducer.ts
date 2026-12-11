import { Queue } from "bullmq";
import { config } from "../../config/app.config.js";


const redisUrl = new URL(config.redisUrl);
const connection = {
    host: redisUrl.hostname,
    port: Number(redisUrl.port || (redisUrl.protocol === "rediss:" ? 6380 : 6379)),
    username: redisUrl.username ? decodeURIComponent(redisUrl.username) : undefined,
    password: redisUrl.password ? decodeURIComponent(redisUrl.password) : undefined,
    db: redisUrl.pathname.length > 1 ? Number(redisUrl.pathname.slice(1)) : 0,
    ...(redisUrl.protocol === "rediss:" ? { tls: {} } : {}),
    maxRetriesPerRequest: 1
};


const ticketQueue = new Queue("ticket-classification", {

    connection,

    defaultJobOptions: {
        removeOnComplete: 100,
        removeOnFail: 500
    }

});


async function addJobs() {

    try {

        const lowJob = await ticketQueue.add(
            "classify-ticket",
            {
                ticketId: "101",
                subject: "General query"
            },
            {
                jobId: "classify-101",
                priority: 4
            }
        );


        const urgentJob = await ticketQueue.add(
            "classify-ticket",
            {
                ticketId: "102",
                subject: "Payment system down"
            },
            {
                jobId: "classify-102",
                priority: 1
            }
        );


        const delayedJob = await ticketQueue.add(
            "classify-ticket",
            {
                ticketId: "103",
                subject: "Refund issue"
            },
            {
                jobId: "classify-103",
                priority: 3,
                delay: 10000
            }
        );


        console.log("Job IDs:", [
            lowJob.id,
            urgentJob.id,
            delayedJob.id
        ]);


        const counts = await ticketQueue.getJobCounts(
            "waiting",
            "prioritized",
            "active",
            "delayed",
            "completed",
            "failed"
        );

        console.log("Queue counts:", counts);

    } finally {
        await ticketQueue.close();
    }

}


addJobs().catch(console.error);