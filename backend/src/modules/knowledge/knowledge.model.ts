import { Schema, model } from "mongoose";


export const KNOWLEDGE_STATUSES = [
    "PENDING",
    "PROCESSING",
    "READY",
    "FAILED",
    "DELETING"
] as const;

const knowledgeSchema = new Schema({

    organizationId: {
        type: Schema.Types.ObjectId,
        ref: "Organization",
        required: true
    },

    uploadedBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },

    originalName: {
        type: String,
        required: true
    },

    storageKey: {
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: KNOWLEDGE_STATUSES,
        default: "PENDING",
        required: true
    },

    chunkCount: {
        type: Number,
        default: 0,
        min: 0
    }

}, {
    timestamps: true
});


knowledgeSchema.index({
    organizationId: 1,
    createdAt: -1,
    _id: -1
});


const KnowledgeDocument = model(
    "KnowledgeDocument",
    knowledgeSchema
);


export default KnowledgeDocument;