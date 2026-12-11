export type User = {
    id: string;
    name: string;
    email: string;
    avatar?: string | null;
};

export type AuthState = {
    user: User | null;
    accessToken: string | null;
};