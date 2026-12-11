import { useState } from "react";
import type { FormEvent } from "react";

import { useQuery, useMutation } from "@tanstack/react-query";

import {
    Send,
    Sparkles,
    Lock,
    MessageCircle
} from "lucide-react";

import {
    getMessages,
    sendMessage
} from "../../features/messages/message.api";

import {
    generateAIReply
} from "../../features/features/ticket.api";

import { getErrorMessage } from "../../features/auth/auth.api";

import { useAppSelector } from "../../app/hooks";
import { queryClient } from "../../app/queryClient";

import type { Ticket } from "../../types/ticket.types";
import type { Organization } from "../../types/organization.types";
import type { ConversationType } from "../../types/message.types";


type Props = {
    organization: Organization;
    ticket: Ticket;
};


export default function TicketConversation({
    organization,
    ticket
}: Props) {

    const [activeTab, setActiveTab] =
        useState<ConversationType>("messages");

    const isStaff =
        organization.role !== "CUSTOMER";

    const type = isStaff ? activeTab : "messages";


    return (

        <section className="bg-white border border-slate-200 rounded-xl">

            <div className="flex gap-5 px-5 pt-5 border-b border-slate-200">

                <button
                    onClick={() => setActiveTab("messages")}
                    className={`flex items-center gap-2 pb-4 text-sm font-medium ${
                        type === "messages"
                            ? "text-brand-600 border-b-2 border-brand-600"
                            : "text-slate-500"
                    }`}
                >
                    <MessageCircle size={18} />
                    Conversation
                </button>


                {isStaff && (

                    <button
                        onClick={() => setActiveTab("notes")}
                        className={`flex items-center gap-2 pb-4 text-sm font-medium ${
                            type === "notes"
                                ? "text-amber-600 border-b-2 border-amber-600"
                                : "text-slate-500"
                        }`}
                    >
                        <Lock size={18} />
                        Internal notes
                    </button>

                )}

            </div>


            <ConversationPanel
                key={`${organization.id}-${ticket.id}-${type}`}
                organization={organization}
                ticket={ticket}
                type={type}
            />

        </section>

    );

}



