import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { db } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import useAsync from "@/hooks/useAsync";
import LoadingBlock from "@/components/app/LoadingBlock";
import MessageThread from "@/components/messaging/MessageThread";
import { useWorkspace } from "@/components/admin/AdminWorkspace";
import { PageHeader } from "@/components/admin/parts";
import SavedReplies from "@/components/admin/SavedReplies";
import { ClientLink } from "@/components/admin/WorkItems";
import { listProfiles, listRecentMessages } from "@/lib/api";
import { initials, relativeDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/messages")({
  component: AdminMessages,
});

function AdminMessages() {
  const { user } = useAuth();
  const { version, refresh } = useWorkspace();
  const [activeEmail, setActiveEmail] = useState(null);
  const [sending, setSending] = useState(false);

  const { data, error } = useAsync(async () => {
    const [messages, profiles] = await Promise.all([listRecentMessages(300), listProfiles()]);
    return { messages, profiles };
  }, [version]);

  const conversations = useMemo(() => {
    const map = new Map();
    (data?.messages || []).forEach((message) => {
      const entry = map.get(message.customer_email) || {
        email: message.customer_email,
        name: message.customer_name || message.customer_email,
        messages: [],
        unread: 0,
        last: message,
      };
      entry.messages.push(message);
      if (message.sender_role === "Customer" && !message.read) entry.unread += 1;
      if (new Date(message.created_date) > new Date(entry.last.created_date)) entry.last = message;
      map.set(message.customer_email, entry);
    });
    return [...map.values()].sort(
      (a, b) => new Date(b.last.created_date) - new Date(a.last.created_date),
    );
  }, [data?.messages]);

  const selected = conversations.find((c) => c.email === activeEmail) || conversations[0] || null;
  const profile = (data?.profiles || []).find((p) => p.customer_email === selected?.email);
  const thread = selected
    ? [...selected.messages].sort((a, b) => new Date(a.created_date) - new Date(b.created_date))
    : [];

  // Opening a conversation, or answering it, marks the client's messages read.
  const markRead = async (conversation) => {
    const unread = conversation.messages.filter((m) => m.sender_role === "Customer" && !m.read);
    if (!unread.length) return;
    await Promise.all(unread.map((m) => db.entities.Message.update(m.id, { read: true }))).catch(() => {});
    refresh();
  };

  const openEmail = activeEmail && selected?.email;
  useEffect(() => {
    if (openEmail) markRead(selected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openEmail]);

  const send = async (body) => {
    if (!selected) return;
    setSending(true);
    try {
      await db.entities.Message.create({
        customer_email: selected.email,
        customer_name: selected.name,
        sender_role: "Specialist",
        sender_name: profile?.specialist_name || user?.full_name || "Haven & Key team",
        body,
        read: false,
      });
      setActiveEmail(selected.email);
      refresh();
    } catch {
      toast.error("The message did not send.");
    } finally {
      setSending(false);
    }
  };

  if (!data && !error) return <LoadingBlock rows={3} />;
  if (error) return <p className="text-[13px] text-destructive">Messages could not load. Refresh the page.</p>;

  return (
    <div className="space-y-6">
      <PageHeader title="Messages" subtitle="Your conversations with clients" />

      {conversations.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-sand/30 px-6 py-12 text-center text-[12.5px] text-muted-foreground">
          No conversations yet. Clients can message you from their dashboard once their profile exists.
        </p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
          <div className="max-h-[560px] overflow-y-auto rounded-2xl border border-border/70 bg-card">
            {conversations.map((conversation) => (
              <button
                key={conversation.email}
                onClick={() => setActiveEmail(conversation.email)}
                className={`flex w-full items-start gap-3 border-b border-border/60 px-4 py-3.5 text-left last:border-b-0 ${
                  selected?.email === conversation.email ? "bg-sage/[0.08]" : "hover:bg-sand/40"
                }`}
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand text-[10px] font-semibold text-sage-deep">
                  {initials(conversation.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-[12.5px] font-medium text-ink">{conversation.name}</span>
                    {conversation.unread > 0 && (
                      <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-sage-deep px-1 text-[9px] font-semibold text-ivory">
                        {conversation.unread}
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                    {conversation.last.body}
                  </span>
                  <span className="mt-1 block text-[10px] text-muted-foreground">
                    {relativeDate(conversation.last.created_date)}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="font-heading text-[17px] text-ink">{selected?.name}</p>
                <p className="text-[11px] text-muted-foreground">
                  {selected?.email}
                  {profile?.specialist_name ? ` · Specialist: ${profile.specialist_name}` : ""}
                </p>
              </div>
              {profile && (
                <ClientLink profile={profile} className="text-[12.5px] font-medium text-ink underline underline-offset-2">
                  Open client
                </ClientLink>
              )}
            </div>
            <MessageThread
              key={selected?.email}
              tools={(setDraft) => <SavedReplies customerName={selected?.name} onPick={setDraft} />}
              messages={thread}
              viewerRole="Specialist"
              onSend={send}
              sending={sending}
              emptyText="No messages in this thread yet."
            />
          </div>
        </div>
      )}
    </div>
  );
}