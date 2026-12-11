import { api } from "../../lib/axios";
import type { ApiResponse } from "../../lib/axios";

import type {
    PaginatedKnowledge,
    UploadDocumentInput,
    KnowledgeAnswer
} from "../../types/knowledge.types";


// Retrieve documents

export async function getKnowledgeDocuments(
    organizationId: string,
    page: number
): Promise<PaginatedKnowledge> {

    const response = await api.get<
        ApiResponse<PaginatedKnowledge>
    >(`/organizations/${organizationId}/knowledge`, {
        params: {
            page,
            limit: 10
        }
    });

    return response.data.data;
}


// Upload PDF

export async function uploadDocument(
    organizationId: string,
    input: UploadDocumentInput
) {

    const formData = new FormData();

    formData.append("title", input.title);
    formData.append("file", input.file);

    const response = await api.post(
        `/organizations/${organizationId}/knowledge`,
        formData,
        {
            timeout: 60000
        }
    );

    return response.data;
}


// Retry processing

export async function processDocument(
    organizationId: string,
    documentId: string
) {

    const response = await api.post(
        `/organizations/${organizationId}/knowledge/${documentId}/process`
    );

    return response.data;
}


// Delete document

export async function deleteDocument(
    organizationId: string,
    documentId: string
) {

    const response = await api.delete(
        `/organizations/${organizationId}/knowledge/${documentId}`
    );

    return response.data;
}


// Ask RAG question

export async function askKnowledge(
    organizationId: string,
    question: string
): Promise<KnowledgeAnswer> {

    const response = await api.post<
        ApiResponse<KnowledgeAnswer>
    >(
        `/organizations/${organizationId}/knowledge/ask`,
        { question },
        {
            timeout: 60000
        }
    );

    return response.data.data;
}