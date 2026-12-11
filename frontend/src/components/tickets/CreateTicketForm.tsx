import { useState } from "react";
import type { FormEvent } from "react";

import { useMutation } from "@tanstack/react-query";

import { X } from "lucide-react";

import { createTicket } from "../../features/features/ticket.api";
import { getErrorMessage } from "../../features/auth/auth.api";

import { queryClient } from "../../app/queryClient";
import { useAppSelector } from "../../app/hooks";

import { TICKET_PRIORITIES } from "../../types/ticket.types";
import type { TicketPriority } from "../../types/ticket.types";


type Props = {
    organizationId: string;
    onClose: () => void;
};


export default function CreateTicketForm({
    organizationId,
    onClose
}: Props) {

    const userId = useAppSelector(
        state => state.auth.user?.id
    );

    const [subject, setSubject] = useState("");
    const [description, setDescription] = useState("");

    const [priority, setPriority] =
        useState<TicketPriority>("MEDIUM");


    const mutation = useMutation({

        mutationFn: () => createTicket(
            organizationId,
            {
                subject: subject.trim(),
                description: description.trim(),
                priority
            }
        ),

        onSuccess: async () => {

            await queryClient.invalidateQueries({
                queryKey: [
                    "tickets",
                    userId,
                    organizationId
                ]
            });

            onClose();

        }

    });


    function handleSubmit(event: FormEvent<HTMLFormElement>) {

        event.preventDefault();

        mutation.mutate();

    }


    const inputClass =
        "w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-brand-500";


    return (

        <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >

            <div className="flex justify-between items-center">

                <h2 className="text-xl font-semibold">
                    Create Support Ticket
                </h2>

                <button
                    type="button"
                    onClick={onClose}
                    disabled={mutation.isPending}
                    aria-label="Close ticket form"
                    className="text-slate-500"
                >
                    <X size={22} />
                </button>

            </div>


            <div>

                <label htmlFor="ticket-subject" className="block text-sm font-medium mb-2">
                    Subject
                </label>

                <input
                    id="ticket-subject"
                    value={subject}
                    onChange={event => setSubject(event.target.value)}
                    placeholder="Briefly describe your issue"
                    minLength={5}
                    maxLength={200}
                    required
                    className={inputClass}
                />

            </div>


            <div>

                <label htmlFor="ticket-description" className="block text-sm font-medium mb-2">
                    Description
                </label>

                <textarea
                    id="ticket-description"
                    value={description}
                    onChange={event => setDescription(event.target.value)}
                    placeholder="Explain your issue in detail"
                    rows={5}
                    minLength={10}
                    maxLength={10000}
                    required
                    className={inputClass}
                />

            </div>


            <div>

                <label htmlFor="ticket-priority" className="block text-sm font-medium mb-2">
                    Priority
                </label>

                <select
                    id="ticket-priority"
                    value={priority}
                    onChange={event =>
                        setPriority(event.target.value as TicketPriority)
                    }
                    className={inputClass}
                >

                    {TICKET_PRIORITIES.map(item => (

                        <option key={item} value={item}>
                            {item}
                        </option>

                    ))}

                </select>

            </div>


            {mutation.isError && (

                <p role="alert" className="text-red-600 text-sm">
                    {getErrorMessage(mutation.error)}
                </p>

            )}


            <button
                type="submit"
                disabled={
                    mutation.isPending ||
                    subject.trim().length < 5 ||
                    description.trim().length < 10
                }
                className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-3 rounded-lg disabled:opacity-50"
            >

                {mutation.isPending
                    ? "Creating..."
                    : "Create ticket"}

            </button>

        </form>

    );

}