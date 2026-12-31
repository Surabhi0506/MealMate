import { Navigate, useLocation } from "react-router-dom";
import {
    isAuthenticated,
    getRole,
    getDashboardPath,
    isProfileCompleted
} from "../utils/auth";

/**
 * Role-based route guard.
 * - Unauthenticated users are redirected to /login.
 * - Users with a disallowed role are redirected to their own dashboard.
 * - If requireCompletedProfile is true, customers who haven't finished profile
 *   onboarding are redirected to /profile/personal-info.
 */
function ProtectedRoute({
    allowedRoles,
    requireCompletedProfile = false,
    children
}) {
    const location = useLocation();

    if (!isAuthenticated()) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    const role = getRole();

    if (allowedRoles && !allowedRoles.includes(role)) {
        return <Navigate to={getDashboardPath(role)} replace />;
    }

    if (
        requireCompletedProfile &&
        role === "customer" &&
        !isProfileCompleted()
    ) {
        return <Navigate to="/profile/personal-info" replace />;
    }

    return children;
}

export default ProtectedRoute;
