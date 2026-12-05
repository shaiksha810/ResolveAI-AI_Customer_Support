import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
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


// TTL Index

sessionSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);


// Model registration

const Session = mongoose.model("Session", sessionSchema);

export default Session;