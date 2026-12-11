import { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff, Headphones } from "lucide-react";
import { loginSchema, registerSchema } from "../features/auth/auth.schema";
import {
    loginUser,
    registerUser,
    getErrorMessage
} from "../features/auth/auth.api";

import { setCredentials } from "../features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { queryClient } from "../app/queryClient";


type AuthForm = {
    name?: string;
    email: string;
    password: string;
};

type AuthPageProps = {
    mode: "login" | "register";
};


export default function AuthPage({ mode }: AuthPageProps) {

    const isRegister = mode === "register";

    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const user = useAppSelector(state => state.auth.user);

    const [showPassword, setShowPassword] = useState(false);


    const schema = isRegister
        ? registerSchema
        : loginSchema;


    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm<AuthForm>({
        resolver: zodResolver(schema),

        defaultValues: {
            name: "",
            email: "",
            password: ""
        }
    });


    const loginMutation = useMutation({

        mutationFn: loginUser,

        onSuccess: (data) => {

            queryClient.clear();

            dispatch(setCredentials(data));

            navigate("/organizations", { replace: true });
        }
    });


    const registerMutation = useMutation({

        mutationFn: registerUser,

        onSuccess: () => {
            navigate("/login", { replace: true });
        }
    });


    function onSubmit(data: AuthForm) {

        if (isRegister) {

            registerMutation.mutate({
                name: data.name ?? "",
                email: data.email,
                password: data.password
            });

        } else {

            loginMutation.mutate({
                email: data.email,
                password: data.password
            });

        }
    }


    const mutation = isRegister
        ? registerMutation
        : loginMutation;


    const inputClass =
        "w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-brand-500";


    if (user) {
        return <Navigate to="/" replace />;
    }


    return (

        <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">

            <div className="w-full max-w-md">

                <div className="text-center mb-8">

                    <div className="bg-brand-600 text-white p-3 rounded-xl w-fit mx-auto">
                        <Headphones size={30} />
                    </div>

                    <h1 className="mt-4 text-3xl font-bold">

                        {isRegister
                            ? "Create your account"
                            : "Welcome back"}

                    </h1>

                    <p className="mt-2 text-slate-500">
                        Get started with ResolveAI
                    </p>

                </div>


                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
                >

                    {isRegister && (

                        <div>

                            <label htmlFor="name" className="block text-sm font-medium mb-2">
                                Full name
                            </label>

                            <input
                                id="name"
                                {...register("name")}
                                placeholder="Your name"
                                className={inputClass}
                            />

                            <p className="text-red-500 text-sm mt-1">
                                {errors.name?.message}
                            </p>

                        </div>

                    )}


                    <div>

                        <label htmlFor="email" className="block text-sm font-medium mb-2">
                            Email address
                        </label>

                        <input
                            id="email"
                            type="email"
                            {...register("email")}
                            placeholder="you@example.com"
                            className={inputClass}
                        />

                        <p className="text-red-500 text-sm mt-1">
                            {errors.email?.message}
                        </p>

                    </div>


                    <div>

                        <label htmlFor="password" className="block text-sm font-medium mb-2">
                            Password
                        </label>

                        <div className="relative">

                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                {...register("password")}
                                placeholder="Enter password"
                                autoComplete={isRegister
                                    ? "new-password"
                                    : "current-password"}
                                className={`${inputClass} pr-12`}
                            />

                            <button
                                type="button"
                                aria-label={showPassword
                                    ? "Hide password"
                                    : "Show password"}
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-3.5 text-slate-500"
                            >

                                {showPassword
                                    ? <EyeOff size={20} />
                                    : <Eye size={20} />}

                            </button>

                        </div>

                        <p className="text-red-500 text-sm mt-1">
                            {errors.password?.message}
                        </p>

                    </div>


                    {mutation.isError && (

                        <p role="alert" className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">

                            {getErrorMessage(mutation.error)}

                        </p>

                    )}


                    <button
                        type="submit"
                        disabled={mutation.isPending}
                        className="w-full bg-brand-600 hover:bg-brand-700 text-white py-3 rounded-lg font-medium disabled:opacity-50"
                    >

                        {mutation.isPending
                            ? "Please wait..."
                            : isRegister
                                ? "Create account"
                                : "Sign in"}

                    </button>


                    <p className="text-center text-sm text-slate-500">

                        {isRegister
                            ? "Already have an account? "
                            : "Don't have an account? "}

                        <Link
                            to={isRegister ? "/login" : "/register"}
                            className="text-brand-600 font-medium"
                        >

                            {isRegister ? "Sign in" : "Register"}

                        </Link>

                    </p>

                </form>

            </div>

        </div>

    );

}