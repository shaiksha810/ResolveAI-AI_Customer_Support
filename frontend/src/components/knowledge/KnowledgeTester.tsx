import { useState } from "react";
import type { FormEvent } from "react";

import { useMutation } from "@tanstack/react-query";

import {
    Sparkles,
    FileText,
    AlertCircle
} from "lucide-react";

import { askKnowledge } from "../../features/knowledge/knowledge.api";
import { getErrorMessage } from "../../features/auth/auth.api";


export default function KnowledgeTester({
    organizationId
}: {
    organizationId: string;
}) {

    const [question, setQuestion] = useState("");


    const mutation = useMutation({

        mutationFn: (input: string) =>
            askKnowledge(organizationId, input)

    });


    function handleSubmit(event: FormEvent<HTMLFormElement>) {

        event.preventDefault();

        if (!question.trim()) return;

        mutation.mutate(question.trim());

    }


    const answer = mutation.data;


    return (

        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">

            <div>

                <h2 className="flex items-center gap-2 text-xl font-semibold">

                    <Sparkles
                        size={22}
                        className="text-brand-600"
                    />

                    Test Knowledge Base

                </h2>

                <p className="text-sm text-slate-500 mt-2">
                    Ask questions based on your uploaded documents.
                </p>

            </div>


            <form
                onSubmit={handleSubmit}
                className="space-y-3"
            >

                <textarea
                    value={question}
                    onChange={event =>
                        setQuestion(event.target.value)
                    }
                    placeholder="What is our refund policy?"
                    rows={3}
                    maxLength={2000}
                    required
                    disabled={mutation.isPending}
                    className="w-full border border-slate-300 rounded-lg p-4 outline-none focus:ring-2 focus:ring-brand-500"
                />


                <button
                    type="submit"
                    disabled={
                        !question.trim() ||
                        mutation.isPending
                    }
                    className="flex items-center gap-2 bg-brand-600 text-white px-5 py-3 rounded-lg disabled:opacity-50"
                >

                    <Sparkles size={18} />

                    {mutation.isPending
                        ? "Generating answer..."
                        : "Ask AI"}

                </button>

            </form>


            {mutation.isError && (

                <p role="alert" className="text-red-600 text-sm">
                    {getErrorMessage(mutation.error)}
                </p>

            )}


            {answer && (

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">

                    <p className="text-xs font-medium text-slate-500">
                        QUESTION
                    </p>

                    <p className="text-sm font-medium">
                        {mutation.variables}
                    </p>


                    <h3 className="font-semibold flex items-center gap-2">

                        <Sparkles
                            size={18}
                            className="text-brand-600"
                        />

                        AI Answer

                    </h3>


                    <p className="text-sm leading-7 text-slate-700 whitespace-pre-wrap break-words">

                        {answer.answer}

                    </p>


                    {answer.needsHumanSupport && (

                        <div className="flex items-center gap-2 bg-amber-50 text-amber-700 rounded-lg p-3 text-sm">

                            <AlertCircle size={20} />

                            Human support is recommended.

                        </div>

                    )}


                    {answer.sources.length > 0 && (

                        <div className="border-t border-slate-200 pt-4">

                            <h4 className="text-sm font-semibold mb-3">
                                Sources
                            </h4>

                            <div className="space-y-2">

                                {answer.sources.map(source => (

                                    <div
                                        key={`${source.documentId}-${source.chunkId}`}
                                        className="flex items-center gap-2 text-sm text-slate-600"
                                    >

                                        <FileText
                                            size={17}
                                            className="text-brand-600"
                                        />

                                        {source.title}

                                    </div>

                                ))}

                            </div>

                        </div>

                    )}

                </div>

            )}

        </section>

    );

}