import { useState } from "react";
import { MessageSquareText, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/api/client";
import useAsync from "@/hooks/useAsync";
import FormDialog from "@/components/admin/FormDialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { STARTER_REPLIES } from "@/lib/adminOptions";
import { listSavedReplies } from "@/lib/api";
import { firstName } from "@/lib/format";

const FIELDS = [
  { name: "title", label: "Name", full: true, required: true, maxLength: 200, placeholder: "Welcome" },
  {
    name: "body", label: "Message", type: "textarea", rows: 6, required: true, maxLength: 5000,
    hint: "Write {name} where the client's first name should go.",
  },
];

// "The Whitfield Family" has no first name to greet.
const greetingName = (name) => (/^the\s/i.test(name || "") ? name : firstName(name));

/** Ready-made messages. Choosing one puts its text in the message box, to edit before sending. */
export default function SavedReplies({ customerName, onPick }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const { data, loading, error, reload } = useAsync(() => listSavedReplies(), []);
  const replies = data || [];

  const edit = (reply) => {
    setOpen(false);
    setEditing(reply);
  };

  const addStarters = async () => {
    try {
      await Promise.all(STARTER_REPLIES.map((reply) => db.entities.SavedReply.create(reply)));
      reload();
    } catch {
      toast.error("The starter replies could not be added.");
    }
  };

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] font-medium text-muted-foreground hover:bg-sand/60 hover:text-ink">
          <MessageSquareText className="h-3.5 w-3.5" /> Saved replies
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[320px] rounded-2xl p-2">
          <ul className="max-h-[300px] overflow-y-auto">
            {replies.map((reply) => (
              <li key={reply.id} className="flex items-center rounded-xl hover:bg-sand/50">
                <button
                  type="button"
                  onClick={() => {
                    onPick(reply.body.replaceAll("{name}", greetingName(customerName)));
                    setOpen(false);
                  }}
                  className="min-w-0 flex-1 px-3 py-2.5 text-left"
                >
                  <span className="block text-[13px] font-medium text-ink">{reply.title}</span>
                  <span className="block truncate text-[12px] text-muted-foreground">{reply.body}</span>
                </button>
                <button
                  type="button"
                  onClick={() => edit(reply)}
                  aria-label={`Edit ${reply.title}`}
                  className="p-3 text-muted-foreground hover:text-ink"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
          {replies.length === 0 && (
            <div className="px-3 py-3 text-[12.5px] leading-relaxed text-muted-foreground">
              {error ? "Saved replies could not load." : loading ? "Loading…" : (
                <>
                  Save the messages you send often.{" "}
                  <button type="button" onClick={addStarters} className="font-medium text-ink underline underline-offset-2">
                    Start with {STARTER_REPLIES.length} ready-made ones
                  </button>
                </>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={() => edit({})}
            className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-border/60 px-3 py-2.5 text-[13px] font-medium text-ink hover:bg-sand/50"
          >
            <Plus className="h-4 w-4" /> New saved reply
          </button>
        </PopoverContent>
      </Popover>

      {editing && (
        <FormDialog
          title={editing.id ? "Edit saved reply" : "New saved reply"}
          description="Only your team sees this list."
          fields={FIELDS}
          initial={editing}
          onClose={() => setEditing(null)}
          onSubmit={async (values) => {
            if (editing.id) await db.entities.SavedReply.update(editing.id, values);
            else await db.entities.SavedReply.create(values);
            reload();
          }}
          onDelete={
            editing.id
              ? async () => {
                  await db.entities.SavedReply.delete(editing.id);
                  reload();
                }
              : undefined
          }
        />
      )}
    </>
  );
}
