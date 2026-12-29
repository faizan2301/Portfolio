"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, Plus, Trash2 } from "lucide-react";
import InvitationExperience from "@/components/invites/invitation-experience";
import SectionHeading from "@/components/ui/section-heading";
import CyberCard from "@/components/ui/cyber-card";
import { CyberButton } from "@/components/ui/cyber-button";
import {
  BISMILLAH_TRANSLITERATION,
  LEGACY_BLESSING_BODY,
  createDefaultDraft,
  newEvent,
  newSection,
} from "@/lib/invites/defaults";
import { buildGuestInviteUrl, parseGuestParams, uniqueEventSlug } from "@/lib/invites/guest";
import { parseInviteDraft } from "@/lib/invites/normalize";
import { sanitizeInviteDraft } from "@/lib/invites/publish";
import { ZodError } from "zod";
import {
  DRAFT_STORAGE_KEY,
  INVITE_THEME_LABELS,
  INVITE_THEMES,
  SECTION_KINDS,
  SECTION_LABELS,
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
  const [guestName, setGuestName] = useState("");
  const [guestSeats, setGuestSeats] = useState(2);
  const [guestExtra, setGuestExtra] = useState(0);
  const [guestEvents, setGuestEvents] = useState<string[]>([]);

  useEffect(() => {
    const fallback = createDefaultDraft();
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = parseInviteDraft(JSON.parse(raw));
        if (parsed) {
          setDraft({
            ...parsed,
            sections: parsed.sections.map((section) =>
              section.kind === "blessing" && section.body.trim() === LEGACY_BLESSING_BODY
                ? { ...section, body: BISMILLAH_TRANSLITERATION }
                : section
            ),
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

  useEffect(() => {
    setGuestEvents(draft.events.map((event) => event.slug).filter(Boolean));
  }, [draft.events]);

  const previewGuest = useMemo(
    () =>
      parseGuestParams({
        to: "Mrs. & Mr Guest Name",
        seats: "2",
        extra: "0",
        events: draft.events.map((event) => event.slug).join(","),
      }),
    [draft.events]
  );

  const guestLink = published
    ? buildGuestInviteUrl(published.publicUrl, {
        to: guestName,
        seats: guestSeats,
        extra: guestExtra,
        events: guestEvents,
      })
    : "";

  function updateEvent(id: string, patch: Partial<InviteDraft["events"][number]>) {
    setDraft((current) => ({
      ...current,
      events: current.events.map((event) => {
        if (event.id !== id) return event;
        const next = { ...event, ...patch };
        if (patch.title !== undefined && (!event.slug || event.slug === uniqueEventSlug(event.title, new Set()))) {
          const used = new Set(
            current.events.filter((item) => item.id !== id).map((item) => item.slug)
          );
          next.slug = uniqueEventSlug(patch.title, used, "event");
        }
        return next;
      }),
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
      <div className="space-y-2">
        <p className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
          Invitation theme
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {INVITE_THEMES.map((theme) => {
            const selected = draft.theme === theme;
            return (
              <button
                key={theme}
                type="button"
                className={cn(
                  "border px-3 py-2 text-left font-label text-[10px] uppercase tracking-widest",
                  selected ? "border-primary text-primary" : "border-border text-muted-foreground"
                )}
                onClick={() => setDraft((current) => ({ ...current, theme }))}
              >
                {INVITE_THEME_LABELS[theme]}
              </button>
            );
          })}
        </div>
      </div>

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

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
            Groom’s parents
          </span>
          <input
            className={fieldClass}
            maxLength={120}
            placeholder="Mr & Mrs …"
            value={draft.groomParents}
            onChange={(event) =>
              setDraft((current) => ({ ...current, groomParents: event.target.value }))
            }
          />
        </label>
        <label className="block space-y-1">
          <span className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
            Bride’s parents
          </span>
          <input
            className={fieldClass}
            maxLength={120}
            placeholder="Mr & Mrs …"
            value={draft.brideParents}
            onChange={(event) =>
              setDraft((current) => ({ ...current, brideParents: event.target.value }))
            }
          />
        </label>
      </div>

      <label className="block space-y-1">
        <span className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
          With the blessings of
        </span>
        <input
          className={fieldClass}
          maxLength={160}
          placeholder="Optional elders or late family members"
          value={draft.blessingsOf}
          onChange={(event) =>
            setDraft((current) => ({ ...current, blessingsOf: event.target.value }))
          }
        />
      </label>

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
            disabled={draft.events.length >= 6}
            onClick={() =>
              setDraft((current) => ({
                ...current,
                events: [
                  ...current.events,
                  newEvent(
                    current.events.length === 0 ? "Nikah" : "Walima",
                    current.events.map((event) => event.slug)
                  ),
                ],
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
            <input
              className={fieldClass}
              maxLength={40}
              placeholder="Event key, e.g. nikah"
              value={event.slug}
              onChange={(e) =>
                updateEvent(event.id, {
                  slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                })
              }
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                className={fieldClass}
                maxLength={60}
                placeholder="Date, e.g. Friday 8 January 2027"
                value={event.date}
                onChange={(e) => updateEvent(event.id, { date: e.target.value })}
              />
              <input
                className={fieldClass}
                maxLength={40}
                placeholder="Time, e.g. 5:00 pm, after Asr"
                value={event.time}
                onChange={(e) => updateEvent(event.id, { time: e.target.value })}
              />
            </div>
            <input
              className={fieldClass}
              maxLength={160}
              placeholder="Venue"
              value={event.venue}
              onChange={(e) => updateEvent(event.id, { venue: e.target.value })}
            />
            <input
              className={fieldClass}
              maxLength={80}
              placeholder="Dress code"
              value={event.dressCode}
              onChange={(e) => updateEvent(event.id, { dressCode: e.target.value })}
            />
            <textarea
              className={cn(fieldClass, "min-h-16 resize-y")}
              maxLength={280}
              placeholder="Programme or notes"
              value={event.notes}
              onChange={(e) => updateEvent(event.id, { notes: e.target.value })}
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
      `You're invited. Open this wedding invitation: ${guestLink || published.publicUrl}`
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
            subtitle="Share a personal guest link. Keep the manage link private."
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
          </CyberCard>

          <CyberCard hoverEffect={false} className="space-y-4">
            <p className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
              Personal guest link
            </p>
            <input
              className={fieldClass}
              maxLength={120}
              placeholder="Guest name, e.g. Mrs. & Mr Madiha Riaz Ahmed Qureshi"
              value={guestName}
              onChange={(event) => setGuestName(event.target.value)}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
                  Seats
                </span>
                <input
                  className={fieldClass}
                  type="number"
                  min={1}
                  max={20}
                  value={guestSeats}
                  onChange={(event) => setGuestSeats(Number(event.target.value) || 1)}
                />
              </label>
              <label className="block space-y-1">
                <span className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
                  Extra guests
                </span>
                <input
                  className={fieldClass}
                  type="number"
                  min={0}
                  max={10}
                  value={guestExtra}
                  onChange={(event) => setGuestExtra(Number(event.target.value) || 0)}
                />
              </label>
            </div>
            <div className="space-y-2">
              <p className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
                Invited events
              </p>
              <div className="flex flex-wrap gap-2">
                {draft.events.map((event) => {
                  const checked = guestEvents.includes(event.slug);
                  return (
                    <button
                      key={event.id}
                      type="button"
                      className={cn(
                        "border px-3 py-1.5 font-label text-[10px] uppercase tracking-widest",
                        checked
                          ? "border-primary text-primary"
                          : "border-border text-muted-foreground"
                      )}
                      onClick={() =>
                        setGuestEvents((current) =>
                          checked
                            ? current.filter((item) => item !== event.slug)
                            : [...current, event.slug]
                        )
                      }
                    >
                      {event.title || event.slug}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input className={fieldClass} readOnly value={guestLink} />
              <CopyButton value={guestLink} label="Copy" />
            </div>
            <div className="flex flex-wrap gap-2">
              <CyberButton href={whatsapp} target="_blank" rel="noopener noreferrer">
                Share on WhatsApp
              </CyberButton>
              <CyberButton href={guestLink || published.publicUrl} variant="outline">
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
          subtitle="Create the invitation, preview a personal guest letter, then publish a shareable link."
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
            <InvitationExperience data={draft} guest={previewGuest} preview />
          </div>
        </div>
      </div>
    </section>
  );
}
