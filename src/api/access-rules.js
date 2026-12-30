/**
 * Who may do what with each kind of record. The demo backend enforces these, and the
 * Supabase row-level security policies must match them.
 */
const isAdmin = (user) => user?.role === "admin";
const ownsEmail = (user, record) => !!user && record.customer_email === user.email;
const createdBy = (user, record) => !!user && record.created_by_id === user.id;

const adminOnly = (user) => isAdmin(user);
const clientOrAdmin = (user, record) => ownsEmail(user, record) || isAdmin(user);

const TEAM_ONLY = { create: adminOnly, read: adminOnly, update: adminOnly, delete: adminOnly };

export const ACCESS = {
  ContactMessage: {
    create: () => true,
    read: (user, record) => createdBy(user, record) || isAdmin(user),
    update: adminOnly,
    delete: adminOnly,
  },
  Message: { create: clientOrAdmin, read: clientOrAdmin, update: clientOrAdmin, delete: adminOnly },
  Notification: { create: adminOnly, read: clientOrAdmin, update: clientOrAdmin, delete: adminOnly },
  Property: {
    create: adminOnly,
    // A client sees a property only once the team has shared it with them.
    read: (user, record, data) =>
      isAdmin(user) ||
      (record.status === "Published" &&
        data.Recommendation.some((shared) => shared.property_id === record.id && ownsEmail(user, shared))),
    update: adminOnly,
    delete: adminOnly,
  },
  Recommendation: { create: adminOnly, read: clientOrAdmin, update: clientOrAdmin, delete: adminOnly },
  RelocationProfile: {
    create: (user) => !!user,
    read: (user, record) => createdBy(user, record) || clientOrAdmin(user, record),
    update: (user, record) => createdBy(user, record) || clientOrAdmin(user, record),
    delete: adminOnly,
  },
  Specialist: { create: adminOnly, read: () => true, update: adminOnly, delete: adminOnly },
  Task: TEAM_ONLY,
  Appointment: TEAM_ONLY,
  Partner: TEAM_ONLY,
  ClientActivity: TEAM_ONLY,
  SavedReply: TEAM_ONLY,
  ClientLink: TEAM_ONLY,
};
