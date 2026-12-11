import { getKnowledgeIndex } from "../../config/pinecone.config.js";
import { findReadyDocumentIds } from "./knowledge.repository.js";
import { AppError } from "../../utils/AppError.js";


export type RetrievedChunk = {
    id: string;
    documentId: string;
    title: string;
    content: string;
    score: number;
};


export async function retrieveKnowledge(
    organizationId: string,
    question: string
): Promise<RetrievedChunk[]> {

    const documentIds = await findReadyDocumentIds(
        organizationId
    );

    if (documentIds.length === 0) {
        return [];
    }

    const index = getKnowledgeIndex(organizationId);

    try {

        const result = await index.documents.search({

            scoreBy: [
                {
                    type: "embed",
                    field: "chunk_text",
                    query: question
                }
            ],

            filter: {
                documentId: {
                    $in: documentIds
                }
            },

            topK: 5,

            includeFields: [
                "documentId",
                "title",
                "chunk_text"
            ]

        });


        const chunks: RetrievedChunk[] = [];

        for (const match of result.matches) {

            if (
                typeof match.documentId !== "string" ||
                typeof match.title !== "string" ||
                typeof match.chunk_text !== "string" ||
                typeof match._score !== "number"
            ) {
                continue;
            }

            if (!documentIds.includes(match.documentId)) {
                continue;
            }

            chunks.push({
                id: match._id,
                documentId: match.documentId,
                title: match.title,
                content: match.chunk_text,
                score: match._score
            });

        }

        return chunks;

    } catch {

        throw new AppError(
            503,
            "Knowledge search is currently unavailable"
        );

    }

}