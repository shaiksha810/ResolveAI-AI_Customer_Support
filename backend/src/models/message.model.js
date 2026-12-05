import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
    {
        ticketId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Ticket",
            required: true
        },

        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: true
        },

        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        content: {
            type: String,
            required: [
                true,
                "Message content is required"
            ],
            trim: true,
            maxLength: [
                5000,
                "Message cannot exceed 5000 characters"
            ]
        },

        isInternalNote: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

const Message = mongoose.model("Message",messageSchema);
export default Message;