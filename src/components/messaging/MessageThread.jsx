import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { relativeDate, initials } from "@/lib/format";

export default function MessageThread({ messages, viewerRole, onSend, sending, emptyText, tools }) {
  const [draft, setDraft] = useState("");
  const bottom = useRef(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length]);

  const submit = async (event) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body) return;
    await onSend(body);
    setDraft("");
  };

  return (
    <div className="flex h-[560px] flex-col rounded-2xl border border-border/70 bg-card">
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center px-6 text-center">
            <p className="max-w-xs text-[12.5px] leading-relaxed text-muted-foreground">
              {emptyText || "No messages yet. Start the conversation below."}
            </p>
          </div>
        ) : (
          messages.map((message) => {
            const mine = message.sender_role === viewerRole;
            return (
              <div key={message.id} className={`flex gap-2.5 ${mine ? "flex-row-reverse" : ""}`}>
                <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sand text-[9.5px] font-semibold text-sage-deep">
                  {initials(message.sender_name || message.sender_role)}
                </span>
                <div className={`max-w-[78%] ${mine ? "items-end text-right" : ""} flex flex-col`}>
                  <div
                    className={`rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed ${
                      mine
                        ? "rounded-tr-sm bg-ink text-ivory"
                        : "rounded-tl-sm bg-sand/80 text-ink"
                    }`}
                  >
                    {message.body}
                  </div>
                  <span className="mt-1 text-[10px] text-muted-foreground">
                    {message.sender_name || message.sender_role} · {relativeDate(message.created_date)}
                  </span>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottom} />
      </div>

      <form onSubmit={submit} className="border-t border-border/70 p-3">
        {tools && <div className="mb-2">{tools(setDraft)}</div>}
        <div className="flex items-end gap-2">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit(e);
              }
            }}
            rows={2}
            placeholder="Write a message…"
            className="min-h-[46px] resize-none rounded-xl border-border/80 bg-ivory/60 text-[13px]"
          />
          <button
            type="submit"
            disabled={sending || !draft.trim()}
            className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl bg-ink text-ivory transition-opacity disabled:opacity-40"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}