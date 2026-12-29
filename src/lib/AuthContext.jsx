import { queryOptions, useQuery } from "@tanstack/react-query";
import { createContext, useContext, useMemo } from "react";
import { db } from "@/api/client";

/**
 * The visitor, or null when signed out. Resolved once per page load and shared by the login
 * gate and useAuth(). An outage rejects instead of reading as "signed out".
 */
export const authQuery = queryOptions({
  queryKey: ["auth", "me"],
  queryFn: async () => {
    if (!db.auth.hasSession()) return null;
    try {
      return await db.auth.me();
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) return null;
      throw err;
    }
  },
  staleTime: Infinity,
  retry: false,
});

const AuthContext = createContext(null);

/**
 * The server renders every page signed out and the query runs in the browser after
 * hydration, so gate anything user-specific on `isLoadingAuth`.
 */
export function AuthProvider({ children }) {
  const { data, isPending } = useQuery(authQuery);

  const value = useMemo(
    () => ({
      user: data ?? null,
      isAuthenticated: !!data,
      isLoadingAuth: isPending,
      logout: async () => {
        await db.auth.logout();
        window.location.href = "/";
      },
      navigateToLogin: () => {
        const here = window.location.pathname + window.location.search;
        window.location.href = here === "/" ? "/login" : `/login?returnTo=${encodeURIComponent(here)}`;
      },
    }),
    [data, isPending],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
