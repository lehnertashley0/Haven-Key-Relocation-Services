import { redirect } from "@tanstack/react-router";
import { authQuery } from "@/lib/AuthContext";

/**
 * The login gate for src/routes/_authed.jsx, which covers every route under src/routes/_authed/.
 * Signed out → /login with the way back. The route sets `ssr: false`, so these pages render in
 * the browser only. This hides pages, it does not protect data: the database rules do that.
 */
export async function requireSignedIn({ context, location }) {
  const user = await context.queryClient.ensureQueryData(authQuery);
  if (user) return { user };
  throw redirect({ to: "/login", search: { returnTo: location.href }, reloadDocument: true });
}
