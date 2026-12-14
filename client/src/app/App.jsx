import { lazy, Suspense, useState } from "react";
import { BrowserRouter, Route, Routes, useNavigate } from "react-router-dom";
import { AuthProvider, useAuth } from "../features/auth/AuthContext.jsx";
import AuthPage from "../features/auth/AuthPage.jsx";
import ProtectedRoute from "../features/auth/ProtectedRoute.jsx";

const TaskWorkspace = lazy(() => import("../features/tasks/TaskWorkspace.jsx"));

function WorkspaceHome() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      setLogoutError("We couldn't sign you out. Please try again.");
    }
  }

  return (
    <TaskWorkspace
      logoutError={logoutError}
      onSignOut={handleLogout}
      user={user}
    />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route element={<ProtectedRoute />}>
            <Route
              path="/"
              element={
                <Suspense fallback={<main className="page-state">Loading…</main>}>
                  <WorkspaceHome />
                </Suspense>
              }
            />
          </Route>
          <Route path="*" element={<AuthPage mode="login" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
