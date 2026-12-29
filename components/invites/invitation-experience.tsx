"use client";

import { useMemo, useState } from "react";
import {
  BISMILLAH_ARABIC,
  BISMILLAH_TRANSLITERATION,
  CLOSING_DUA_ARABIC,
  CLOSING_DUA_TRANSLATION,
  RUM_VERSE_ARABIC,
  RUM_VERSE_TRANSLATION,
} from "@/lib/invites/defaults";
import { EMPTY_GUEST, type GuestInvite } from "@/lib/invites/guest";
import type { InviteData, InviteDraft } from "@/lib/invites/schema";
import { cn } from "@/lib/utils";

type InvitationExperienceProps = {
  data: InviteData | InviteDraft;
  guest?: GuestInvite;
  preview?: boolean;
  className?: string;
};

function visibleEvents(data: InviteData | InviteDraft, guest: GuestInvite) {
  if (guest.events.length === 0) return data.events;
  const allowed = new Set(guest.events);
  const matched = data.events.filter((event) => allowed.has(event.slug));
  return matched.length > 0 ? matched : data.events;
}

function sectionBody(data: InviteData | InviteDraft, kind: InviteDraft["sections"][number]["kind"]) {
  return data.sections.find((section) => section.kind === kind)?.body.trim() ?? "";
}

