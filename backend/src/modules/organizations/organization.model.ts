import { Schema, model } from "mongoose";
import type { InferSchemaType } from "mongoose";


const settingsSchema = new Schema(
    {
        autoAssignment: {
            type: Boolean,
            default: false
        },

        emailNotifications: {
            type: Boolean,
            default: true
        },

        firstResponseMinutes: {
            type: Number,
            default: 60,
            min: 1,
            required: true
        },

        resolutionMinutes: {
            type: Number,
            default: 1440,
            min: 1,
            required: true
        }
    },
    {
        _id: false
    }
);


const organizationSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        slug: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        description: {
            type: String,
            trim: true
        },

        isActive: {
            type: Boolean,
            default: true
        },

        settings: {
            type: settingsSchema,
            required: true,
            default: () => ({})
        }
    },
    {
        timestamps: true
    }
);


organizationSchema.index(
    { slug: 1 },
    { unique: true }
);


export type OrganizationSettings = InferSchemaType<typeof settingsSchema>;
export type OrganizationData = InferSchemaType<typeof organizationSchema>;

const Organization = model("Organization", organizationSchema);
export default Organization;