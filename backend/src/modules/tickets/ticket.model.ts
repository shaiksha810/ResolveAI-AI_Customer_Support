import { Schema, model } from "mongoose";
import type { InferSchemaType } from "mongoose";
import { TICKET_STATUSES, TICKET_PRIORITIES, TICKET_CATEGORIES } from "./ticket.types.js";

const ticketSchema = new Schema(
    {
        subject: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 10000
        },

        organizationId: {
            type: Schema.Types.ObjectId,
            ref: "Organization",
            required: true
        },

        customerId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        assignedTo: {
            type: Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        status: {
            type: String,
            enum: TICKET_STATUSES,
            default: "OPEN",
            required: true
        },

        priority: {
            type: String,
            enum: TICKET_PRIORITIES,
            default: "MEDIUM",
            required: true
        },
        category: {
        type: String,
        enum: TICKET_CATEGORIES,
        default: null
        },
    },
    {
        timestamps: true,

        virtuals: {
            isAssigned: {
                get(): boolean {
                    return this.assignedTo != null;
                }
            },

            isClosed: {
                get(): boolean {
                    return this.status === "CLOSED";
                }
            }
        },

        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

ticketSchema.index({
    organizationId: 1,
    createdAt: -1,
    _id: -1     
});

ticketSchema.index({
    organizationId: 1,
    status: 1,
    createdAt: -1,
    _id: -1
});

ticketSchema.index({
    organizationId: 1,
    assignedTo: 1,
    createdAt: -1,
    _id: -1
});

ticketSchema.index({
    organizationId: 1,
    customerId: 1,
    createdAt: -1,
    _id: -1
});

export type TicketData = InferSchemaType<typeof ticketSchema>;
const Ticket = model("Ticket", ticketSchema);
export type TicketDocument = ReturnType<typeof Ticket.hydrate>;
export default Ticket;