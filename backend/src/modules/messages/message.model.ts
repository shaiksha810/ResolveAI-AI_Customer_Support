import { Schema, model } from "mongoose";
import type { InferSchemaType } from "mongoose";

const messageSchema = new Schema({

    organizationId: {
        type: Schema.Types.ObjectId,
        ref: "Organization",
        required: true
    },

    ticketId: {
        type: Schema.Types.ObjectId,
        ref: "Ticket",
        required: true
    },

    senderId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    content: {
        type: String,
        required: true,
        trim: true,
        maxlength: 5000
    },

    isInternalNote: {
        type: Boolean,
        default: false,
        required: true
    }

}, {
    timestamps: true
});


messageSchema.index({
    organizationId: 1,
    ticketId: 1,
    createdAt: 1,
    _id: 1
});


export type MessageData = InferSchemaType<typeof messageSchema>;
const Message = model("Message", messageSchema);

export default Message;