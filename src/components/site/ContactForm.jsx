import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Mail, Clock, MapPin } from "lucide-react";
import { db } from "@/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const EMPTY = { name: "", email: "", phone: "", message: "" };

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle");

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("sending");
    try {
      await db.entities.ContactMessage.create({ ...form, status: "New" });
      setForm(EMPTY);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
      <form onSubmit={handleSubmit} className="rounded-2xl border border-border/70 bg-card p-7 sm:p-9">
        <h2 className="font-heading text-[22px] text-ink">Send us a note</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
          Tell us about your move and we will reply personally. If you already know your destination,
          starting a relocation profile is faster.
        </p>

        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" required value={form.name} onChange={set("name")} placeholder="Jordan Ellis" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={form.email}
              onChange={set("email")}
              placeholder="you@email.com"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="phone">Phone (optional)</Label>
            <Input id="phone" value={form.phone} onChange={set("phone")} placeholder="(555) 000-0000" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="message">How can we help?</Label>
            <Textarea
              id="message"
              required
              rows={5}
              value={form.message}
              onChange={set("message")}
              placeholder="We are relocating to the Denver area in March and need help finding a rental for a family of four."
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={status === "sending"}
          className="mt-7 w-full rounded-full bg-ink py-6 text-[13px] font-medium text-ivory hover:bg-ink/90 sm:w-auto sm:px-8"
        >
          {status === "sending" ? "Sending…" : "Send message"}
        </Button>

        <p className="mt-4 text-[12px] leading-relaxed text-muted-foreground">
          We use these details only to reply and help with your move. See our{" "}
          <Link to="/privacy" className="underline underline-offset-4 hover:text-ink">
            Privacy Policy
          </Link>
          .
        </p>

        {status === "sent" && (
          <p className="mt-4 rounded-xl border border-sage/40 bg-sage/10 px-4 py-3 text-[12.5px] leading-relaxed text-sage-deep">
            Thank you. Your note is with our team and we will reply within one business day.
          </p>
        )}
        {status === "error" && (
          <p className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[12.5px] leading-relaxed text-destructive">
            That did not send. Please try again, or email support@havenrelocation.com.
          </p>
        )}
      </form>

      <div className="space-y-8">
        <div>
          <p className="eyebrow">Direct lines</p>
          <ul className="mt-5 space-y-5">
            <li className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-sage-deep" strokeWidth={1.7} />
              <div>
                <p className="text-[13px] font-medium text-ink">support@havenrelocation.com</p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">Replies within one business day</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 text-sage-deep" strokeWidth={1.7} />
              <div>
                <p className="text-[13px] font-medium text-ink">Monday to Friday, 8am–6pm PT</p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">
                  Urgent PCS timelines handled same day where possible
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-sage-deep" strokeWidth={1.7} />
              <div>
                <p className="text-[13px] font-medium text-ink">Nationwide, remote-first</p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">
                  Specialists in every time zone we serve
                </p>
              </div>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl bg-sand/70 p-6">
          <p className="font-heading text-[17px] text-ink">Already know where you are going?</p>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
            Create your account and complete the relocation profile — your specialist will reach out
            with next steps.
          </p>
        </div>
      </div>
    </div>
  );
}