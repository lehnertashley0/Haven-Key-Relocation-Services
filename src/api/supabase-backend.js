import { createClient } from "@supabase/supabase-js";

/**
 * Tables and the fields the site may write. The database fills in id, dates and
 * created_by_id, and its access rules (supabase/migrations) decide who may do what.
 */
const TABLES = {
  ContactMessage: {
    table: "contact_messages",
    fields: ["name", "email", "phone", "message", "status"],
  },
  Message: {
    table: "messages",
    fields: ["customer_email", "customer_name", "sender_role", "sender_name", "body", "read"],
  },
  Notification: {
    table: "notifications",
    fields: ["customer_email", "title", "body", "type", "read", "link"],
  },
  Property: {
    table: "properties",
    fields: [
      "title", "address", "city", "state", "zip", "listing_type", "price", "bedrooms", "bathrooms",
      "sqft", "property_type", "description", "photos", "listing_source", "external_url",
      "specialist_notes", "availability_verified_date", "status", "is_sample", "added_by",
    ],
  },
  Recommendation: {
    table: "recommendations",
    fields: [
      "property_id", "customer_email", "customer_name", "specialist_name", "note", "status", "sent_date",
    ],
  },
  RelocationProfile: {
    table: "relocation_profiles",
    // Team notes sit in their own admin-only table; for a client this comes back empty.
    select: "*, relocation_profile_notes(admin_notes)",
    fields: [
      "customer_email", "customer_name", "phone", "current_city", "current_state", "destination_city",
      "destination_state", "preferred_zip_codes", "relocation_date", "move_type", "max_budget",
      "bedrooms", "bathrooms", "property_type", "min_sqft", "has_pets", "pet_details",
      "parking_requirements", "desired_neighborhoods", "additional_preferences", "specialist_id",
      "specialist_name", "stage", "profile_complete",
    ],
  },
  Specialist: {
    table: "specialists",
    fields: ["name", "title", "email", "phone", "photo_url", "bio", "regions", "active"],
  },
  Task: {
    table: "tasks",
    fields: [
      "title", "details", "due_date", "priority", "status", "completed_at", "profile_id", "specialist_id",
    ],
  },
  Appointment: {
    table: "appointments",
    fields: [
      "title", "kind", "starts_at", "duration_minutes", "location", "notes", "status", "profile_id",
      "specialist_id",
    ],
  },
  Partner: {
    table: "partners",
    fields: [
      "name", "category", "contact_name", "email", "phone", "website", "service_area", "notes", "preferred",
    ],
  },
  ClientActivity: {
    table: "client_activities",
    fields: ["profile_id", "kind", "body", "author_name"],
  },
  SavedReply: {
    table: "saved_replies",
    fields: ["title", "body"],
  },
  ClientLink: {
    table: "client_links",
    fields: ["profile_id", "token"],
  },
};

// These columns take a date, an id or one of a fixed list, so "nothing" is null and not "".
const EMPTY_IS_NULL = new Set([
  "relocation_date", "availability_verified_date", "sent_date", "specialist_id", "property_type", "move_type",
  "due_date", "completed_at", "profile_id",
]);

function toRow(fields, values) {
  return Object.fromEntries(
    fields
      .filter((field) => values[field] !== undefined)
      .map((field) => [field, values[field] === "" && EMPTY_IS_NULL.has(field) ? null : values[field]]),
  );
}

// Empty columns are left out, so a form's own defaults apply to them.
function toRecord({ relocation_profile_notes: notes, ...row }) {
  if (notes) row.admin_notes = notes.admin_notes;
  return Object.fromEntries(Object.entries(row).filter(([, value]) => value !== null));
}

function unwrap({ data, error, status }) {
  if (error) throw Object.assign(new Error(error.message), { status: error.status ?? status });
  return data;
}

function entity(supabase, { table, fields, select = "*" }) {
  const get = async (id) =>
    toRecord(unwrap(await supabase.from(table).select(select).eq("id", id).single()));

  const filter = async (query = {}, { sort, limit } = {}) => {
    let request = supabase.from(table).select(select).match(query);
    if (sort) request = request.order(sort.replace(/^-/, ""), { ascending: !sort.startsWith("-") });
    if (limit) request = request.limit(limit);
    return unwrap(await request).map(toRecord);
  };

  return {
    get,
    filter,
    list: (options) => filter({}, options),
    async create(values) {
      const request = supabase.from(table).insert(toRow(fields, values));
      // A signed-out visitor may send the contact form but not read it back.
      if (table === "contact_messages") return void unwrap(await request);
      return toRecord(unwrap(await request.select(select).single()));
    },
    async update(id, patch) {
      if (table === "relocation_profiles" && patch.admin_notes !== undefined) {
        unwrap(
          await supabase
            .from("relocation_profile_notes")
            .upsert({ profile_id: id, admin_notes: patch.admin_notes }),
        );
      }
      const row = toRow(fields, patch);
      if (!Object.keys(row).length) return get(id);
      return toRecord(unwrap(await supabase.from(table).update(row).eq("id", id).select(select).single()));
    },
    async delete(id) {
      // A delete the access rules refuse matches no row and reports no error.
      const deleted = unwrap(await supabase.from(table).delete().eq("id", id).select("id"));
      if (!deleted.length) throw Object.assign(new Error("Nothing was deleted."), { status: 403 });
    },
  };
}