function ConversationPanel({
    organization,
    ticket,
    type
}: Props & { type: ConversationType }) {

    const organizationId = organization.id;
    const ticketId = ticket.id;

    const userId = useAppSelector(
        state => state.auth.user?.id
    );

    const [page, setPage] = useState(1);
    const [content, setContent] = useState("");

    const isNote = type === "notes";

    const isStaff =
        organization.role !== "CUSTOMER";

    const canReply =
        ticket.status !== "RESOLVED" &&
        ticket.status !== "CLOSED";


    const messageQueryKey = [
        "ticket-messages",
        userId,
        organizationId,
        ticketId,
        type
    ];


    // Retrieve conversation

    const messagesQuery = useQuery({

        queryKey: [...messageQueryKey, page],

        queryFn: () => getMessages(
            organizationId,
            ticketId,
            type,
            page
        )

    });


    // Send message or internal note

    const sendMutation = useMutation({

        mutationFn: (message: string) =>
            sendMessage(
                organizationId,
                ticketId,
                type,
                message
            ),

        onSuccess: async () => {

            setContent("");

            await queryClient.invalidateQueries({
                queryKey: messageQueryKey
            });

            const result = await messagesQuery.refetch();

            if (result.data) {

                setPage(
                    Math.max(
                        1,
                        result.data.pagination.totalPages
                    )
                );

            }

        }

    });


    // Generate AI reply

    const aiMutation = useMutation({

        mutationFn: () =>
            generateAIReply(
                organizationId,
                ticketId
            ),

        onSuccess: (reply) => {

            setContent(reply);

        }

    });


    function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        if (!content.trim() || !canReply) {
            return;
        }

        sendMutation.mutate(content.trim());

    }


    function handleGenerateReply() {

        if (
            content.trim() &&
            !window.confirm(
                "Replace your current draft with an AI-generated reply?"
            )
        ) {
            return;
        }

        aiMutation.mutate();

    }


    const messages = messagesQuery.data?.items ?? [];

    const pagination = messagesQuery.data?.pagination;

    const isBusy =
        sendMutation.isPending ||
        aiMutation.isPending;


    return (

        <div>

            {isNote && (

                <div className="bg-amber-50 text-amber-800 px-5 py-3 text-sm flex items-center gap-2">

                    <Lock size={16} />

                    Internal notes are only visible to authorized support staff.

                </div>

            )}


            {/* Message pagination */}

            {pagination && pagination.totalPages > 1 && (

                <div className="flex flex-wrap items-center justify-center gap-3 p-4 text-sm">

                    <button
                        onClick={() => setPage(page - 1)}
                        disabled={page === 1 || isBusy}
                        className="border rounded-lg px-3 py-2 disabled:opacity-40"
                    >
                        Previous
                    </button>

                    <span>
                        {page} / {pagination.totalPages}
                    </span>

                    <button
                        onClick={() => setPage(page + 1)}
                        disabled={!pagination.hasNextPage || isBusy}
                        className="border rounded-lg px-3 py-2 disabled:opacity-40"
                    >
                        Next
                    </button>

                    <button
                        onClick={() =>
                            setPage(pagination.totalPages)
                        }
                        disabled={isBusy}
                        className="text-brand-600"
                    >
                        Latest
                    </button>

                </div>

            )}


            {/* Conversation */}

            <div className="min-h-[300px] max-h-[550px] overflow-y-auto p-5 space-y-5">

                {messagesQuery.isPending && (
                    <p className="text-center text-slate-500">
                        Loading conversation...
                    </p>
                )}


                {messagesQuery.isError && (

                    <div className="text-center text-red-600">

                        <p>{getErrorMessage(messagesQuery.error)}</p>

                        <button
                            onClick={() => messagesQuery.refetch()}
                            className="mt-2 underline"
                        >
                            Try again
                        </button>

                    </div>

                )}


                {messagesQuery.isSuccess &&
                    messages.length === 0 && (

                    <p className="text-center text-slate-500 py-10">

                        {isNote
                            ? "No internal notes yet."
                            : "No messages yet. Start the conversation."}

                    </p>

                )}


                {messagesQuery.isSuccess &&
                    messages.map(message => {

                    const isOwnMessage =
                        message.sender?.id === userId;

                    return (

                        <div
                            key={message.id}
                            className={`flex ${
                                isOwnMessage
                                    ? "justify-end"
                                    : "justify-start"
                            }`}
                        >

                            <div className="max-w-[85%]">

                                <p className={`text-xs text-slate-500 mb-2 ${
                                    isOwnMessage ? "text-right" : ""
                                }`}>

                                    {isOwnMessage
                                        ? "You"
                                        : message.sender?.name ?? "Unknown user"}

                                    {" · "}

                                    {new Date(message.createdAt)
                                        .toLocaleString("en-IN")}

                                </p>


                                <div className={`rounded-xl px-4 py-3 text-sm whitespace-pre-wrap break-words ${
                                    isNote
                                        ? "bg-amber-50 text-amber-900 border border-amber-200"
                                        : isOwnMessage
                                            ? "bg-brand-600 text-white"
                                            : "bg-slate-100 text-slate-700"
                                }`}>

                                    {message.content}

                                </div>

                            </div>

                        </div>

                    );

                })}

            </div>


            {/* Message Composer */}

            {canReply ? (

                <form
                    onSubmit={handleSubmit}
                    className="border-t border-slate-200 p-5 space-y-3"
                >

                    {isStaff && !isNote && (

                        <button
                            type="button"
                            onClick={handleGenerateReply}
                            disabled={isBusy}
                            className="flex items-center gap-2 text-brand-600 text-sm font-medium disabled:opacity-50"
                        >

                            <Sparkles size={18} />

                            {aiMutation.isPending
                                ? "Generating reply..."
                                : "Generate AI Reply"}

                        </button>

                    )}


                    <textarea
                        value={content}
                        onChange={event =>
                            setContent(event.target.value)
                        }
                        rows={4}
                        maxLength={5000}
                        disabled={isBusy}
                        placeholder={
                            isNote
                                ? "Write a private internal note..."
                                : "Write your message..."
                        }
                        className="w-full border border-slate-300 rounded-lg p-4 outline-none focus:ring-2 focus:ring-brand-500 resize-y"
                    />


                    {aiMutation.isError && (

                        <p role="alert" className="text-red-600 text-sm">

                            {getErrorMessage(aiMutation.error)}

                        </p>

                    )}


                    {sendMutation.isError && (

                        <p role="alert" className="text-red-600 text-sm">

                            {getErrorMessage(sendMutation.error)}

                        </p>

                    )}


                    <div className="flex justify-between items-center gap-3">

                        <span className="text-xs text-slate-400">
                            {content.length}/5000
                        </span>

                        <button
                            type="submit"
                            disabled={
                                !content.trim() ||
                                isBusy ||
                                content.length > 5000
                            }
                            className={`flex items-center gap-2 text-white px-4 py-3 rounded-lg disabled:opacity-50 ${
                                isNote
                                    ? "bg-amber-600"
                                    : "bg-brand-600"
                            }`}
                        >

                            {isNote
                                ? <Lock size={18} />
                                : <Send size={18} />}

                            {sendMutation.isPending
                                ? "Sending..."
                                : isNote
                                    ? "Add note"
                                    : "Send message"}

                        </button>

                    </div>

                </form>

            ) : (

                <div className="border-t p-5 text-center text-sm text-slate-500">

                    This ticket is not open for new replies.

                </div>

            )}

        </div>

    );

}