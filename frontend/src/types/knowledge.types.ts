import type { Pagination } from "./organization.types";

export type KnowledgeStatus =
    | "PENDING"
    | "PROCESSING"
    | "READY"
    | "FAILED"
    | "DELETING";


export type KnowledgeDocument = {
    id: string;
    title: string;
    originalName: string;
    status: KnowledgeStatus;
    chunkCount: number;
    createdAt: string;
};


export type PaginatedKnowledge = {
    items: KnowledgeDocument[];
    pagination: Pagination;
};


export type UploadDocumentInput = {
    title: string;
    file: File;
};


export type KnowledgeSource = {
    chunkId: string;
    documentId: string;
    title: string;
};


export type KnowledgeAnswer = {
    answer: string;
    needsHumanSupport: boolean;
    sources: KnowledgeSource[];
};