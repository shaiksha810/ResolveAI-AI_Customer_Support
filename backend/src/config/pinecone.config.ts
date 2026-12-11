import { Pinecone } from "@pinecone-database/pinecone";

import { config } from "./app.config.js";


export const pinecone = new Pinecone({
    apiKey: config.pineconeApiKey
});


export function getKnowledgeIndex(
    organizationId: string
) {

    return pinecone.index({

        host: config.pineconeIndexHost,

        namespace: `org-${organizationId.toLowerCase()}`

    });

}