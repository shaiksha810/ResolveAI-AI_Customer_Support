import { NavLink, useNavigate } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { LogOut } from "lucide-react";

import { useAppSelector, useAppDispatch } from "../app/hooks";
import { clearAuth } from "../features/auth/authSlice";

import {
    logoutUser,
    getErrorMessage
} from "../features/auth/auth.api";

import { queryClient } from "../app/queryClient";


export default function AuthActions() {

    const user = useAppSelector(state => state.auth.user);
    const dispatch = useAppDispatch();
    const navigate = useNavigate();


    const logoutMutation = useMutation({

        mutationFn: logoutUser,

        onSuccess: () => {

            dispatch(clearAuth());
            queryClient.clear();

            navigate("/login", { replace: true });

        }

    });


    if (!user) {

        return (

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">

                <NavLink
                    to="/login"
                    className={({ isActive }) =>
                        `text-sm font-medium px-3 py-2 rounded-lg ${
                            isActive
                                ? "bg-indigo-50 text-brand-600"
                                : "text-slate-600 hover:text-brand-600"
                        }`
                    }
                >
                    Sign in
                </NavLink>

                <NavLink
                    to="/register"
                    className={({ isActive }) =>
                        `text-sm font-medium text-white px-3 py-2 rounded-lg ${
                            isActive
                                ? "bg-brand-700"
                                : "bg-brand-600 hover:bg-brand-700"
                        }`
                    }
                >
                    Register
                </NavLink>

            </div>

        );

    }


    return (

        <div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4">

                <NavLink
                    to="/organizations"
                    className={({ isActive }) =>
                        `text-sm font-medium ${
                            isActive
                                ? "text-brand-600"
                                : "text-slate-600 hover:text-brand-600"
                        }`
                    }
                >
                    Workspaces
                </NavLink>


                <div className="hidden sm:flex items-center gap-2">

                    <div className="w-8 h-8 bg-indigo-100 text-brand-600 rounded-full flex items-center justify-center font-semibold">

                        {user.name.charAt(0).toUpperCase()}

                    </div>

                    <span className="text-sm font-medium max-w-28 truncate">
                        {user.name}
                    </span>

                </div>


                <button
                    type="button"
                    onClick={() => logoutMutation.mutate()}
                    disabled={logoutMutation.isPending}
                    aria-label="Logout"
                    title="Logout"
                    className="flex items-center gap-2 text-red-600 text-sm disabled:opacity-50"
                >

                    <LogOut size={18} />

                    <span className="hidden sm:inline">

                        {logoutMutation.isPending
                            ? "Signing out..."
                            : "Logout"}

                    </span>

                </button>

            </div>


            {logoutMutation.isError && (

                <p role="alert" className="text-red-600 text-xs mt-2">

                    {getErrorMessage(logoutMutation.error)}

                </p>

            )}

        </div>

    );

}