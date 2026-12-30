import { ACCESS } from "@/api/access-rules";
import { createSeed, DEMO_USERS } from "@/api/demo-seed";

const DATA_KEY = "haven-key-demo-data";
const USERS_KEY = "haven-key-demo-users";
const SESSION_KEY = "haven-key-demo-session";

const newId = () => crypto.randomUUID();

function read(key, fallback) {
  try {
    return JSON.parse(window.localStorage.getItem(key)) ?? fallback();
  } catch {
    return fallback();
  }
}
const write = (key, value) => window.localStorage.setItem(key, JSON.stringify(value));

// Data saved by an older version of the site may lack newer kinds of record.
const loadData = () => {
  const stored = read(DATA_KEY, createSeed);
  return "ClientLink" in stored ? stored : { ...createSeed(), ...stored };
};
const loadUsers = () => read(USERS_KEY, () => DEMO_USERS);
const currentUser = () => {
  const id = window.localStorage.getItem(SESSION_KEY);
  return id ? (loadUsers().find((user) => user.id === id) ?? null) : null;
};

function fail(message, status) {
  throw Object.assign(new Error(message), { status });
}

function sortRecords(records, sort) {
  if (!sort) return records;
  const descending = sort.startsWith("-");
  const key = descending ? sort.slice(1) : sort;
  return [...records].sort((a, b) => {
    const order = String(a[key] ?? "").localeCompare(String(b[key] ?? ""));
    return descending ? -order : order;
  });
}

function entity(name) {
  const rules = ACCESS[name];
  const find = (data, id) => data[name].find((record) => record.id === id) ?? fail(`${name} not found`, 404);
  const check = (action, record) => {
    if (!rules[action](currentUser(), record, loadData())) fail("You do not have access to do that.", 403);
  };

  const filter = async (query = {}, { sort, limit } = {}) => {
    const user = currentUser();
    const data = loadData();
    const matches = data[name].filter(
      (record) =>
        rules.read(user, record, data) && Object.entries(query).every(([key, value]) => record[key] === value),
    );
    return sortRecords(matches, sort).slice(0, limit ?? matches.length);
  };

  return {
    filter,
    list: (options) => filter({}, options),
    async get(id) {
      const record = find(loadData(), id);
      check("read", record);
      return record;
    },
    async create(values) {
      const now = new Date().toISOString();
      const record = {
        ...values,
        id: newId(),
        created_date: now,
        updated_date: now,
        created_by_id: currentUser()?.id ?? null,
      };
      check("create", record);
      const data = loadData();
      data[name].push(record);
      write(DATA_KEY, data);
      return record;
    },
    async update(id, patch) {
      const data = loadData();
      const record = find(data, id);
      check("update", record);
      Object.assign(record, patch, { id, updated_date: new Date().toISOString() });
      write(DATA_KEY, data);
      return record;
    },
    async delete(id) {
      const data = loadData();
      check("delete", find(data, id));
      data[name] = data[name].filter((record) => record.id !== id);
      write(DATA_KEY, data);
    },
  };
}

const normalize = (email) => email.trim().toLowerCase();

// Accounts exist only in this browser. Passwords are never checked or stored.
const auth = {
  hasSession: () => !!window.localStorage.getItem(SESSION_KEY),
  async me() {
    return currentUser() ?? fail("Not signed in", 401);
  },
  async login({ email }) {
    const user =
      loadUsers().find((candidate) => candidate.email === normalize(email)) ??
      fail("Invalid email or password", 401);
    window.localStorage.setItem(SESSION_KEY, user.id);
  },
  async loginWithProvider() {
    fail("Google sign-in turns on once the site is connected to its sign-in service.");
  },
  async register({ email }) {
    if (loadUsers().some((user) => user.email === normalize(email))) {
      fail("An account with that email already exists. Log in instead.");
    }
  },
  // No email is sent in demo mode, so any six digits finish the sign-up.
  async verifyOtp({ email }) {
    const users = loadUsers();
    const user = { id: newId(), email: normalize(email), full_name: "", role: "user" };
    write(USERS_KEY, [...users, user]);
    window.localStorage.setItem(SESSION_KEY, user.id);
  },
  async resendOtp() {},
  async resetPasswordRequest() {},
  async resetPassword() {},
  async logout() {
    window.localStorage.removeItem(SESSION_KEY);
  },
};

const storage = {
  uploadPublicFile: ({ file }) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ file_url: reader.result });
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    }),
};

async function sharedHomes(token) {
  const data = loadData();
  const link = data.ClientLink.find((record) => record.token === token);
  const profile = link && data.RelocationProfile.find(({ id }) => id === link.profile_id);
  if (!profile) return null;
  return data.Recommendation
    .filter((shared) => shared.customer_email === profile.customer_email && shared.status !== "Rejected")
    .map(({ property_id, note }) => ({ ...data.Property.find(({ id }) => id === property_id), note }))
    .filter((home) => home.status === "Published")
    .reverse();
}

export function createDemoBackend() {
  const entities = Object.fromEntries(Object.keys(ACCESS).map((name) => [name, entity(name)]));
  return { entities, auth, storage, sharedHomes };
}
