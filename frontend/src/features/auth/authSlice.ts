import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthState, User } from "../../types/auth.types";

const initialState: AuthState = {
    user: null,
    accessToken: null
};

const authSlice = createSlice({
    name: "auth",

    initialState,

    reducers: {

        setCredentials: (
            state,
            action: PayloadAction<{
                user: User;
                accessToken: string;
            }>
        ) => {
            state.user = action.payload.user;
            state.accessToken = action.payload.accessToken;
        },

        setAccessToken: (
            state,
            action: PayloadAction<string>
        ) => {
            state.accessToken = action.payload;
        },

        clearAuth: (state) => {
            state.user = null;
            state.accessToken = null;
        }

    }
});

export const {
    setCredentials,
    setAccessToken,
    clearAuth
} = authSlice.actions;

export default authSlice.reducer;