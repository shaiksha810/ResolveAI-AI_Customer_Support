import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { Provider } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router/dom";

import { store } from "./app/store";
import { queryClient } from "./app/queryClient";
import { router } from "./app/router";

import { refreshSession } from "./lib/axios";
import { clearAuth } from "./features/auth/authSlice";

import "./index.css";


const root = createRoot(
    document.getElementById("root")!
);


async function startApp() {

    root.render(

        <div className="min-h-screen flex items-center justify-center">

            <div className="text-center">

                <div className="w-10 h-10 border-4 border-indigo-100 border-t-brand-600 rounded-full animate-spin mx-auto" />

                <p className="mt-4 text-slate-500">
                    Loading ResolveAI...
                </p>

            </div>

        </div>

    );


    try {

        await refreshSession();

    } catch {

        store.dispatch(clearAuth());

        queryClient.clear();

    }


    root.render(

        <StrictMode>

            <Provider store={store}>

                <QueryClientProvider client={queryClient}>

                    <RouterProvider router={router} />

                </QueryClientProvider>

            </Provider>

        </StrictMode>

    );

}


void startApp();