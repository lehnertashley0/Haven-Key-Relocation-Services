import { createServerFn } from "@tanstack/react-start";
import { isDemo } from "@/api/client";
import { callerDatabase, callerIsAdmin } from "@/lib/caller.server";
import { sampleListings } from "@/lib/sampleListings";
import { withAccessToken } from "@/lib/server-fns";
import {
  buildRequest,
  cleanCriteria,
  PROVIDERS,
  readListings,
  sourceFor,
} from "@/lib/listing-sources";

const keyFor = (provider) =>
  process.env[{ listingrail: "LISTINGRAIL_API_KEY", apify: "APIFY_TOKEN" }[provider]]?.trim();
const refuse = (reason) => ({ ok: false, reason });

/** Which services are connected, how much of each free allowance is left, and recent searches. */
export const getListingSearchStatus = createServerFn({ method: "GET" })
  .middleware([withAccessToken])
  .handler(async () => {
    if (!(await callerIsAdmin())) throw new Error("Only administrators can search listings.");
    if (isDemo) {
      return {
        providers: { listingrail: { ready: true, left: 240 }, apify: { ready: true, left: 1200 } },
        recent: [],
      };
    }
    const supabase = callerDatabase();
    const [usage, recent] = await Promise.all([
      supabase.rpc("listing_search_usage"),
      supabase
        .from("listing_searches")
        .select("id, criteria, results, created_date")
        .not("results", "is", null)
        .order("created_date", { ascending: false })
        .limit(6),
    ]);
    if (usage.error || recent.error) throw new Error("The search page could not load.");
    return {
      providers: Object.fromEntries(
        usage.data.map(({ provider, used, cap }) => [
          provider,
          { ready: !!keyFor(provider), left: Math.max(0, cap - used) },
        ]),
      ),
      recent: recent.data,
    };
  });

// What to tell the team when a service refuses. Listingrail charges nothing for any of these.
function refusal(status, name) {
  if (status === 401 || status === 403) return `${name} did not accept the key saved in Vercel.`;
  if (status === 402) return `${name}'s free listings for this month are used up.`;
  if (status === 429) return `${name} is busy. Wait a few seconds and search again.`;
  return `${name} could not read that site just now. Try again in a minute, or pick another site.`;
}

/**
 * Runs one search. The listings are set aside in the database before the service is called, so
 * searches can never add up to more than the free allowance, even if two start at once.
 */
export const searchListings = createServerFn({ method: "POST" })
  .middleware([withAccessToken])
  .validator(cleanCriteria)
  .handler(async ({ data: criteria }) => {
    if (!(await callerIsAdmin())) return refuse("Only administrators can search listings.");
    if (isDemo) return { ok: true, criteria, listings: sampleListings(criteria) };

    const { provider } = sourceFor(criteria.source);
    const { name } = PROVIDERS[provider];
    const key = keyFor(provider);
    if (!key) return refuse(`${name} is not connected yet.`);

    const supabase = callerDatabase();
    const reserved = await supabase.rpc("reserve_listing_search", {
      p_provider: provider,
      p_source: criteria.source,
      p_criteria: criteria,
      p_count: criteria.count,
    });
    if (reserved.error) return refuse("The search could not start. Please try again.");
    const [reservation] = reserved.data;
    if (!reservation) {
      return refuse(`The free ${name} listings are used up for now. They free up again 31 days after each search.`);
    }
    const settle = (values) =>
      supabase.from("listing_searches").update(values).eq("id", reservation.id);

    let body;
    try {
      const { url, options } = buildRequest(criteria, reservation.granted, key);
      const response = await fetch(url, { ...options, signal: AbortSignal.timeout(55000) });
      if (!response.ok) {
        console.error(`Listing search: ${name} answered ${response.status}`);
        // A failed Apify run may have cost something, so its listings stay counted.
        if (provider === "listingrail" || response.status < 500) await settle({ listings_used: 0 });
        return refuse(refusal(response.status, name));
      }
      body = await response.json();
    } catch (error) {
      // The service may still have charged for it, so the listings stay counted.
      console.error(`Listing search: ${name} failed`, error?.name);
      return refuse(`${name} took too long to answer. Try again, or pick another site.`);
    }

    const listings = readListings(criteria, body);
    const returned = Array.isArray(body) ? body.length : (body?.credits_used ?? body?.listings?.length);
    await settle({ listings_used: returned ?? reservation.granted, results: listings });
    return { ok: true, criteria, listings };
  });
