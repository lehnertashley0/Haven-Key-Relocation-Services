import { db } from "@/api/client";

const page = (result) => (Array.isArray(result) ? result : (result?.items ?? []));

export async function getMyProfile(email) {
  const items = page(
    await db.entities.RelocationProfile.filter(
      { customer_email: email },
      { sort: "-updated_date", limit: 1 },
    ),
  );
  return items[0] ?? null;
}

export async function getProfileById(id) {
  return db.entities.RelocationProfile.get(id);
}

export async function listProfiles() {
  return page(
    await db.entities.RelocationProfile.list({ sort: "-updated_date", limit: 1000 }),
  );
}

export async function listSpecialists() {
  return page(await db.entities.Specialist.list({ sort: "name", limit: 100 }));
}

export async function listProperties({ status } = {}) {
  const query = status ? { status } : {};
  return page(await db.entities.Property.filter(query, { sort: "-created_date", limit: 300 }));
}

export async function listRecommendationsFor(email) {
  return page(
    await db.entities.Recommendation.filter(
      { customer_email: email },
      { sort: "-created_date", limit: 200 },
    ),
  );
}

export async function listAllRecommendations() {
  return page(await db.entities.Recommendation.list({ sort: "-created_date", limit: 500 }));
}

export async function listMessagesFor(email) {
  return page(
    await db.entities.Message.filter({ customer_email: email }, { sort: "created_date", limit: 300 }),
  );
}

export async function listRecentMessages(limit = 50) {
  return page(await db.entities.Message.list({ sort: "-created_date", limit }));
}

export async function listNotifications(email) {
  return page(
    await db.entities.Notification.filter(
      { customer_email: email },
      { sort: "-created_date", limit: 50 },
    ),
  );
}

export async function listContactMessages() {
  return page(await db.entities.ContactMessage.list({ sort: "-created_date", limit: 500 }));
}

/** Property records the signed-in person may see, keyed by id, for joining recommendations client-side. */
export async function getPropertyIndex() {
  const properties = page(
    await db.entities.Property.filter({}, { sort: "-created_date", limit: 300 }),
  );
  return properties.reduce((acc, property) => {
    acc[property.id] = property;
    return acc;
  }, {});
}

/**
 * Keep only the recommendations whose property matches the client's chosen housing
 * type, so rental and purchase searches never mix on a dashboard.
 */
export function matchMoveType(recommendations, propertyIndex, moveType) {
  if (!moveType) return recommendations;
  return recommendations.filter(
    (recommendation) => propertyIndex?.[recommendation.property_id]?.listing_type === moveType,
  );
}

export const listOpenTasks = () =>
  db.entities.Task.filter({ status: "Open" }, { sort: "due_date", limit: 1000 });

export const listDoneTasks = () =>
  db.entities.Task.filter({ status: "Done" }, { sort: "-completed_at", limit: 100 });

export const listTasksFor = (profileId) =>
  db.entities.Task.filter({ profile_id: profileId }, { sort: "due_date", limit: 500 });

export const listAppointments = () =>
  db.entities.Appointment.list({ sort: "-starts_at", limit: 1000 });

export const listAppointmentsFor = (profileId) =>
  db.entities.Appointment.filter({ profile_id: profileId }, { sort: "starts_at", limit: 500 });

export const listPartners = () => db.entities.Partner.list({ sort: "name", limit: 1000 });

export const listActivitiesFor = (profileId) =>
  db.entities.ClientActivity.filter({ profile_id: profileId }, { sort: "-created_date", limit: 500 });

export const listSavedReplies = () => db.entities.SavedReply.list({ sort: "title", limit: 200 });

/** Adds a published property to a client's dashboard and tells them about it. */
export async function shareProperty(profile, property, { note = "", specialistName } = {}) {
  await db.entities.Recommendation.create({
    property_id: property.id,
    customer_email: profile.customer_email,
    customer_name: profile.customer_name,
    specialist_name: specialistName || "",
    note,
    status: "Recommended",
    sent_date: new Date().toISOString().slice(0, 10),
  });
  await db.entities.Notification.create({
    customer_email: profile.customer_email,
    title: "New property recommendation",
    body: `${property.title} in ${property.city}, ${property.state} was added to your shortlist.`,
    type: "Recommendation",
    read: false,
    link: "/dashboard/properties",
  });
}
