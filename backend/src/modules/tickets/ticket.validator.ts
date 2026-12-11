import { z } from "zod";
import { TICKET_PRIORITIES, TICKET_STATUSES } from "./ticket.types.js";


export const createTicketSchema = z.object({
    body: z.object({
        subject: z.string()
            .trim()
            .min(5)
            .max(200),
        description: z.string()
            .trim()
            .min(10)
            .max(10000),
        priority: z.enum(TICKET_PRIORITIES)
            .default("MEDIUM")
    }).strict()
});




export const listTicketsSchema = z.object({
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
            .default(10),

        status: z.enum(TICKET_STATUSES)
            .optional(),

        priority: z.enum(TICKET_PRIORITIES)
            .optional(),

        search: z.string()
            .trim()
            .min(1)
            .max(100)
            .optional()

    }).strict()

});


export const getTicketSchema = z.object({
    params: z.object({
        ticketId: z.string()
            .regex(/^[a-fA-F0-9]{24}$/)
    })

});


export const assignTicketSchema = z.object({
    params: z.object({
        ticketId: z.string()
            .regex(/^[a-fA-F0-9]{24}$/)

    }),

    body: z.object({
        agentId: z.string()
            .regex(/^[a-fA-F0-9]{24}$/)

    }).strict()

});



export const updateTicketStatusSchema = z.object({
    params: z.object({
        ticketId: z.string()
            .regex(/^[a-fA-F0-9]{24}$/)

    }),
    body: z.object({
        status: z.enum(TICKET_STATUSES)
    }).strict()

});



export const updateTicketPrioritySchema = z.object({
    params: z.object({
        ticketId: z.string()
            .regex(/^[a-fA-F0-9]{24}$/)

    }),
    body: z.object({
        priority: z.enum(TICKET_PRIORITIES)
    }).strict()
});


export type UpdateTicketPriorityInput = z.infer<typeof updateTicketPrioritySchema>["body"];
export type UpdateTicketStatusInput = z.infer<typeof updateTicketStatusSchema>["body"];
export type AssignTicketInput = z.infer<typeof assignTicketSchema>["body"];
export type ListTicketsQuery = z.infer<typeof listTicketsSchema>["query"];
export type CreateTicketInput = z.infer<typeof createTicketSchema>["body"];