import { createBrowserRouter } from "react-router";

import PublicLayout from "../layouts/PublicLayout";
import DashboardLayout from "../layouts/DashboardLayout";

import ProtectedRoute from "../components/ProtectedRoute";

import HomePage from "../pages/HomePage";
import AuthPage from "../pages/AuthPage";
import NotFoundPage from "../pages/NotFoundPage";
import OrganizationsPage from "../pages/OrganizationsPage";
import DashboardPage from "../pages/DashboardPage";
import OrganizationManagementPage from "../pages/OrganizationManagementPage";

import TicketsPage from "../pages/TicketsPage";
import TicketDetailsPage from "../pages/TicketDetailsPage";
import KnowledgePage from "../pages/KnowledgePage";
import ChatbotPage from "../pages/ChatbotPage";

export const router = createBrowserRouter([

    {
        path: "/",
        element: <PublicLayout />,

        children: [

            {
                index: true,
                element: <HomePage />
            },

            {
                path: "login",
                element: <AuthPage key="login" mode="login" />
            },

            {
                path: "register",
                element: <AuthPage key="register" mode="register" />
            },

            {
                element: <ProtectedRoute />,

                children: [

                    {
                        path: "organizations",
                        element: <OrganizationsPage />
                    }

                ]
            },

            {
                path: "*",
                element: <NotFoundPage />
            }

        ]

    },

    {
        element: <ProtectedRoute />,

        children: [

            {
                path: "/organizations/:organizationId",
                element: <DashboardLayout />,

                children: [

                    {
                        index: true,
                        element: <DashboardPage />
                    },

                    {
                        path: "manage",
                        element: <OrganizationManagementPage />
                    },

                    {
                        path: "tickets",
                        element: <TicketsPage />
                    },

                    {
                        path: "tickets/:ticketId",
                        element: <TicketDetailsPage />
                    },

                    {
                        path: "knowledge",
                        element: <KnowledgePage />
                    },

                    {
                        path: "assistant",
                        element: <ChatbotPage />
                    },

                    {
                        path: "*",
                        element: <NotFoundPage />
                    }

                ]

            }

        ]

    }

]);