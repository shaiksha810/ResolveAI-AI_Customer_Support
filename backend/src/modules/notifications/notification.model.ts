import { Schema, model } from "mongoose";

export const NOTIFICATION_TYPES = [
    "TICKET_ASSIGNED",
    "NEW_MESSAGE"
] as const;

export type NotificationType =
    (typeof NOTIFICATION_TYPES)[number];


const notificationSchema = new Schema({

    organizationId: {
        type: Schema.Types.ObjectId,
        ref: "Organization",
        required: true
    },

    recipientId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    ticketId: {
        type: Schema.Types.ObjectId,
        ref: "Ticket",
        required: true
    },

    type: {
        type: String,
        enum: NOTIFICATION_TYPES,
        required: true
    },

    isRead: {
        type: Boolean,
        default: false,
        required: true
    }

}, {
    timestamps: true
});


notificationSchema.index({
    organizationId: 1,
    recipientId: 1,
    createdAt: -1
});


notificationSchema.index({
    organizationId: 1,
    recipientId: 1,
    isRead: 1
});


const Notification = model(
    "Notification",
    notificationSchema
);

export default Notification;