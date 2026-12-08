import { Schema, model } from "mongoose";
import type { InferSchemaType } from "mongoose";


const sessionSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        tokenHash: {
            type: String,
            required: true,
            select: false
        },

        expiresAt: {
            type: Date,
            required: true
        }
    },
    {
        timestamps: true
    }
);


// Automatically remove expired sessions

sessionSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);


// Prevent duplicate token hashes

sessionSchema.index(
    { tokenHash: 1 },
    { unique: true }
);


// Find all sessions belonging to a user

sessionSchema.index({ userId: 1 });


export type SessionData =
    InferSchemaType<typeof sessionSchema>;


const Session = model("Session", sessionSchema);

export default Session;