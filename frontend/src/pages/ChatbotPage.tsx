import { useState, useEffect, useRef } from "react";
import type { FormEvent } from "react";

import { NavLink, useOutletContext } from "react-router";
import { useMutation } from "@tanstack/react-query";

import {
    Bot,
    User,
    Send,
    Ticket,
    Sparkles,
    LoaderCircle,
    Check,
    X
} from "lucide-react";

import { sendChatbotMessage } from "../features/chatbot/chatbot.api";
import { createTicket } from "../features/features/ticket.api";
import { getErrorMessage } from "../features/auth/auth.api";

import { useAppSelector } from "../app/hooks";
import { queryClient } from "../app/queryClient";

import type { Organization } from "../types/organization.types";
import type {
    ChatMessage,
    TicketDraft
} from "../types/chatbot.types";


const initialMessages: ChatMessage[] = [
    {
        role: "assistant",
        content: "Hi! I'm your ResolveAI assistant. How can I help you today?"
    }
];

const suggestedQuestions = [
    "What is your refund policy?",
    "Show my support tickets",
    "Help me create a support ticket"
];


export default function ChatbotPage() {

    const organization = useOutletContext<Organization>();

    const userId = useAppSelector(
        state => state.auth.user?.id
    );

    if (organization.role !== "CUSTOMER") {

        return (
            <p className="text-red-600">
                AI Assistant is only available to customers.
            </p>
        );

    }

    return (
        <ChatbotContent
            key={`${userId}-${organization.id}`}
            organization={organization}
        />
    );

}



