import { createDemoBackend } from "@/api/demo-backend";
import { createSupabaseBackend } from "@/api/supabase-backend";
import { createUnconnectedBackend } from "@/api/unconnected-backend";

/**
 * The one place the app reaches its data, sign-in and file storage:
 *
 *   db.entities.<Name>.list / filter / get / create / update / delete
 *   db.auth.me / login / register / logout ...
 *   db.storage.uploadPublicFile
 *
 * With the two Supabase settings present it uses Supabase. Demo mode keeps everything in
 * the visitor's own browser: it is on in development without those settings, or anywhere
 * with VITE_DEMO_MODE=true. A production build with neither reports an error on every form,
 * so a live site can never tell a visitor their message was sent when nobody will receive it.
 */
export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
export const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const hasSupabase = !!(supabaseUrl && supabaseKey);

export const isDemo =
  import.meta.env.VITE_DEMO_MODE === "true" || (import.meta.env.DEV && !hasSupabase);

function createBackend() {
  if (isDemo) return createDemoBackend();
  if (hasSupabase) return createSupabaseBackend(supabaseUrl, supabaseKey);
  return createUnconnectedBackend();
}

export const db = createBackend();
