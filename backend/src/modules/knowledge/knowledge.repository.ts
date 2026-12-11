import KnowledgeDocument from "./knowledge.model.js";


type CreateKnowledgeInput = {
    organizationId: string;
    uploadedBy: string;
    title: string;
    originalName: string;
    storageKey: string;
};


export function createKnowledgeDocument(
    input: CreateKnowledgeInput
) {

    return KnowledgeDocument.create(input);

}


export async function findKnowledgeDocuments(
    organizationId: string,
    page: number,
    limit: number
) {

    const filter = {
        organizationId
    };

    const [documents, totalItems] = await Promise.all([

        KnowledgeDocument.find(filter)
            .select("-storageKey")
            .sort({ createdAt: -1, _id: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),

        KnowledgeDocument.countDocuments(filter)

    ]);

    return {
        documents,
        totalItems
    };

}




export function findKnowledgeDocumentById(
    organizationId: string,
    documentId: string
) {

    return KnowledgeDocument.findOne({

        _id: documentId,

        organizationId

    });

}

export function updateKnowledgeStatus(
    organizationId: string,
    documentId: string,
    status: "PENDING" | "PROCESSING" | "READY" | "FAILED",
    chunkCount: number = 0
){

    return KnowledgeDocument.updateOne(

        {
            _id: documentId,
            organizationId,
            status: "PROCESSING"
        },

        {
            $set: {
                status,
                chunkCount
            }
        },

        {
            runValidators: true
        }

    );

}

export function claimKnowledgeProcessing(
    organizationId: string,
    documentId: string
) {
    return KnowledgeDocument.updateOne(
        {
            _id: documentId,
            organizationId,
            status: {
                $in: ["PENDING", "PROCESSING", "FAILED"]
            }
        },
        {
            $set: {
                status: "PROCESSING",
                chunkCount: 0
            }
        },
        {
            runValidators: true
        }
    );
}


export async function findReadyDocumentIds(
    organizationId: string
): Promise<string[]> {

    const ids = await KnowledgeDocument.distinct(
        "_id",
        {
            organizationId,
            status: "READY"
        }
    );

    return ids.map(id => String(id));

}





export function markKnowledgeDeleting(
    organizationId: string,
    documentId: string
) {
    return KnowledgeDocument.findOneAndUpdate(
        {
            _id: documentId,
            organizationId,
            status: {
                $in: [
                    "PENDING",
                    "READY",
                    "FAILED",
                    "DELETING"
                ]
            }
        },
        {
            $set: {
                status: "DELETING"
            }
        },
        {
            returnDocument: "after",
            runValidators: true
        }
    );
}


export function deleteKnowledgeDocument(
    organizationId: string,
    documentId: string
) {
    return KnowledgeDocument.deleteOne({
        _id: documentId,
        organizationId,
        status: "DELETING"
    });
}