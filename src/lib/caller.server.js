import { getRequestHeader } from "@tanstack/react-start/server";
import { isDemo, supabaseKey, supabaseUrl } from "@/api/client";
import { createCallerClient, isAdminToken } from "@/api/supabase-backend";

const callerToken = () => getRequestHeader("authorization")?.replace(/^Bearer /, "");

// Anyone can call a server function directly, so the server checks for an administrator itself.
export async function callerIsAdmin() {
  if (isDemo) return import.meta.env.DEV;
  if (!supabaseUrl || !supabaseKey) return false;
  return isAdminToken(supabaseUrl, supabaseKey, callerToken());
}

/** The database, acting as whoever made this request. */
export const callerDatabase = () => createCallerClient(supabaseUrl, supabaseKey, callerToken());
