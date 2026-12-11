import { useState } from "react";
import { useOutletContext } from "react-router";

import { useQuery, useMutation } from "@tanstack/react-query";

import {
    UploadCloud,
    FileText,
    RefreshCw,
    Trash2,
    Database
} from "lucide-react";

import {
    getKnowledgeDocuments,
    processDocument,
    deleteDocument
} from "../features/knowledge/knowledge.api";

import { getErrorMessage } from "../features/auth/auth.api";

import { useAppSelector } from "../app/hooks";
import { queryClient } from "../app/queryClient";

import UploadDocumentForm
    from "../components/knowledge/UploadDocumentForm";

import KnowledgeTester
    from "../components/knowledge/KnowledgeTester";

import type { Organization } from "../types/organization.types";

import type {
    KnowledgeDocument,
    KnowledgeStatus
} from "../types/knowledge.types";


const statusColors: Record<KnowledgeStatus, string> = {

    PENDING: "bg-slate-100 text-slate-600",

    PROCESSING: "bg-amber-50 text-amber-600",

    READY: "bg-green-50 text-green-600",

    FAILED: "bg-red-50 text-red-600",

    DELETING: "bg-orange-50 text-orange-600"

};


type DocumentAction = {
    type: "process" | "delete";
    documentId: string;
};


export default function KnowledgePage() {

    const organization = useOutletContext<Organization>();

    if (
        organization.role !== "OWNER" &&
        organization.role !== "ADMIN"
    ) {

        return (
            <p className="text-red-600">
                You do not have permission to manage knowledge documents.
            </p>
        );

    }

    return (
        <KnowledgeContent
            key={organization.id}
            organization={organization}
        />
    );

}