export default function InvitationExperience({
  data,
  guest = EMPTY_GUEST,
  preview = false,
  className,
}: InvitationExperienceProps) {
  const [opened, setOpened] = useState(preview);
  const groom = data.groomName.trim() || "Groom";
  const bride = data.brideName.trim() || "Bride";
  const couple = `${groom} & ${bride}`;
  const events = useMemo(() => visibleEvents(data, guest), [data, guest]);
  const hostLine =
    sectionBody(data, "host") || "Together with our families, we request the honour of your presence.";
  const blessing = sectionBody(data, "blessing") || BISMILLAH_TRANSLITERATION;
  const message = sectionBody(data, "message");
  const closing = sectionBody(data, "closing") || "With love and duas, the family.";
  const extraSections = data.sections.filter(
    (section) =>
      section.kind !== "blessing" &&
      section.kind !== "host" &&
      section.kind !== "message" &&
      section.kind !== "closing" &&
      section.body.trim()
  );

  return (
    <div
      className={cn(
        "invite-theme relative mx-auto w-full max-w-[430px] overflow-hidden rounded-[28px] border border-[#e6d3c4] bg-[#fbf6ef] text-[#5c4638] shadow-[0_20px_50px_rgba(92,70,56,0.12)]",
        className
      )}
      style={{ fontFamily: "var(--font-invite-serif), 'Times New Roman', serif" }}
    >
      {!opened ? (
        <button
          type="button"
          onClick={() => setOpened(true)}
          className="relative flex min-h-[640px] w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_top,#6b3a32,transparent_55%),linear-gradient(#4a241f,#2c1613)] px-8 py-16 text-center text-[#f6e7c8]"
        >
          <p
            lang="ar"
            dir="rtl"
            className="text-3xl leading-relaxed"
            style={{ fontFamily: "var(--font-invite-arabic), serif" }}
          >
            {BISMILLAH_ARABIC}
          </p>
          <p className="mt-3 text-[11px] uppercase tracking-[0.22em] text-[#e4c99a]">{blessing}</p>
          <p className="mt-10 text-[11px] uppercase tracking-[0.28em] text-[#e4c99a]">
            Together with their families
          </p>
          <h1
            className="mt-4 text-5xl leading-tight"
            style={{ fontFamily: "var(--font-invite-script), cursive" }}
          >
            {groom}
            <span className="mx-2 text-3xl text-[#e4c99a]">&</span>
            {bride}
          </h1>
          <p className="mt-4 text-sm italic text-[#f0dcc0]">invite you to celebrate their wedding</p>
          <span className="mt-12 rounded-full border border-[#e4c99a] px-5 py-2 text-[11px] uppercase tracking-[0.2em]">
            Open your letter
          </span>
        </button>
      ) : (
        <div className="relative">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,#fff8f1,transparent_55%),radial-gradient(circle_at_bottom,#f7ebe1,transparent_50%)]" />
          <div className="relative z-10 space-y-10 px-5 py-10 text-center sm:px-8">
            <section className="space-y-3">
              <p
                lang="ar"
                dir="rtl"
                className="text-[1.45rem] leading-relaxed text-[#8a6a45]"
                style={{ fontFamily: "var(--font-invite-arabic), serif" }}
              >
                {BISMILLAH_ARABIC}
              </p>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#8a7564]">{blessing}</p>
              <p className="text-[12px] uppercase tracking-[0.18em]">{hostLine}</p>
              <h1
                className="break-words text-[2.4rem] leading-tight text-[#6b4b32]"
                style={{ fontFamily: "var(--font-invite-script), cursive" }}
              >
                {groom}
                <span className="mx-2 text-3xl text-[#c4a574]">&</span>
                {bride}
              </h1>
              {message ? <p className="text-base italic">{message}</p> : null}
            </section>

            {guest.to ? (
              <section className="space-y-2">
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#8a6a45]">A letter for</p>
                <h2
                  className="break-words text-4xl leading-tight text-[#6b4b32]"
                  style={{ fontFamily: "var(--font-invite-script), cursive" }}
                >
                  {guest.to}
                </h2>
              </section>
            ) : null}

            <section className="space-y-3 rounded-[24px] border border-[#e4d0bf] bg-[#fffaf4] px-4 py-5">
              <p
                lang="ar"
                dir="rtl"
                className="text-lg leading-relaxed text-[#8a6a45]"
                style={{ fontFamily: "var(--font-invite-arabic), serif" }}
              >
                {RUM_VERSE_ARABIC}
              </p>
              <p className="text-sm italic leading-relaxed">“{RUM_VERSE_TRANSLATION}”</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#8a7564]">
                Surah Ar-Rum · 30:21
              </p>
            </section>

            <section className="space-y-3 text-sm leading-relaxed">
              <p>Dear {guest.to || "Family & Friends"},</p>
              {data.blessingsOf.trim() ? (
                <p>With the blessings of {data.blessingsOf.trim()}</p>
              ) : null}
              {data.groomParents.trim() || data.brideParents.trim() ? (
                <p>
                  {data.groomParents.trim() ? (
                    <>
                      {data.groomParents.trim()} invite you to the wedding of their son {groom}
                    </>
                  ) : (
                    <>Please join us for the wedding of {groom}</>
                  )}
                  {data.brideParents.trim()
                    ? ` with ${bride}, daughter of ${data.brideParents.trim()}.`
                    : ` with ${bride}.`}
                </p>
              ) : (
                <p>
                  We would be honoured to have you beside us as {couple} begin this new chapter.
                </p>
              )}
              {extraSections.map((section) => (
                <div key={section.id} className="space-y-1">
                  {section.kind === "custom" && section.title.trim() ? (
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#8a6a45]">
                      {section.title}
                    </p>
                  ) : null}
                  <p>{section.body}</p>
                </div>
              ))}
              <p className="italic">Your presence will be our joy.</p>
            </section>

            {(data.groomParents.trim() || data.brideParents.trim()) && (
              <section className="space-y-4">
                <div className="mx-auto h-px w-24 bg-[#d8c2ad]" />
                <h2 className="text-[12px] uppercase tracking-[0.24em] text-[#8a6a45]">
                  Our Families
                </h2>
                {data.groomParents.trim() ? (
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#8a7564]">
                      The groom’s family
                    </p>
                    <p className="mt-1 text-lg">{data.groomParents.trim()}</p>
                  </div>
                ) : null}
                {data.brideParents.trim() ? (
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#8a7564]">
                      The bride’s family
                    </p>
                    <p className="mt-1 text-lg">{data.brideParents.trim()}</p>
                  </div>
                ) : null}
              </section>
            )}

            <section className="space-y-5">
              <div className="mx-auto h-px w-24 bg-[#d8c2ad]" />
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#8a7564]">Please join us for</p>
              <h2 className="text-[12px] uppercase tracking-[0.24em] text-[#8a6a45]">
                The Festivities
              </h2>
              {events.map((event) => (
                <article
                  key={event.id}
                  className="space-y-2 rounded-[22px] border border-[#e4d0bf] bg-white/50 px-4 py-4"
                >
                  <h3 className="text-[12px] uppercase tracking-[0.24em] text-[#8a6a45]">
                    {event.title.trim() || "Event"}
                  </h3>
                  <p className="text-lg tracking-wide">
                    {[event.date.trim(), event.time.trim()].filter(Boolean).join(" · ") ||
                      "Date and time"}
                  </p>
                  <p className="text-sm leading-relaxed">{event.venue.trim() || "Venue"}</p>
                  {event.dressCode.trim() ? (
                    <p className="text-xs uppercase tracking-[0.16em] text-[#8a7564]">
                      Dress code · {event.dressCode.trim()}
                    </p>
                  ) : null}
                  {event.notes.trim() ? (
                    <p className="text-sm italic leading-relaxed">{event.notes.trim()}</p>
                  ) : null}
                  {event.mapsUrl.trim().startsWith("https://") ? (
                    <a
                      href={event.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-[11px] uppercase tracking-[0.18em] text-[#8a6a45] underline underline-offset-4"
                    >
                      Open map
                    </a>
                  ) : null}
                </article>
              ))}
            </section>

            {guest.seats ? (
              <p className="text-sm text-[#6b5648]">
                We have kept {guest.seats} {guest.seats === 1 ? "seat" : "seats"} in your honour
                {guest.extra > 0
                  ? `, with room for ${guest.extra} extra ${guest.extra === 1 ? "guest" : "guests"}`
                  : ""}
                .
              </p>
            ) : null}

            <section className="space-y-3 pb-2">
              <p
                lang="ar"
                dir="rtl"
                className="text-lg leading-relaxed text-[#8a6a45]"
                style={{ fontFamily: "var(--font-invite-arabic), serif" }}
              >
                {CLOSING_DUA_ARABIC}
              </p>
              <p className="text-sm italic">{CLOSING_DUA_TRANSLATION}</p>
              <p className="pt-2 text-sm italic">{closing}</p>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
