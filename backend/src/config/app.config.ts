import "dotenv/config";
import { z } from "zod";


const envSchema = z.object({
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    MONGODB_URI: z.string().trim().regex(/^mongodb(\+srv)?:\/\/\S+$/),
    JWT_ACCESS_SECRET: z.string().regex(/^[a-fA-F0-9]{64}$/),
    JWT_ACCESS_EXPIRES_IN: z.coerce.number().int().positive().default(900)
})

const result = envSchema.safeParse(process.env);
// parse()	                                                safeParse()
// Valid data return karta hai	                              Result object return karta hai
// Invalid data par error throw karta hai	                  Invalid data par success: false return karta hai
// Error handling ke liye try/catch use kar sakte hain	      Result ko if condition se check kar sakte hain
// {
//     success: true,
//     data: "Rahul"
// }


if (!result.success) {
    console.error("Invalid environment configuration:");
    result.error.issues.forEach((issue) => {
        console.error(
            `${issue.path.join(".")}: ${issue.code}`
        );
    });
    throw new Error("Environment validation failed");
}


const env = result.data;

export const config = {
    port: env.PORT,
    nodeEnv: env.NODE_ENV,
    mongodbUri: env.MONGODB_URI,
    jwtAccessSecret: env.JWT_ACCESS_SECRET,
    jwtAccessExpiresIn: env.JWT_ACCESS_EXPIRES_IN
};


// Future mein configuration mein following values manage hongi:

// Configuration        	Purpose
// --------------------------------------------
// PORT	                    HTTP server port
// MONGODB_URI	            Database connection
// JWT_ACCESS_SECRET	    Access token signing
// JWT_REFRESH_SECRET	    Refresh token signing
// NODE_ENV	                Application environment
// REDIS_URL	            Redis connection