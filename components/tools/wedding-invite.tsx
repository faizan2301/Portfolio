"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, Plus, Trash2 } from "lucide-react";
import InvitationCard from "@/components/invites/invitation-card";
import SectionHeading from "@/components/ui/section-heading";
import CyberCard from "@/components/ui/cyber-card";
import { CyberButton } from "@/components/ui/cyber-button";
import {
  browserUtcOffset,
  createDefaultDraft,
  newEvent,
  newSection,
} from "@/lib/invites/defaults";
import { sanitizeInviteDraft } from "@/lib/invites/publish";
import { ZodError } from "zod";
import {
  DRAFT_STORAGE_KEY,
  SECTION_KINDS,
  SECTION_LABELS,
  inviteDraftSchema,
  type InviteDraft,
  type SectionKind,
} from "@/lib/invites/schema";
import { cn } from "@/lib/utils";

type PublishResult = {
  publicUrl: string;
  manageUrl: string;
};

const fieldClass =
  "w-full border border-border bg-background/60 px-3 py-2 font-mono text-sm outline-none focus:border-primary";

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <CyberButton
      type="button"
      variant="outline"
      className="shrink-0"
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      }}
    >
      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
      {copied ? "Copied" : label}
    </CyberButton>
  );
}

export default function WeddingInviteTool() {
  const [draft, setDraft] = useState<InviteDraft>(() => createDefaultDraft());
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [sectionToAdd, setSectionToAdd] = useState<SectionKind>("message");
  const [error, setError] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState<PublishResult | null>(null);

  useEffect(() => {
    const offset = browserUtcOffset();
    const fallback = createDefaultDraft(offset);
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = inviteDraftSchema.safeParse(JSON.parse(raw));
        if (parsed.success) {
          setDraft({
            ...parsed.data,
            events: parsed.data.events.map((event) => ({
              ...event,
              utcOffset: event.utcOffset || offset,
            })),
          });
          setReady(true);
          return;
        }
      }
    } catch {
      // Ignore a broken local draft and start fresh.
    }
    setDraft(fallback);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  }, [draft, ready]);

  const previewData = useMemo(() => draft, [draft]);

  function updateEvent(id: string, patch: Partial<InviteDraft["events"][number]>) {
    setDraft((current) => ({
      ...current,
      events: current.events.map((event) =>
        event.id === id ? { ...event, ...patch } : event
      ),
    }));
  }

  function updateSection(id: string, patch: Partial<InviteDraft["sections"][number]>) {
    setDraft((current) => ({
      ...current,
      sections: current.sections.map((section) =>
        section.id === id ? { ...section, ...patch } : section
      ),
    }));
  }

  async function publish() {
    setError("");
    setPublishing(true);
    try {
      const data = sanitizeInviteDraft(draft);
      const response = await fetch("/api/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        publicUrl?: string;
        manageUrl?: string;
      };
      if (!response.ok || !payload.publicUrl || !payload.manageUrl) {
        throw new Error(payload.error || "Could not publish the invitation");
      }
      setPublished({ publicUrl: payload.publicUrl, manageUrl: payload.manageUrl });
    } catch (err) {
      if (err instanceof ZodError) {
        setError(err.issues[0]?.message || "Please complete the required fields");
      } else {
        setError(err instanceof Error ? err.message : "Could not publish the invitation");
      }
    } finally {
      setPublishing(false);
    }
  }

  const editor = (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
            Groom name
          </span>
          <input
            className={fieldClass}
            maxLength={60}
            value={draft.groomName}
            onChange={(event) =>
              setDraft((current) => ({ ...current, groomName: event.target.value }))
            }
          />
        </label>
        <label className="block space-y-1">
          <span className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
            Bride name
          </span>
          <input
            className={fieldClass}
            maxLength={60}
            value={draft.brideName}
            onChange={(event) =>
              setDraft((current) => ({ ...current, brideName: event.target.value }))
            }
          />
        </label>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-end gap-2">
          <label className="min-w-0 flex-1 space-y-1">
            <span className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
              Add a section
            </span>
            <select
              className={fieldClass}
              value={sectionToAdd}
              onChange={(event) => setSectionToAdd(event.target.value as SectionKind)}
            >
              {SECTION_KINDS.map((kind) => (
                <option key={kind} value={kind}>
                  {SECTION_LABELS[kind]}
                </option>
              ))}
            </select>
          </label>
          <CyberButton
            type="button"
            variant="outline"
            disabled={draft.sections.length >= 8}
            onClick={() =>
              setDraft((current) => ({
                ...current,
                sections: [...current.sections, newSection(sectionToAdd)],
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
            Add
          </CyberButton>
        </div>

        {draft.sections.map((section) => (
          <CyberCard key={section.id} hoverEffect={false} className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="font-label text-[10px] uppercase tracking-widest text-primary">
                {SECTION_LABELS[section.kind]}
              </p>
              <button
                type="button"
                className="inline-flex items-center gap-1 font-label text-[10px] uppercase tracking-widest text-muted-foreground hover:text-destructive"
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    sections: current.sections.filter((item) => item.id !== section.id),
                  }))
                }
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                Remove
              </button>
            </div>
            {section.kind === "custom" ? (
              <input
                className={fieldClass}
                maxLength={80}
                placeholder="Section title"
                value={section.title}
                onChange={(event) => updateSection(section.id, { title: event.target.value })}
              />
            ) : null}
            <textarea
              className={cn(fieldClass, "min-h-20 resize-y")}
              maxLength={280}
              value={section.body}
              onChange={(event) => updateSection(section.id, { body: event.target.value })}
            />
          </CyberCard>
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <p className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
            Events
          </p>
          <CyberButton
            type="button"
            variant="outline"
            disabled={draft.events.length >= 4}
            onClick={() =>
              setDraft((current) => ({
                ...current,
                events: [...current.events, newEvent(browserUtcOffset())],
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
            Add event
          </CyberButton>
        </div>

        {draft.events.map((event, index) => (
          <CyberCard key={event.id} hoverEffect={false} className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="font-label text-[10px] uppercase tracking-widest text-primary">
                Event {index + 1}
              </p>
              <button
                type="button"
                className="inline-flex items-center gap-1 font-label text-[10px] uppercase tracking-widest text-muted-foreground hover:text-destructive disabled:opacity-40"
                disabled={draft.events.length === 1}
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    events: current.events.filter((item) => item.id !== event.id),
                  }))
                }
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                Remove
              </button>
            </div>
            <input
              className={fieldClass}
              maxLength={80}
              placeholder="Event title"
              value={event.title}
              onChange={(e) => updateEvent(event.id, { title: e.target.value })}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                className={fieldClass}
                maxLength={40}
                placeholder="Date, e.g. Sunday, 23 July 2024"
                value={event.date}
                onChange={(e) => updateEvent(event.id, { date: e.target.value })}
              />
              <input
                className={fieldClass}
                maxLength={20}
                placeholder="Time, e.g. 9:00 AM"
                value={event.time}
                onChange={(e) => updateEvent(event.id, { time: e.target.value })}
              />
            </div>
            <label className="block space-y-1">
              <span className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
                UTC offset
              </span>
              <input
                className={fieldClass}
                maxLength={6}
                value={event.utcOffset}
                onChange={(e) => updateEvent(event.id, { utcOffset: e.target.value })}
              />
            </label>
            <input
              className={fieldClass}
              maxLength={160}
              placeholder="Venue"
              value={event.venue}
              onChange={(e) => updateEvent(event.id, { venue: e.target.value })}
            />
            <input
              className={fieldClass}
              maxLength={300}
              placeholder="Google Maps link (https://…)"
              value={event.mapsUrl}
              onChange={(e) => updateEvent(event.id, { mapsUrl: e.target.value })}
            />
          </CyberCard>
        ))}
      </div>

      {error ? <p className="font-mono text-sm text-destructive">{error}</p> : null}

      <CyberButton type="button" disabled={publishing} onClick={publish}>
        {publishing ? "Publishing…" : "Publish invitation"}
      </CyberButton>
    </div>
  );

  if (published) {
    const whatsapp = `https://wa.me/?text=${encodeURIComponent(
      `You're invited. Open this wedding invitation: ${published.publicUrl}`
    )}`;

    return (
      <section className="relative py-10 sm:py-14">
        <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6">
          <SectionHeading
            badge="// Published"
            title={
              <>
                Invitation <span className="neon-text">ready</span>
              </>
            }
            subtitle="Share the public link. Keep the manage link private."
          />
          <CyberCard hoverEffect={false} className="space-y-4">
            <div className="space-y-2">
              <p className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
                Public link
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input className={fieldClass} readOnly value={published.publicUrl} />
                <CopyButton value={published.publicUrl} label="Copy" />
              </div>
            </div>
            <div className="space-y-2">
              <p className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
                Private manage link
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input className={fieldClass} readOnly value={published.manageUrl} />
                <CopyButton value={published.manageUrl} label="Copy" />
              </div>
              <p className="font-mono text-xs text-destructive">
                Save this manage link now. It is the only way to delete the invitation later.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <CyberButton href={whatsapp} target="_blank" rel="noopener noreferrer">
                Share on WhatsApp
              </CyberButton>
              <CyberButton href={published.publicUrl} variant="outline">
                Open invitation
              </CyberButton>
            </div>
          </CyberCard>
        </div>
      </section>
    );
  }

  return (
    <section className="relative py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          badge="// Wedding"
          title={
            <>
              Invitation <span className="neon-text">Maker</span>
            </>
          }
          subtitle="Add or remove sections, preview the card, then publish a shareable link."
        />

        <div className="mb-4 flex gap-2 lg:hidden">
          <CyberButton
            type="button"
            variant={tab === "edit" ? "default" : "outline"}
            onClick={() => setTab("edit")}
          >
            Edit
          </CyberButton>
          <CyberButton
            type="button"
            variant={tab === "preview" ? "default" : "outline"}
            onClick={() => setTab("preview")}
          >
            Preview
          </CyberButton>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-2">
          <div className={cn(tab === "preview" && "hidden lg:block")}>{editor}</div>
          <div className={cn("lg:sticky lg:top-24", tab === "edit" && "hidden lg:block")}>
            <InvitationCard data={previewData} />
          </div>
        </div>
      </div>
    </section>
  );
}
