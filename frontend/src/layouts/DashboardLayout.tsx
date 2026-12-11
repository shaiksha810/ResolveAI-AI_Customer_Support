import { useState } from "react";

import {
    NavLink,
    Outlet,
    useParams
} from "react-router";

import {
    Headphones,
    LayoutDashboard,
    Building2,
    Settings,
    Ticket,
    BookOpen,
    Bot,
    Menu,
    X
} from "lucide-react";

import AuthActions from "../components/AuthActions";
import NotificationBell from "../components/NotificationBell";
import WorkspaceRealtime from "../components/WorkspaceRealtime";
import PageState from "../components/PageState";

import { useOrganizations } from "../features/organizations/organization.api";
import { getErrorMessage } from "../features/auth/auth.api";

import type { Organization } from "../types/organization.types";


export default function DashboardLayout() {

    const { organizationId } = useParams();

    const {
        data: organizations = [],
        isPending,
        isError,
        error,
        refetch
    } = useOrganizations();


    const organization = organizations.find(
        item => item.id === organizationId
    );


    if (isPending) {

        return (

            <div className="p-6">
                <PageState type="loading" variant="cards" />
            </div>

        );

    }


    if (isError) {

        return (

            <div className="p-6">

                <PageState
                    type="error"
                    message={getErrorMessage(error)}
                    onRetry={() => refetch()}
                />

            </div>

        );

    }


    if (!organization) {

        return (

            <div className="max-w-xl mx-auto p-6 space-y-4">

                <PageState
                    type="empty"
                    title="Workspace not found"
                    description="You may not have access to this organization."
                />

                <NavLink
                    to="/organizations"
                    className="inline-block text-brand-600 font-medium"
                >
                    Back to organizations
                </NavLink>

            </div>

        );

    }


    return (

        <WorkspaceLayout
            key={organization.id}
            organization={organization}
        />

    );

}



function WorkspaceLayout({
    organization
}: {
    organization: Organization;
}) {

    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const basePath =
        `/organizations/${organization.id}`;

    const canManage =
        organization.role === "OWNER" ||
        organization.role === "ADMIN";

    const isCustomer =
        organization.role === "CUSTOMER";


    const navigation = [

        {
            label: "Overview",
            path: basePath,
            icon: LayoutDashboard,
            allowed: true,
            end: true
        },

        {
            label: "Tickets",
            path: `${basePath}/tickets`,
            icon: Ticket,
            allowed: true,
            end: false
        },

        {
            label: "AI Assistant",
            path: `${basePath}/assistant`,
            icon: Bot,
            allowed: isCustomer,
            end: true
        },

        {
            label: "Knowledge Base",
            path: `${basePath}/knowledge`,
            icon: BookOpen,
            allowed: canManage,
            end: false
        },

        {
            label: "Management",
            path: `${basePath}/manage`,
            icon: Settings,
            allowed: canManage,
            end: true
        },

        {
            label: "All Organizations",
            path: "/organizations",
            icon: Building2,
            allowed: true,
            end: true
        }

    ];


    return (

        <div className="min-h-screen flex flex-col md:flex-row">

            <WorkspaceRealtime
                organizationId={organization.id}
            />


            {/* Responsive Sidebar */}

            <aside className="w-full md:w-64 md:shrink-0 md:sticky md:top-0 md:h-screen md:overflow-y-auto bg-white border-b md:border-b-0 md:border-r border-slate-200 p-4 md:p-5">

                <div className="flex items-center justify-between">

                    <NavLink
                        to="/"
                        className="flex items-center gap-2"
                    >

                        <div className="bg-brand-600 text-white p-2 rounded-lg">
                            <Headphones size={22} />
                        </div>

                        <span className="text-xl font-bold">
                            ResolveAI
                        </span>

                    </NavLink>


                    {/* Mobile menu toggle */}

                    <button
                        type="button"
                        onClick={() =>
                            setIsMenuOpen(previous => !previous)
                        }
                        aria-label={
                            isMenuOpen
                                ? "Close navigation"
                                : "Open navigation"
                        }
                        aria-expanded={isMenuOpen}
                        aria-controls="workspace-navigation"
                        className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                    >

                        {isMenuOpen
                            ? <X size={25} />
                            : <Menu size={25} />}

                    </button>

                </div>


                {/* Desktop always visible, mobile collapsible */}

                <div
                    id="workspace-navigation"
                    className={`${
                        isMenuOpen ? "block" : "hidden"
                    } md:block`}
                >

                    <div className="mt-6 border border-slate-200 rounded-lg p-3 bg-slate-50">

                        <p className="font-semibold truncate">
                            {organization.name}
                        </p>

                        <p className="text-xs text-slate-500 mt-1">
                            {organization.role}
                        </p>

                    </div>


                    <nav
                        aria-label="Workspace navigation"
                        className="mt-6 space-y-1"
                    >

                        <p className="text-xs font-semibold text-slate-400 mb-3 px-3">
                            WORKSPACE
                        </p>


                        {navigation
                            .filter(item => item.allowed)
                            .map(item => {

                                const Icon = item.icon;

                                return (

                                    <NavLink
                                        key={item.label}
                                        to={item.path}
                                        end={item.end}
                                        onClick={() =>
                                            setIsMenuOpen(false)
                                        }
                                        className={({ isActive }) =>
                                            `flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                                                isActive
                                                    ? "bg-indigo-50 text-brand-600"
                                                    : "text-slate-600 hover:bg-slate-100"
                                            }`
                                        }
                                    >

                                        <Icon size={19} />

                                        {item.label}

                                    </NavLink>

                                );

                            })}

                    </nav>

                </div>

            </aside>


            {/* Main Workspace */}

            <div className="flex-1 min-w-0">

                <header className="bg-white border-b border-slate-200 px-4 md:px-6 py-4 flex flex-wrap justify-between items-center gap-3">

                    <div className="min-w-0">

                        <h2 className="font-semibold truncate">
                            {organization.name}
                        </h2>

                        <p className="text-xs text-slate-500">
                            {organization.role}
                        </p>

                    </div>


                    <div className="flex flex-wrap items-center justify-end gap-3 ml-auto">

                        <AuthActions />

                        <NotificationBell
                            key={organization.id}
                            organizationId={organization.id}
                        />

                    </div>

                </header>


                <main className="p-4 lg:p-8 min-w-0">

                    <Outlet context={organization} />

                </main>

            </div>

        </div>

    );

}