function KnowledgeContent({
    organization
}: {
    organization: Organization;
}) {

    const organizationId = organization.id;

    const userId = useAppSelector(
        state => state.auth.user?.id
    );

    const [page, setPage] = useState(1);

    const [showUploadForm, setShowUploadForm] =
        useState(false);


    const knowledgeQueryKey = [
        "knowledge",
        userId,
        organizationId
    ];


    // Retrieve documents

    const documentsQuery = useQuery({

        queryKey: [...knowledgeQueryKey, page],

        queryFn: () =>
            getKnowledgeDocuments(organizationId, page),

        refetchInterval: (query) => {

            const documents = query.state.data?.items ?? [];

            const isProcessing = documents.some(
                document =>
                    document.status === "PENDING" ||
                    document.status === "PROCESSING"
            );

            return isProcessing ? 5000 : false;

        }

    });


    // Retry processing or delete document

    const documentMutation = useMutation({

        mutationFn: (input: DocumentAction) => {

            if (input.type === "process") {

                return processDocument(
                    organizationId,
                    input.documentId
                );

            }

            return deleteDocument(
                organizationId,
                input.documentId
            );

        },

        onSuccess: async (_, input) => {

            if (input.type === "delete") {
                setPage(1);
            }

            await queryClient.invalidateQueries({
                queryKey: knowledgeQueryKey
            });

        },

        onError: () => {

            void queryClient.invalidateQueries({
                queryKey: knowledgeQueryKey
            });

        }

    });


    function handleDelete(document: KnowledgeDocument) {

        const confirmed = window.confirm(
            `Delete "${document.title}" from the knowledge base?`
        );

        if (!confirmed) return;

        documentMutation.mutate({
            type: "delete",
            documentId: document.id
        });

    }


    function handleProcess(documentId: string) {

        documentMutation.mutate({
            type: "process",
            documentId
        });

    }


    const documents = documentsQuery.data?.items ?? [];

    const pagination = documentsQuery.data?.pagination;


    const readyCount = documents.filter(
        document => document.status === "READY"
    ).length;


    const processingCount = documents.filter(
        document =>
            document.status === "PENDING" ||
            document.status === "PROCESSING"
    ).length;


    return (

        <div className="space-y-6">


            {/* Page Header */}

            <div className="flex flex-wrap justify-between items-center gap-4">

                <div>

                    <h1 className="text-3xl font-bold">
                        Knowledge Base
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Manage documents used by your AI assistant.
                    </p>

                </div>


                <div className="flex items-center gap-3">

                    <button
                        onClick={() => documentsQuery.refetch()}
                        disabled={documentsQuery.isFetching}
                        aria-label="Refresh documents"
                        className="bg-white border border-slate-200 rounded-lg p-3"
                    >

                        <RefreshCw
                            size={20}
                            className={
                                documentsQuery.isFetching
                                    ? "animate-spin"
                                    : ""
                            }
                        />

                    </button>


                    <button
                        onClick={() => setShowUploadForm(true)}
                        className="flex items-center gap-2 bg-brand-600 text-white px-4 py-3 rounded-lg"
                    >

                        <UploadCloud size={20} />

                        Upload PDF

                    </button>

                </div>

            </div>


            {/* Document statistics */}

            {documentsQuery.isSuccess && (

                <div className="grid sm:grid-cols-3 gap-4">

                    <div className="bg-white border border-slate-200 rounded-xl p-5">

                        <Database
                            size={25}
                            className="text-brand-600"
                        />

                        <p className="text-sm text-slate-500 mt-3">
                            Total documents
                        </p>

                        <h2 className="text-3xl font-bold mt-2">
                            {pagination?.totalItems ?? 0}
                        </h2>

                    </div>


                    <div className="bg-white border border-slate-200 rounded-xl p-5">

                        <FileText
                            size={25}
                            className="text-green-600"
                        />

                        <p className="text-sm text-slate-500 mt-3">
                            Ready on this page
                        </p>

                        <h2 className="text-3xl font-bold mt-2">
                            {readyCount}
                        </h2>

                    </div>


                    <div className="bg-white border border-slate-200 rounded-xl p-5">

                        <RefreshCw
                            size={25}
                            className="text-amber-600"
                        />

                        <p className="text-sm text-slate-500 mt-3">
                            Pending or processing on this page
                        </p>

                        <h2 className="text-3xl font-bold mt-2">
                            {processingCount}
                        </h2>

                    </div>

                </div>

            )}


            {/* Upload Form */}

            {showUploadForm && (

                <UploadDocumentForm
                    organizationId={organizationId}
                    onClose={() => {

                        setShowUploadForm(false);
                        setPage(1);

                    }}
                />

            )}


            {/* Loading and Errors */}

            {documentsQuery.isPending && (

                <div className="bg-white border rounded-xl p-10 text-center">
                    Loading documents...
                </div>

            )}


            {documentsQuery.isError && (

                <div className="bg-red-50 text-red-600 rounded-xl p-5">

                    <p>
                        {getErrorMessage(documentsQuery.error)}
                    </p>

                    <button
                        onClick={() => documentsQuery.refetch()}
                        className="underline mt-2"
                    >
                        Try again
                    </button>

                </div>

            )}


            {documentMutation.isError && (

                <p role="alert" className="bg-red-50 text-red-600 rounded-lg p-4 text-sm">

                    {getErrorMessage(documentMutation.error)}

                </p>

            )}


            {documentMutation.isSuccess && (

                <p className="bg-green-50 text-green-700 rounded-lg p-4 text-sm">

                    {documentMutation.variables?.type === "process"
                        ? "Document queued for processing."
                        : "Document deleted successfully."}

                </p>

            )}


            {/* Empty State */}

            {documentsQuery.isSuccess &&
                documents.length === 0 && (

                <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">

                    <FileText
                        size={45}
                        className="mx-auto text-slate-300"
                    />

                    <h2 className="font-semibold mt-4">
                        No documents found
                    </h2>

                    <p className="text-sm text-slate-500 mt-2">
                        Upload a PDF to build your knowledge base.
                    </p>

                </div>

            )}


            {/* Documents Table */}

            {documentsQuery.isSuccess &&
                documents.length > 0 && (

                <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">

                    <table className="w-full text-left text-sm">

                        <thead className="bg-slate-50 text-slate-500">

                            <tr>

                                <th className="p-4">Document</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Chunks</th>
                                <th className="p-4">Uploaded</th>
                                <th className="p-4">Actions</th>

                            </tr>

                        </thead>


                        <tbody>

                            {documents.map(document => {

                                const canRetry =
                                    document.status === "FAILED" ||
                                    document.status === "PENDING";

                                const canDelete =
                                    document.status !== "PROCESSING";


                                return (

                                    <tr
                                        key={document.id}
                                        className="border-t border-slate-100"
                                    >

                                        <td className="p-4">

                                            <div className="flex items-center gap-3">

                                                <FileText
                                                    size={26}
                                                    className="text-brand-600 shrink-0"
                                                />

                                                <div>

                                                    <p className="font-semibold">
                                                        {document.title}
                                                    </p>

                                                    <p className="text-xs text-slate-500 mt-1">
                                                        {document.originalName}
                                                    </p>

                                                </div>

                                            </div>

                                        </td>


                                        <td className="p-4">

                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${statusColors[document.status]}`}>

                                                {document.status === "PROCESSING" && (

                                                    <RefreshCw
                                                        size={12}
                                                        className="animate-spin"
                                                    />

                                                )}

                                                {document.status}

                                            </span>

                                        </td>


                                        <td className="p-4">
                                            {document.chunkCount}
                                        </td>


                                        <td className="p-4 text-slate-500 whitespace-nowrap">

                                            {new Date(document.createdAt)
                                                .toLocaleDateString("en-IN")}

                                        </td>


                                        <td className="p-4">

                                            <div className="flex gap-3">

                                                {canRetry && (

                                                    <button
                                                        onClick={() =>
                                                            handleProcess(document.id)
                                                        }
                                                        disabled={documentMutation.isPending}
                                                        title="Process document"
                                                        aria-label={`Process ${document.title}`}
                                                        className="text-brand-600 disabled:opacity-40"
                                                    >
                                                        <RefreshCw size={19} />
                                                    </button>

                                                )}


                                                {canDelete && (

                                                    <button
                                                        onClick={() =>
                                                            handleDelete(document)
                                                        }
                                                        disabled={documentMutation.isPending}
                                                        title={
                                                            document.status === "DELETING"
                                                                ? "Retry deletion"
                                                                : "Delete document"
                                                        }
                                                        aria-label={`Delete ${document.title}`}
                                                        className="text-red-600 disabled:opacity-40"
                                                    >
                                                        <Trash2 size={19} />
                                                    </button>

                                                )}

                                            </div>

                                        </td>

                                    </tr>

                                );

                            })}

                        </tbody>

                    </table>

                </div>

            )}


            {/* Pagination */}

            {pagination && (

                <div className="flex flex-wrap justify-between items-center gap-3">

                    <p className="text-sm text-slate-500">

                        {pagination.totalItems} documents · Page{" "}
                        {pagination.page} of{" "}
                        {Math.max(1, pagination.totalPages)}

                    </p>


                    <div className="flex gap-2">

                        <button
                            disabled={
                                page === 1 ||
                                documentMutation.isPending
                            }
                            onClick={() => setPage(page - 1)}
                            className="bg-white border rounded-lg px-4 py-2 disabled:opacity-40"
                        >
                            Previous
                        </button>


                        <button
                            disabled={
                                !pagination.hasNextPage ||
                                documentMutation.isPending
                            }
                            onClick={() => setPage(page + 1)}
                            className="bg-white border rounded-lg px-4 py-2 disabled:opacity-40"
                        >
                            Next
                        </button>

                    </div>

                </div>

            )}


            {/* RAG Tester */}

            <KnowledgeTester
                organizationId={organizationId}
            />

        </div>

    );

}