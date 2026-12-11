import { Worker } from "bullmq";
import { setTimeout } from "node:timers/promises";
import { config } from "../../config/app.config.js";


const redisUrl = new URL(config.redisUrl);
const connection = {
    host: redisUrl.hostname,
    port: Number(redisUrl.port || (redisUrl.protocol === "rediss:" ? 6380 : 6379)),
    maxRetriesPerRequest: null,
    ...(redisUrl.username ? { username: decodeURIComponent(redisUrl.username) } : {}),
    ...(redisUrl.password ? { password: decodeURIComponent(redisUrl.password) } : {}),
    ...(redisUrl.pathname.length > 1 ? { db: Number(redisUrl.pathname.slice(1)) } : {}),
    ...(redisUrl.protocol === "rediss:" ? { tls: {} } : {})
};


const worker = new Worker(

    "ticket-classification",

    async (job) => {

        console.log(
            `Worker ${process.pid} processing: ${job.id}`
        );


        // Simulate fetching ticket

        await setTimeout(1000);
        await job.updateProgress(25);


        // Simulate AI API call

        await setTimeout(1000);
        await job.updateProgress(50);


        // Simulate processing AI response

        await setTimeout(1000);
        await job.updateProgress(75);


        const result = {
            ticketId: job.data.ticketId,
            category: "PAYMENT"
        };


        await job.updateProgress(100);

        return result;

    },

    {
        connection,
        concurrency: 2
    }

);


worker.on("progress", (job, progress) => {
    console.log(`Job ${job.id}: ${progress}%`);
});


worker.on("completed", (job, result) => {
    console.log("Completed:", job.id, result);
});


worker.on("failed", (job, error) => {
    console.error("Failed:", job?.id, error.message);
});


worker.on("error", (error) => {
    console.error("Worker error:", error.message);
});


console.log("Worker started:", process.pid);


async function shutdown() {

    await worker.close();

}


process.once("SIGINT", () => {
    shutdown().catch(console.error);
});


process.once("SIGTERM", () => {
    shutdown().catch(console.error);
});