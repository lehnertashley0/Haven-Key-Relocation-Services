import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { db } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import useAsync from "@/hooks/useAsync";
import LoadingBlock from "@/components/app/LoadingBlock";
import MessageThread from "@/components/messaging/MessageThread";
import SpecialistCard from "@/components/dashboard/SpecialistCard";
import { getMyProfile, listMessagesFor, listSpecialists } from "@/lib/api";

export const Route = createFileRoute("/_authed/dashboard/messages")({
  component: CustomerMessages,
});

function CustomerMessages() {
  const { user } = useAuth();
  const [sending, setSending] = useState(false);
  const marked = useRef(false);

  const { data, loading, reload } = useAsync(async () => {
    if (!user?.email) return null;
    const [profile, messages, specialists] = await Promise.all([
      getMyProfile(user.email),
      listMessagesFor(user.email),
      listSpecialists(),
    ]);
    const specialist =
      specialists.find((s) => s.id === profile?.specialist_id) ||
      specialists.find((s) => s.name === profile?.specialist_name) ||
      null;
    return { profile, messages, specialist };
  }, [user?.email]);

  useEffect(() => {
    if (marked.current || !data?.messages?.length) return;
    const unread = data.messages.filter((m) => m.sender_role === "Specialist" && !m.read);
    if (!unread.length) return;
    marked.current = true;
    Promise.all(unread.map((m) => db.entities.Message.update(m.id, { read: true }))).catch(
      () => {},
    );
  }, [data?.messages]);

  const send = async (body) => {
    setSending(true);
    try {
      await db.entities.Message.create({
        customer_email: user.email,
        customer_name: data?.profile?.customer_name || user.full_name || "",
        sender_role: "Customer",
        sender_name: data?.profile?.customer_name || user.full_name || "Client",
        body,
        read: false,
      });
      reload();
    } catch {
      toast.error("Your message did not send. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (loading) return <LoadingBlock rows={2} />;

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Messages</p>
        <h1 className="mt-3 font-heading text-[30px] font-light leading-tight text-ink sm:text-[34px]">
          Your conversation
        </h1>
        <p className="mt-2 text-[12.5px] text-muted-foreground">
          Private to you and your relocation specialist.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <MessageThread
          messages={data?.messages || []}
          viewerRole="Customer"
          onSend={send}
          sending={sending}
          emptyText="No messages yet. Ask your specialist about the market, a recommendation, or timing for your move."
        />
        <div className="space-y-5">
          <SpecialistCard specialist={data?.specialist} compact />
          <div className="rounded-2xl border border-border/70 bg-card p-6">
            <p className="font-heading text-[15px] text-ink">Good things to ask</p>
            <ul className="mt-3 space-y-2.5 text-[12px] leading-relaxed text-muted-foreground">
              <li>Which neighborhoods fit my budget and commute?</li>
              <li>Can you research more options in a specific ZIP?</li>
              <li>What is the lease or offer timeline in this market?</li>
              <li>Are there pet-friendly buildings I should know about?</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}