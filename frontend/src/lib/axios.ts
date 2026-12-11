import axios from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import type { User } from "../types/auth.types";
import { store } from "../app/store";
import { queryClient } from "../app/queryClient";
import { setCredentials, clearAuth } from "../features/auth/authSlice";


export type ApiResponse<T> = {
    success: boolean;
    message: string;
    data: T;
};

type AuthData = {
    accessToken: string;
    user?: User;
};

type RetryConfig = InternalAxiosRequestConfig & {
    _retry?: boolean;
    _userId?: string;
};


export const authApi = axios.create({
    baseURL: "/api",
    withCredentials: true,
    timeout: 30000
});

export const api = axios.create({
    baseURL: "/api",
    withCredentials: true,
    timeout: 30000
});


export async function getCurrentUser(
    accessToken: string
): Promise<User> {

    const response = await authApi.get<
        ApiResponse<User | { user: User }>
    >("/auth/me", {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });

    const data = response.data.data;
    return "user" in data ? data.user : data;
}





let refreshPromise: Promise<string> | null = null;


export function refreshSession(): Promise<string> {

    if (refreshPromise) {
        return refreshPromise;
    }

    refreshPromise = (async () => {

        const previousUser = store.getState().auth.user;

        const response = await authApi.post<
            ApiResponse<AuthData>
        >("/auth/refresh");

        const { accessToken, user } = response.data.data;

        const currentUser =
            user ?? await getCurrentUser(accessToken);

        if (
            previousUser &&
            previousUser.id !== currentUser.id
        ) {
            throw new Error("Session user changed");
        }

        store.dispatch(setCredentials({
            user: currentUser,
            accessToken
        }));

        return accessToken;

    })().finally(() => {
        refreshPromise = null;
    });

    return refreshPromise;
}


export async function waitForRefresh(): Promise<void> {
    await refreshPromise?.catch(() => {});
}




api.interceptors.request.use((config) => {

    const { accessToken, user } = store.getState().auth;

    if (accessToken) {
        config.headers.set(
            "Authorization",
            `Bearer ${accessToken}`
        );
    }

    (config as RetryConfig)._userId = user?.id;
    return config;
});



api.interceptors.response.use(

    (response) => response,

    async (error) => {

        const originalRequest =
            error.config as RetryConfig | undefined;

        const { user, accessToken } = store.getState().auth;

        if (
            error.response?.status !== 401 ||
            !originalRequest ||
            originalRequest._retry ||
            !user ||
            originalRequest._userId !== user.id
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {

            const previousHeader =
                originalRequest.headers.get("Authorization");

            const newToken =
                accessToken &&
                previousHeader !== `Bearer ${accessToken}`
                    ? accessToken
                    : await refreshSession();

            originalRequest.headers.set(
                "Authorization",
                `Bearer ${newToken}`
            );

            return api(originalRequest);

        } catch (refreshError) {

            store.dispatch(clearAuth());

            queryClient.clear();

            return Promise.reject(refreshError);
        }
    }
);