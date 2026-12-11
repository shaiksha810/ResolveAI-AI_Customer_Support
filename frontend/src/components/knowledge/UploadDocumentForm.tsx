import { useState } from "react";
import type { FormEvent } from "react";

import { useMutation } from "@tanstack/react-query";

import { UploadCloud, FileText, X } from "lucide-react";

import { uploadDocument } from "../../features/knowledge/knowledge.api";
import { getErrorMessage } from "../../features/auth/auth.api";

import { useAppSelector } from "../../app/hooks";
import { queryClient } from "../../app/queryClient";


type Props = {
    organizationId: string;
    onClose: () => void;
};


export default function UploadDocumentForm({
    organizationId,
    onClose
}: Props) {

    const userId = useAppSelector(
        state => state.auth.user?.id
    );

    const [title, setTitle] = useState("");
    const [file, setFile] = useState<File | null>(null);
    const [fileError, setFileError] = useState("");


    const mutation = useMutation({

        mutationFn: (input: {
            title: string;
            file: File;
        }) => uploadDocument(organizationId, input),

        onSuccess: async () => {

            await queryClient.invalidateQueries({
                queryKey: [
                    "knowledge",
                    userId,
                    organizationId
                ]
            });

            onClose();

        }

    });


    function handleFileChange(selectedFile: File | null) {

        setFileError("");
        setFile(null);

        if (!selectedFile) return;

        if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {

            setFileError("Only PDF files are allowed");
            return;

        }

        if (selectedFile.size > 5 * 1024 * 1024) {

            setFileError("Maximum file size is 5 MB");
            return;

        }

        setFile(selectedFile);

        if (!title.trim()) {

            setTitle(
                selectedFile.name.replace(/\.pdf$/i, "")
            );

        }

    }


    function handleSubmit(event: FormEvent<HTMLFormElement>) {

        event.preventDefault();

        if (!file) {
            setFileError("Please select a PDF document");
            return;
        }

        if (!title.trim()) {
            return;
        }

        mutation.mutate({
            title: title.trim(),
            file
        });

    }


    return (

        <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >

            <div className="flex justify-between items-center">

                <h2 className="text-xl font-semibold">
                    Upload Knowledge Document
                </h2>

                <button
                    type="button"
                    onClick={onClose}
                    disabled={mutation.isPending}
                    aria-label="Close upload form"
                >
                    <X size={22} />
                </button>

            </div>


            <div>

                <label
                    htmlFor="document-title"
                    className="block text-sm font-medium mb-2"
                >
                    Document title
                </label>

                <input
                    id="document-title"
                    value={title}
                    onChange={event => setTitle(event.target.value)}
                    placeholder="Example: Refund Policy"
                    required
                    maxLength={200}
                    disabled={mutation.isPending}
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-brand-500"
                />

            </div>


            <label className="block border-2 border-dashed border-slate-300 rounded-xl p-8 text-center cursor-pointer hover:border-brand-500">

                <UploadCloud
                    size={40}
                    className="mx-auto text-brand-600"
                />

                <p className="font-medium mt-3">
                    Select PDF document
                </p>

                <p className="text-sm text-slate-500 mt-2">
                    PDF only · Maximum 5 MB
                </p>

                <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={event =>
                        handleFileChange(
                            event.target.files?.[0] ?? null
                        )
                    }
                    disabled={mutation.isPending}
                    className="block w-full mt-4 text-sm"
                />

            </label>


            {file && (

                <div className="flex items-center gap-3 bg-indigo-50 text-brand-600 rounded-lg p-4">

                    <FileText size={25} />

                    <div className="min-w-0">

                        <p className="font-medium truncate">
                            {file.name}
                        </p>

                        <p className="text-xs mt-1">
                            {(file.size / 1024).toFixed(1)} KB
                        </p>

                    </div>

                </div>

            )}


            {fileError && (

                <p role="alert" className="text-sm text-red-600">
                    {fileError}
                </p>

            )}


            {mutation.isError && (

                <p role="alert" className="text-sm text-red-600">
                    {getErrorMessage(mutation.error)}
                </p>

            )}


            <button
                type="submit"
                disabled={
                    !file ||
                    !title.trim() ||
                    mutation.isPending
                }
                className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-3 rounded-lg disabled:opacity-50"
            >

                {mutation.isPending
                    ? "Uploading..."
                    : "Upload document"}

            </button>

        </form>

    );

}