function ChatbotContent({
    organization
}: {
    organization: Organization;
}) {

    const organizationId = organization.id;

    const userId = useAppSelector(
        state => state.auth.user?.id
    );

    const [messages, setMessages] =
        useState<ChatMessage[]>(initialMessages);

    const [message, setMessage] = useState("");

    const [ticketDraft, setTicketDraft] =
        useState<TicketDraft | null>(null);

    const chatContainerRef =
        useRef<HTMLDivElement>(null);

    const requestLock = useRef(false);


    // Chatbot API mutation

    const chatMutation = useMutation({

        mutationFn: (input: string) =>
            sendChatbotMessage(organizationId, input),

        retry: false,

        onSuccess: (data) => {

            setMessages(previous => [
                ...previous,
                {
                    role: "assistant",
                    content: data.reply
                }
            ]);

            if (data.confirmationRequired) {
                setTicketDraft(data.ticketDraft);
            }

        },

        onError: (_, input) => {

            setMessages(previous =>
                previous.slice(0, -1)
            );

            setMessage(input);

        },

        onSettled: () => {
            requestLock.current = false;
        }

    });


    // Create ticket after customer confirmation

    const createTicketMutation = useMutation({

        mutationFn: (draft: TicketDraft) =>
            createTicket(organizationId, draft),

        retry: false,

        onSuccess: async () => {

            setTicketDraft(null);

            setMessages(previous => [
                ...previous,
                {
                    role: "assistant",
                    content: "Your support ticket has been created successfully. You can track it from My Tickets."
                }
            ]);

            await queryClient.invalidateQueries({
                queryKey: [
                    "tickets",
                    userId,
                    organizationId
                ]
            });

        },

        onSettled: () => {
            requestLock.current = false;
        }

    });


    const isBusy =
        chatMutation.isPending ||
        createTicketMutation.isPending;


    // Automatically scroll to the latest message

    useEffect(() => {

        const container = chatContainerRef.current;

        if (container) {
            container.scrollTop = container.scrollHeight;
        }

    }, [messages, ticketDraft, isBusy]);


    // Send message

    function handleSubmit(event: FormEvent<HTMLFormElement>) {

        event.preventDefault();

        const input = message.trim();

        if (
            !input ||
            input.length > 2000 ||
            isBusy ||
            ticketDraft ||
            requestLock.current
        ) {
            return;
        }

        requestLock.current = true;

        setMessages(previous => [
            ...previous,
            {
                role: "user",
                content: input
            }
        ]);

        setMessage("");

        chatMutation.mutate(input);

    }


    // Confirm ticket

    function handleConfirmTicket() {

        if (
            !ticketDraft ||
            isBusy ||
            requestLock.current
        ) {
            return;
        }

        requestLock.current = true;

        createTicketMutation.mutate(ticketDraft);

    }


    // Cancel ticket draft

    function handleCancelTicket() {

        if (isBusy) return;

        setTicketDraft(null);

        createTicketMutation.reset();

        setMessages(previous => [
            ...previous,
            {
                role: "assistant",
                content: "Ticket draft cancelled. How else can I help you?"
            }
        ]);

    }


    return (

        <div className="max-w-4xl mx-auto space-y-5">

            {/* Page Header */}

            <div className="flex flex-wrap justify-between items-center gap-3">

                <div>

                    <h1 className="text-2xl md:text-3xl font-bold">
                        AI Support Assistant
                    </h1>

                    <p className="text-sm text-slate-500 mt-2">
                        Get instant help with your support requests.
                    </p>

                </div>

                <NavLink
                    to={`/organizations/${organizationId}/tickets`}
                    className="flex items-center gap-2 text-brand-600 text-sm font-medium"
                >
                    <Ticket size={18} />
                    My Tickets
                </NavLink>

            </div>


            {/* Chatbot Container */}

            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">

                {/* Chat Header */}

                <div className="bg-brand-600 text-white p-5 flex items-center gap-3">

                    <div className="bg-white/20 rounded-xl p-3">
                        <Bot size={28} />
                    </div>

                    <div>

                        <h2 className="font-semibold text-lg">
                            ResolveAI Assistant
                        </h2>

                        <p className="text-indigo-100 text-sm">
                            AI-powered customer support
                        </p>

                    </div>

                </div>


                {/* Chat Messages */}

                <div
                    ref={chatContainerRef}
                    role="log"
                    aria-live="polite"
                    className="h-[55vh] min-h-[320px] overflow-y-auto p-4 md:p-6 space-y-5"
                >

                    {messages.map((item, index) => (

                        <div
                            key={index}
                            className={`flex items-start gap-3 ${
                                item.role === "user"
                                    ? "justify-end"
                                    : "justify-start"
                            }`}
                        >

                            {item.role === "assistant" && (

                                <div className="bg-indigo-50 text-brand-600 p-2 rounded-full shrink-0">
                                    <Bot size={20} />
                                </div>

                            )}

                            <div
                                className={`max-w-[80%] rounded-xl px-4 py-3 text-sm leading-6 whitespace-pre-wrap break-words ${
                                    item.role === "user"
                                        ? "bg-brand-600 text-white"
                                        : "bg-slate-100 text-slate-700"
                                }`}
                            >
                                {item.content}
                            </div>

                            {item.role === "user" && (

                                <div className="bg-slate-200 p-2 rounded-full shrink-0">
                                    <User size={20} />
                                </div>

                            )}

                        </div>

                    ))}


                    {/* Suggested Questions */}

                    {messages.length === 1 && !isBusy && !ticketDraft && (

                        <div className="flex flex-wrap gap-2">

                            {suggestedQuestions.map(question => (

                                <button
                                    key={question}
                                    onClick={() => setMessage(question)}
                                    className="border border-indigo-200 text-brand-600 text-xs px-3 py-2 rounded-full hover:bg-indigo-50"
                                >
                                    {question}
                                </button>

                            ))}

                        </div>

                    )}


                    {/* AI Loading */}

                    {chatMutation.isPending && (

                        <div className="flex items-center gap-3 text-sm text-slate-500">

                            <LoaderCircle
                                size={20}
                                className="animate-spin text-brand-600"
                            />

                            Assistant is thinking...

                        </div>

                    )}


                    {/* Ticket Confirmation */}

                    {ticketDraft && (

                        <div className="border border-indigo-200 bg-indigo-50 rounded-xl p-5 space-y-4">

                            <h3 className="flex items-center gap-2 font-semibold">

                                <Ticket
                                    size={21}
                                    className="text-brand-600"
                                />

                                Review support ticket

                            </h3>


                            <div>

                                <p className="text-xs text-slate-500">
                                    Subject
                                </p>

                                <p className="font-medium mt-1 break-words">
                                    {ticketDraft.subject}
                                </p>

                            </div>


                            <div>

                                <p className="text-xs text-slate-500">
                                    Description
                                </p>

                                <p className="text-sm mt-1 whitespace-pre-wrap break-words">
                                    {ticketDraft.description}
                                </p>

                            </div>


                            <div>

                                <p className="text-xs text-slate-500">
                                    Priority
                                </p>

                                <span className="inline-block bg-white text-brand-600 text-xs font-medium px-3 py-1 rounded-full mt-1">
                                    {ticketDraft.priority}
                                </span>

                            </div>


                            {createTicketMutation.isError && (

                                <div role="alert" className="text-red-600 text-sm space-y-2">

                                    <p>
                                        {getErrorMessage(createTicketMutation.error)}
                                    </p>

                                    <p>
                                        If the request timed out, check My Tickets before retrying to avoid duplicates.
                                    </p>

                                </div>

                            )}


                            <div className="flex flex-wrap gap-3">

                                <button
                                    onClick={handleConfirmTicket}
                                    disabled={isBusy}
                                    className="flex items-center gap-2 bg-brand-600 text-white px-4 py-3 rounded-lg text-sm disabled:opacity-50"
                                >

                                    <Check size={18} />

                                    {createTicketMutation.isPending
                                        ? "Creating..."
                                        : "Confirm & create"}

                                </button>


                                <button
                                    onClick={handleCancelTicket}
                                    disabled={isBusy}
                                    className="flex items-center gap-2 border border-slate-300 bg-white px-4 py-3 rounded-lg text-sm disabled:opacity-50"
                                >

                                    <X size={18} />

                                    Cancel

                                </button>

                            </div>

                        </div>

                    )}

                </div>


                {/* Message Input */}

                <form
                    onSubmit={handleSubmit}
                    className="border-t border-slate-200 p-4 space-y-3"
                >

                    {chatMutation.isError && (

                        <p role="alert" className="text-red-600 text-sm">
                            {getErrorMessage(chatMutation.error)}
                        </p>

                    )}


                    {ticketDraft && (

                        <p className="text-sm text-amber-700">
                            Confirm or cancel the ticket draft to continue chatting.
                        </p>

                    )}


                    <div className="flex items-end gap-3">

                        <textarea
                            value={message}
                            onChange={event =>
                                setMessage(event.target.value)
                            }
                            placeholder="Ask your support assistant..."
                            aria-label="Chat message"
                            rows={2}
                            maxLength={2000}
                            disabled={isBusy || Boolean(ticketDraft)}
                            className="flex-1 min-w-0 border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand-500 resize-none disabled:bg-slate-50"
                        />


                        <button
                            type="submit"
                            disabled={
                                !message.trim() ||
                                isBusy ||
                                Boolean(ticketDraft)
                            }
                            aria-label="Send message"
                            className="bg-brand-600 text-white p-4 rounded-xl disabled:opacity-50"
                        >
                            <Send size={21} />
                        </button>

                    </div>


                    <div className="flex justify-between items-center gap-3 text-xs text-slate-400">

                        <span className="flex items-center gap-1">

                            <Sparkles size={14} />

                            AI responses may be inaccurate.

                        </span>

                        <span>
                            {message.length}/2000
                        </span>

                    </div>

                </form>

            </section>

        </div>

    );

}