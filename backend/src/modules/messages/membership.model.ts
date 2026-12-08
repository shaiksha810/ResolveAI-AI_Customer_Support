import { Schema, model } from "mongoose";
import type { InferSchemaType } from "mongoose";
import { MEMBERSHIP_ROLES, MEMBERSHIP_STATUSES } from "../memberships/membership.types.js";


const membershipSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        organizationId: {
            type: Schema.Types.ObjectId,
            ref: "Organization",
            required: true
        },

        role: {
            type: String,
            enum: MEMBERSHIP_ROLES,
            required: true
        },

        status: {
            type: String,
            enum: MEMBERSHIP_STATUSES,
            default: "ACTIVE",
            required: true
        },

        joinedAt: {
            type: Date,
            default: Date.now,
            required: true
        }
    },
    {
        timestamps: true
    }
);


// Prevent duplicate memberships

membershipSchema.index(
    {
        userId: 1,
        organizationId: 1
    },
    {
        unique: true
    }
);


// Optimize organization member listing

membershipSchema.index({
    organizationId: 1,
    status: 1,
    joinedAt: -1,
    _id: -1
});


// Infer document type

export type MembershipData = InferSchemaType<typeof membershipSchema>;


// Register model

const Membership = model(
    "Membership",
    membershipSchema
);

export default Membership;