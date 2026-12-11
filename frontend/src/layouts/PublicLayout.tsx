import { NavLink, Outlet } from "react-router";
import { Headphones } from "lucide-react";

import AuthActions from "../components/AuthActions";


export default function PublicLayout() {

    return (

        <div className="min-h-screen flex flex-col">

            <header className="sticky top-0 z-30 bg-white border-b border-slate-200">

                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">

                    <NavLink
                        to="/"
                        end
                        className="flex items-center gap-2"
                    >

                        <div className="bg-brand-600 text-white rounded-lg p-2">
                            <Headphones size={23} />
                        </div>

                        <span className="font-bold text-lg sm:text-xl">
                            ResolveAI
                        </span>

                    </NavLink>

                    <AuthActions />

                </div>

            </header>


            <main className="flex-1 min-w-0">

                <Outlet />

            </main>


            <footer className="bg-white border-t border-slate-200 px-4 py-6 text-center">

                <p className="text-sm text-slate-500">
                    ResolveAI — Customer support, simplified.
                </p>

            </footer>

        </div>

    );

}