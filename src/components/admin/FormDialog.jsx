import { useId, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import FieldSelect from "@/components/app/FieldSelect";

// The select component cannot hold an empty value, so "nothing chosen" needs a stand-in.
const NONE = "none";

function Field({ field, value, onChange }) {
  const id = useId();
  const { label, type = "text", options, none, hint, full, ...input } = field;

  if (type === "switch") {
    return (
      <div className="flex items-center justify-between rounded-xl border border-border/80 bg-ivory/60 px-4 py-3 sm:col-span-2">
        <Label htmlFor={id} className="text-[13px]">
          {label}
        </Label>
        <Switch id={id} checked={!!value} onCheckedChange={onChange} />
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${full || type === "textarea" ? "sm:col-span-2" : ""} ${type === "select" ? "[&_button]:h-9" : ""}`}>
      <Label htmlFor={id}>{label}</Label>
      {type === "select" ? (
        <FieldSelect
          id={id}
          value={value || (none ? NONE : "")}
          onChange={(next) => onChange(next === NONE ? "" : next)}
          options={none ? [{ value: NONE, label: none }, ...options] : options}
        />
      ) : type === "textarea" ? (
        <Textarea
          id={id}
          rows={input.rows || 3}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={input.placeholder}
          required={input.required}
          maxLength={input.maxLength}
        />
      ) : (
        <Input
          id={id}
          type={type}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={input.placeholder}
          required={input.required}
          disabled={input.disabled}
          min={input.min}
          step={input.step}
          maxLength={input.maxLength}
        />
      )}
      {hint && <p className="text-[11.5px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

/**
 * One pop-up form for every simple record in the portal. `fields` describes the inputs;
 * `onSubmit` receives the values and may throw an error whose message is shown.
 */
export default function FormDialog({ title, description, fields, initial, submitLabel, onSubmit, onDelete, onClose }) {
  const [form, setForm] = useState(() => ({ ...initial }));
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  const run = async (action, fallback) => {
    setBusy(true);
    setError("");
    try {
      await action();
      onClose();
    } catch (err) {
      setError(err?.message || fallback);
      setBusy(false);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    const values = Object.fromEntries(
      fields.map(({ name, type }) => {
        const value = form[name];
        if (type === "number") return [name, value === "" || value == null ? null : Number(value)];
        if (type === "switch") return [name, !!value];
        return [name, typeof value === "string" ? value.trim() : (value ?? "")];
      }),
    );
    const missing = fields.find((field) => field.required && values[field.name] === "");
    if (missing) return setError(`${missing.label} is required.`);
    run(() => onSubmit(values), "That could not be saved. Please try again.");
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-xl overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-[22px] font-normal">{title}</DialogTitle>
          <DialogDescription className="text-[12.5px]">{description}</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <Field
              key={field.name}
              field={field}
              value={form[field.name]}
              onChange={(value) => setForm((prev) => ({ ...prev, [field.name]: value }))}
            />
          ))}

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[12.5px] text-destructive sm:col-span-2"
            >
              {error}
            </p>
          )}

          <div className="flex items-center gap-2 border-t border-border/70 pt-4 sm:col-span-2">
            {onDelete && (
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() =>
                  confirming ? run(onDelete, "That could not be deleted.") : setConfirming(true)
                }
                className={`rounded-full text-destructive hover:text-destructive ${confirming ? "bg-destructive/10" : ""}`}
              >
                {confirming ? "Yes, delete it" : "Delete"}
              </Button>
            )}
            <Button type="button" variant="outline" onClick={onClose} className="ml-auto rounded-full">
              Cancel
            </Button>
            <Button type="submit" disabled={busy} className="rounded-full bg-ink px-6 text-ivory">
              {busy ? "Saving…" : submitLabel || "Save"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
