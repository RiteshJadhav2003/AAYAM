import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Loader2 } from "lucide-react";

export default function PublicRoute({ children }) {
    const { user, loading } = useAuth();

    // Wait for AuthContext initialization to prevent flash redirections
    if (loading) {
        return (
            <div className="min-h-screen bg-[#09070F] flex items-center justify-center">
                <Loader2 className="animate-spin text-violet-500" size={32} />
            </div>
        );
    }

    // If already authenticated, block access and bounce to dashboard
    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}