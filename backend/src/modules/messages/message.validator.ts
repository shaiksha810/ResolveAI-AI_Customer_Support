import { z } from "zod";


export const sendMessageSchema = z.object({
    params: z.object({
        ticketId: z.string()
            .regex(/^[a-fA-F0-9]{24}$/)
    }),

    body: z.object({
        content: z.string()
            .trim()
            .min(1)
            .max(5000)
    }).strict()
});


export const listMessagesSchema = z.object({
    params: z.object({
        ticketId: z.string()
            .regex(/^[a-fA-F0-9]{24}$/)
    }),

    query: z.object({
        page: z.coerce.number()
            .int()
            .min(1)
            .max(10000)
            .default(1),

        limit: z.coerce.number()
            .int()
            .min(1)
            .max(100)
            .default(20)

    }).strict()

});


export type SendMessageInput = z.infer<typeof sendMessageSchema>["body"];
export type ListMessagesQuery = z.infer<typeof listMessagesSchema>["query"];