// Without this check, a provider that is off sends the visitor to a page of raw error text.
async function providerIsOn(url, publishableKey, provider) {
  const response = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: publishableKey } });
  return response.ok && (await response.json()).external?.[provider] === true;
}

function createAuth(supabase, url, publishableKey) {
  let verifiedResetToken = null;

  return {
    // me() answers this for certain: after Google sign-in the session is still in the URL.
    hasSession: () => true,
    async me() {
      const { session } = unwrap(await supabase.auth.getSession());
      const user =
        session &&
        unwrap(
          await supabase
            .from("profiles")
            .select("id, email, full_name, role")
            .eq("id", session.user.id)
            .maybeSingle(),
        );
      if (!user) throw Object.assign(new Error("Not signed in"), { status: 401 });
      return user;
    },
    async login({ email, password }) {
      unwrap(await supabase.auth.signInWithPassword({ email, password }));
    },
    async loginWithProvider(provider, returnTo) {
      if (!(await providerIsOn(url, publishableKey, provider))) {
        throw new Error("Google sign-in is not available yet. Please use your email and password.");
      }
      unwrap(
        await supabase.auth.signInWithOAuth({
          provider,
          options: { redirectTo: window.location.origin + returnTo },
        }),
      );
    },
    async register({ email, password }) {
      const { user } = unwrap(await supabase.auth.signUp({ email, password }));
      // Supabase answers a repeated sign-up with a user that has no identities, and sends no email.
      if (user?.identities?.length === 0) {
        throw new Error("An account with that email already exists. Log in instead.");
      }
    },
    async verifyOtp({ email, code }) {
      unwrap(await supabase.auth.verifyOtp({ email, token: code, type: "email" }));
    },
    async resendOtp(email) {
      unwrap(await supabase.auth.resend({ type: "signup", email }));
    },
    async resetPasswordRequest(email) {
      unwrap(await supabase.auth.resetPasswordForEmail(email));
    },
    // The reset email links to /reset-password?token={{ .TokenHash }}. A token works once, so
    // a second try, after a password that was refused, continues with the session it opened.
    async resetPassword({ resetToken, newPassword }) {
      if (verifiedResetToken !== resetToken) {
        unwrap(await supabase.auth.verifyOtp({ token_hash: resetToken, type: "recovery" }));
        verifiedResetToken = resetToken;
      }
      unwrap(await supabase.auth.updateUser({ password: newPassword }));
      await supabase.auth.signOut({ scope: "local" });
    },
    async logout() {
      await supabase.auth.signOut({ scope: "local" });
    },
    async getAccessToken() {
      return unwrap(await supabase.auth.getSession()).session?.access_token ?? null;
    },
  };
}

const PHOTO_BUCKET = "property-photos";

function createStorage(supabase) {
  return {
    async uploadPublicFile({ file }) {
      const extension = file.name.match(/\.([a-z0-9]+)$/i)?.[1].toLowerCase() ?? "jpg";
      const path = `${crypto.randomUUID()}.${extension}`;
      const bucket = supabase.storage.from(PHOTO_BUCKET);
      unwrap(await bucket.upload(path, file, { contentType: file.type }));
      return { file_url: bucket.getPublicUrl(path).data.publicUrl };
    },
  };
}

export function createSupabaseBackend(url, publishableKey) {
  const inBrowser = typeof window !== "undefined";
  const supabase = createClient(url, publishableKey, {
    auth: {
      flowType: "pkce",
      persistSession: inBrowser,
      autoRefreshToken: inBrowser,
      detectSessionInUrl: inBrowser,
    },
  });
  return {
    entities: Object.fromEntries(
      Object.entries(TABLES).map(([name, config]) => [name, entity(supabase, config)]),
    ),
    auth: createAuth(supabase, url, publishableKey),
    storage: createStorage(supabase),
    /** The homes behind a client's private link, or null if the link is unknown or turned off. */
    sharedHomes: async (token) => unwrap(await supabase.rpc("shared_homes", { p_token: token })),
  };
}

/** For server functions: a client that acts as the signed-in caller, under the same access rules. */
export function createCallerClient(url, publishableKey, token) {
  return createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
}

/** For server functions: whether this access token belongs to a signed-in administrator. */
export async function isAdminToken(url, publishableKey, token) {
  if (!token) return false;
  const supabase = createCallerClient(url, publishableKey, token);
  const { data, error } = await supabase.auth.getUser(token);
  if (error) return false;
  const profile = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  return profile.data?.role === "admin";
}
