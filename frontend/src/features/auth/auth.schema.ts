import { z } from "zod";

export const loginSchema = z.object({
    email: z.string().trim().email("Enter a valid email"),
    password: z.string().min(1, "Password is required")
});

export const registerSchema = loginSchema.extend({
    name: z.string().trim().min(2, "Enter your name"),
    password: z.string().min(15, "Minimum 15 characters required")
});


export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;