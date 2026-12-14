import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

export default function ProtectedRoute() {
  const { user, loading, authError } = useAuth();

  if (loading) {
    return <main className="page-state" aria-live="polite">Checking your session…</main>;
  }

  if (authError) {
    return <main className="page-state" role="alert">{authError}</main>;
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
