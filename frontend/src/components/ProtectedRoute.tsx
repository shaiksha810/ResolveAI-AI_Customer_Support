import { Navigate, Outlet } from "react-router";
import { useAppSelector } from "../app/hooks";

export default function ProtectedRoute() {

    const { user, accessToken } = useAppSelector(
        state => state.auth
    );

    if (!user || !accessToken) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;

}