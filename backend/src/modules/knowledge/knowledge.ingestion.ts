import { PDFParse } from "pdf-parse";

import {
    RecursiveCharacterTextSplitter
} from "@langchain/textsplitters";

import { readPDF } from "./knowledge.storage.js";

import { getKnowledgeIndex }
    from "../../config/pinecone.config.js";


export async function ingestKnowledgeDocument(
    organizationId: string,
    documentId: string,
    title: string,
    storageKey: string
): Promise<number> {

    const buffer = await readPDF(storageKey);

    const parser = new PDFParse({
        data: buffer
    });

    let text: string;

    try {

        const result = await parser.getText();

        text = result.text.trim();

    } finally {

        await parser.destroy();

    }


    if (!text) {
        throw new Error("No extractable text found in PDF");
    }


    const splitter = new RecursiveCharacterTextSplitter({

        chunkSize: 800,

        chunkOverlap: 100

    });


    const chunks = await splitter.splitText(text);


    if (chunks.length === 0 || chunks.length > 2000) {
        throw new Error("Unsupported document size");
    }


    const documents = chunks.map((chunk, index) => ({

        _id: `${documentId}-${index}`,

        documentId,

        title,

        chunk_text: chunk,

        chunkIndex: index

    }));


    const knowledgeIndex = getKnowledgeIndex(
        organizationId
    );


    for (let i = 0; i < documents.length; i += 50) {

        const batch = documents.slice(i, i + 50);

        const result = await knowledgeIndex.documents.upsert({
            documents: batch
        });

        if (result.upsertedCount !== batch.length) {
            throw new Error("Incomplete Pinecone upsert");
        }

    }


    return chunks.length;

}