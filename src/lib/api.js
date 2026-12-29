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
    await db.entities.RelocationProfile.list({ sort: "-updated_date", limit: 200 }),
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
  return page(await db.entities.ContactMessage.list({ sort: "-created_date", limit: 100 }));
}

/** Published property records keyed by id, for joining recommendations client-side. */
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