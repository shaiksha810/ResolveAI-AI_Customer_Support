import axios from "axios";

import {
    authApi,
    getCurrentUser,
    waitForRefresh
} from "../../lib/axios";

import type { ApiResponse } from "../../lib/axios";
import type { User } from "../../types/auth.types";
import type { LoginInput, RegisterInput } from "./auth.schema";

import { store } from "../../app/store";


export async function loginUser(input: LoginInput) {

    const response = await authApi.post<
        ApiResponse<{
            user?: User;
            accessToken: string;
        }>
    >("/auth/login", input);

    const { user, accessToken } = response.data.data;

    return {
        user: user ?? await getCurrentUser(accessToken),
        accessToken
    };
}


export async function registerUser(input: RegisterInput) {

    const response = await authApi.post(
        "/auth/register",
        input
    );

    return response.data;
}


export async function logoutUser() {

    await waitForRefresh();

    const { accessToken } = store.getState().auth;

    await authApi.post("/auth/logout", undefined, {
        headers: accessToken
            ? { Authorization: `Bearer ${accessToken}` }
            : {}
    });
}


export function getErrorMessage(error: unknown): string {

    if (axios.isAxiosError(error)) {
        return error.response?.data?.message
            ?? "Unable to connect to the server";
    }
    return "Something went wrong";
}