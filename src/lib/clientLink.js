import { toast } from "sonner";
import { db } from "@/api/client";

const newToken = () => (crypto.randomUUID() + crypto.randomUUID()).replaceAll("-", "");

export const getClientLink = async (profileId) =>
  (await db.entities.ClientLink.filter({ profile_id: profileId }, { limit: 1 }))[0] ?? null;

const address = ({ token }) => `${window.location.origin}/homes/${token}`;

/** Copies the client's private page link, making it the first time. */
export async function copyClientLink(profileId) {
  let link;
  try {
    link = (await getClientLink(profileId)) ??
      (await db.entities.ClientLink.create({ profile_id: profileId, token: newToken() }));
  } catch {
    toast.error("The link could not be made. Please try again.");
    return;
  }
  try {
    await navigator.clipboard.writeText(address(link));
    toast.success("Link copied. Paste it in a text or email to the client.");
  } catch {
    // Some browsers refuse the clipboard after a wait, so show the link to copy by hand.
    toast.message("Copy this link for the client", { description: address(link), duration: 30000 });
  }
}

/** Stops the current link working. The next one copied is new. */
export async function turnOffClientLink(link) {
  try {
    await db.entities.ClientLink.delete(link.id);
    toast.success("The old link no longer works.");
  } catch {
    toast.error("The link could not be turned off.");
  }
}
