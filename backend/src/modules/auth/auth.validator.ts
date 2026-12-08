import { z } from "zod";

export const registerSchema = z.object({

    body: z.object({

        name: z.string()
            .trim()
            .min(2)
            .max(100),

        email: z.string()
            .trim()
            .toLowerCase()
            .email()
            .max(254),

        password: z.string()
            .min(15)
            .max(128)

    }).strict()

});


export type RegisterInput = z.infer<typeof registerSchema>["body"];



export const loginSchema = z.object({

    body: z.object({

        email: z.string()
            .trim()
            .toLowerCase()
            .email()
            .max(254),

        password: z.string()
            .min(1)
            .max(128)

    }).strict()

});


export type LoginInput = z.infer<typeof loginSchema>["body"];