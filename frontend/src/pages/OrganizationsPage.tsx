import { useState } from "react";
import type { FormEvent } from "react";

import { NavLink } from "react-router";
import { useMutation } from "@tanstack/react-query";

import {
    Building2,
    ArrowRight,
    Plus,
    X
} from "lucide-react";

import {
    useOrganizations,
    createOrganization
} from "../features/organizations/organization.api";

import { getErrorMessage } from "../features/auth/auth.api";
import { queryClient } from "../app/queryClient";

import PageState from "../components/PageState";


const inputClass =
    "w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-brand-500";


export default function OrganizationsPage() {

    const [showForm, setShowForm] = useState(false);

    const [name, setName] = useState("");
    const [slug, setSlug] = useState("");
    const [description, setDescription] = useState("");


    const {
        data: organizations = [],
        isPending,
        isError,
        error,
        refetch
    } = useOrganizations();


    const createMutation = useMutation({

        mutationFn: createOrganization,

        onSuccess: async () => {

            await queryClient.invalidateQueries({
                queryKey: ["organizations"]
            });

            setName("");
            setSlug("");
            setDescription("");
            setShowForm(false);

        }

    });


    function handleSubmit(event: FormEvent<HTMLFormElement>) {

        event.preventDefault();

        createMutation.mutate({
            name: name.trim(),
            slug: slug.trim(),
            description: description.trim()
        });

    }


    return (

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-6">


            {/* Page Header */}

            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>

                    <h1 className="text-2xl md:text-3xl font-bold">
                        Your organizations
                    </h1>

                    <p className="text-sm text-slate-500 mt-2">
                        Select or create your workspace.
                    </p>

                </div>


                <button
                    type="button"
                    disabled={createMutation.isPending}
                    onClick={() => {

                        createMutation.reset();
                        setShowForm(previous => !previous);

                    }}
                    className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-3 rounded-lg text-sm disabled:opacity-50"
                >

                    {showForm
                        ? <X size={18} />
                        : <Plus size={18} />}

                    {showForm
                        ? "Cancel"
                        : "Create organization"}

                </button>

            </div>


            {/* Create Organization Form */}

            {showForm && (

                <form
                    onSubmit={handleSubmit}
                    className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-5 max-w-xl"
                >

                    <h2 className="text-xl font-semibold">
                        Create organization
                    </h2>


                    <div>

                        <label htmlFor="org-name" className="block text-sm font-medium mb-2">
                            Organization name
                        </label>

                        <input
                            id="org-name"
                            value={name}
                            onChange={event => setName(event.target.value)}
                            placeholder="Your company name"
                            required
                            disabled={createMutation.isPending}
                            className={inputClass}
                        />

                    </div>


                    <div>

                        <label htmlFor="org-slug" className="block text-sm font-medium mb-2">
                            Slug
                        </label>

                        <input
                            id="org-slug"
                            value={slug}
                            onChange={event => setSlug(event.target.value)}
                            placeholder="your-company"
                            pattern="[a-z0-9]+(-[a-z0-9]+)*"
                            required
                            disabled={createMutation.isPending}
                            className={inputClass}
                        />

                    </div>


                    <div>

                        <label htmlFor="org-description" className="block text-sm font-medium mb-2">
                            Description
                        </label>

                        <textarea
                            id="org-description"
                            value={description}
                            onChange={event => setDescription(event.target.value)}
                            rows={3}
                            disabled={createMutation.isPending}
                            className={inputClass}
                        />

                    </div>


                    {createMutation.isError && (

                        <p role="alert" className="text-red-600 text-sm">
                            {getErrorMessage(createMutation.error)}
                        </p>

                    )}


                    <button
                        type="submit"
                        disabled={
                            createMutation.isPending ||
                            !name.trim() ||
                            !slug.trim()
                        }
                        className="bg-brand-600 text-white px-5 py-3 rounded-lg disabled:opacity-50"
                    >

                        {createMutation.isPending
                            ? "Creating..."
                            : "Create organization"}

                    </button>

                </form>

            )}


            {/* Loading State */}

            {isPending && (

                <PageState
                    type="loading"
                    variant="cards"
                />

            )}


            {/* Error State */}

            {isError && (

                <PageState
                    type="error"
                    message={getErrorMessage(error)}
                    onRetry={() => refetch()}
                />

            )}


            {/* Empty State */}

            {!isPending && !isError &&
                organizations.length === 0 && (

                <PageState
                    type="empty"
                    title="No organizations yet"
                    description="Create an organization or ask an administrator to add you to an existing workspace."
                />

            )}


            {/* Organization Cards */}

            {!isPending && !isError && (

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

                    {organizations.map(organization => (

                        <NavLink
                            key={organization.id}
                            to={`/organizations/${organization.id}`}
                            className="min-w-0 bg-white border border-slate-200 rounded-xl p-5 hover:border-brand-500 hover:shadow-md transition"
                        >

                            <div className="flex items-center justify-between">

                                <div className="bg-indigo-50 text-brand-600 p-3 rounded-lg">
                                    <Building2 size={25} />
                                </div>

                                <ArrowRight
                                    size={20}
                                    className="text-slate-400"
                                />

                            </div>


                            <h2 className="font-semibold text-lg mt-4 truncate">
                                {organization.name}
                            </h2>

                            <p className="text-sm text-slate-500 mt-1 truncate">
                                {organization.slug}
                            </p>

                            <span className="inline-block mt-4 bg-indigo-50 text-brand-600 px-3 py-1 rounded-full text-xs font-medium">
                                {organization.role}
                            </span>

                        </NavLink>

                    ))}

                </div>

            )}

        </div>

    );

}