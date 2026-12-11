import "dotenv/config";
import { z } from "zod";


const envSchema = z.object({

    PORT: z.coerce.number().int().min(1).max(65535).default(3000),

    NODE_ENV: z.enum([
        "development",
        "test",
        "production"
    ]).default("development"),

    APP_ORIGIN: z.string().trim().url().optional(),

    RENDER_EXTERNAL_URL: z.string().trim().optional(),

    MONGODB_URI: z.string().trim().regex(/^mongodb(\+srv)?:\/\/\S+$/),

    JWT_ACCESS_SECRET: z.string().regex(/^[a-fA-F0-9]{64}$/),

    JWT_ACCESS_EXPIRES_IN: z.coerce.number().int().positive().default(900),

    REDIS_URL: z.string().trim().url().regex(/^rediss?:\/\//),

    PINECONE_API_KEY: z.string().trim().min(1),

    PINECONE_INDEX_NAME: z.string().trim().min(1),

    PINECONE_INDEX_HOST: z.string().trim().min(1),

    GROQ_API_KEY: z.string().trim().min(1),

    GROQ_MODEL: z.string().trim().min(1),

});


const result = envSchema.safeParse(process.env);


if (!result.success) {

    console.error("Invalid environment configuration:");

    result.error.issues.forEach(issue => {

        console.error(
            `${issue.path.join(".")}: ${issue.code}`
        );

    });

    throw new Error("Environment validation failed");

}


const env = result.data;


const originValue =
    env.APP_ORIGIN ||
    env.RENDER_EXTERNAL_URL ||
    (
        env.NODE_ENV !== "production"
            ? "http://localhost:5173"
            : undefined
    );


if (!originValue) {

    throw new Error(
        "Application origin is required in production"
    );

}


const applicationUrl = new URL(originValue);


if (
    !["http:", "https:"].includes(applicationUrl.protocol) ||
    (
        env.NODE_ENV === "production" &&
        applicationUrl.protocol !== "https:"
    )
) {

    throw new Error("Invalid application origin");

}


export const config = {

    port: env.PORT,

    nodeEnv: env.NODE_ENV,

    appOrigin: applicationUrl.origin,

    mongodbUri: env.MONGODB_URI,

    jwtAccessSecret: env.JWT_ACCESS_SECRET,

    jwtAccessExpiresIn: env.JWT_ACCESS_EXPIRES_IN,

    redisUrl: env.REDIS_URL,

    pineconeApiKey: env.PINECONE_API_KEY,

    pineconeIndexName: env.PINECONE_INDEX_NAME,

    pineconeIndexHost: env.PINECONE_INDEX_HOST,

    groqApiKey: env.GROQ_API_KEY,

    groqModel: env.GROQ_MODEL

};