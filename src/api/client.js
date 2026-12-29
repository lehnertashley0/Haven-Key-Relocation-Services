import { createDemoBackend } from "@/api/demo-backend";
import { createUnconnectedBackend } from "@/api/unconnected-backend";

/**
 * The one place the app reaches its data, sign-in and file storage:
 *
 *   db.entities.<Name>.list / filter / get / create / update / delete
 *   db.auth.me / login / register / logout ...
 *   db.storage.uploadPublicFile
 *
 * Demo mode keeps everything in the visitor's own browser. It is on in development and
 * off in a production build unless VITE_DEMO_MODE=true, so a live site can never tell a
 * visitor their message was sent when nobody will receive it. The Supabase backend
 * replaces the unconnected one here.
 */
export const isDemo = import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true";

export const db = isDemo ? createDemoBackend() : createUnconnectedBackend();
