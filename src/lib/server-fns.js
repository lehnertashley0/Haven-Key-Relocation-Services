import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { db, isDemo, supabaseKey, supabaseUrl } from "@/api/client";
import { isAdminToken } from "@/api/supabase-backend";

const ALLOWED_HOSTS = [
  "zillow.com",
  "realtor.com",
  "redfin.com",
  "apartments.com",
  "homes.com",
  "trulia.com",
  "rent.com",
  "hotpads.com",
];

function decode(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function metaContent(html, property) {
  const patterns = [
    new RegExp(`<meta[^>]+property=["']${property}["'][^>]+content=["']([^"']+)["']`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+property=["']${property}["']`, "i"),
    new RegExp(`<meta[^>]+name=["']${property}["'][^>]+content=["']([^"']+)["']`, "i"),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return decode(match[1]);
  }
  return "";
}

// Sends the visitor's access token along, so the server can check who is calling.
const withAccessToken = createMiddleware({ type: "function" }).client(async ({ next }) => {
  const token = await db.auth.getAccessToken?.();
  return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
});

// Anyone can call a server function directly, so the server checks for an administrator itself.
async function callerIsAdmin() {
  if (isDemo) return import.meta.env.DEV;
  if (!supabaseUrl || !supabaseKey) return false;
  const token = getRequestHeader("authorization")?.replace(/^Bearer /, "");
  return isAdminToken(supabaseUrl, supabaseKey, token);
}

/**
 * Reads only the public link-preview metadata of a listing URL the specialist
 * pasted, so they can start from the source's own title and image instead of
 * retyping it. It never copies listing body content, and the specialist confirms
 * they have permission to use anything before publishing.
 */
export const fetchListingPreview = createServerFn({ method: "POST" })
  .middleware([withAccessToken])
  .validator((data) => {
    const url = typeof data?.url === "string" ? data.url.trim() : "";
    if (url.length < 10 || url.length > 1200) throw new Error("Enter a full listing URL");
    return { url };
  })
  .handler(async ({ data }) => {
    if (!(await callerIsAdmin())) {
      return { ok: false, reason: "Link previews need an administrator sign-in. Enter the details manually." };
    }

    let parsed;
    try {
      parsed = new URL(data.url);
    } catch {
      return { ok: false, reason: "That does not look like a valid link." };
    }
    if (parsed.protocol !== "https:") {
      return { ok: false, reason: "Only secure https links can be read." };
    }
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    if (!ALLOWED_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`))) {
      return {
        ok: false,
        reason: `Link previews are only supported for approved sources (${ALLOWED_HOSTS.slice(0, 5).join(", ")}). Enter the details manually.`,
      };
    }

    try {
      const response = await fetch(parsed.toString(), {
        headers: {
          "user-agent": "Mozilla/5.0 (compatible; HavenKeyLinkPreview/1.0)",
          accept: "text/html",
        },
        signal: AbortSignal.timeout(7000),
      });
      if (!response.ok) {
        return {
          ok: false,
          reason: `The source did not allow a preview (${response.status}). Enter the details manually.`,
        };
      }
      const html = (await response.text()).slice(0, 300000);
      const title = metaContent(html, "og:title") || (html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] ?? "");
      const image = metaContent(html, "og:image");
      const description = metaContent(html, "og:description");

      if (!title && !image) {
        return { ok: false, reason: "No preview information was found. Enter the details manually." };
      }
      return {
        ok: true,
        preview: {
          title: decode(title).slice(0, 160),
          image,
          description: description.slice(0, 400),
          source: host,
        },
      };
    } catch {
      return {
        ok: false,
        reason: "That source blocked the preview or took too long. Enter the details manually.",
      };
    }
  });