import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let active = true;

    api
      .get("/auth/me")
      .then(({ data }) => {
        if (active) setUser(data.user);
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status !== 401) {
          setAuthError("We couldn't check your session. Refresh to try again.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      authError,
      async login(credentials) {
        const { data } = await api.post("/auth/login", credentials);
        setAuthError("");
        setUser(data.user);
      },
      async register(details) {
        const { data } = await api.post("/auth/register", details);
        setAuthError("");
        setUser(data.user);
      },
      async logout() {
        await api.post("/auth/logout");
        setUser(null);
      },
    }),
    [user, loading, authError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
