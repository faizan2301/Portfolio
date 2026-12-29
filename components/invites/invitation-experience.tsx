"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import InviteGate from "@/components/invites/invite-gate";
import InviteGlitter from "@/components/invites/invite-glitter";
import InviteNasheed, { type InviteNasheedHandle } from "@/components/invites/invite-nasheed";
import {
  useCoarsePointer,
  useInvitePointer,
  usePrefersReducedMotion,
} from "@/components/invites/invite-motion";
import InviteReveal from "@/components/invites/invite-reveal";
import {
  BISMILLAH_ARABIC,
  BISMILLAH_TRANSLITERATION,
  CLOSING_DUA_ARABIC,
  CLOSING_DUA_TRANSLATION,
  RUM_VERSE_ARABIC,
  RUM_VERSE_TRANSLATION,
} from "@/lib/invites/defaults";
import { firstCountdownTarget, remainingParts } from "@/lib/invites/countdown";
import { EMPTY_GUEST, type GuestInvite } from "@/lib/invites/guest";
import { asInviteTheme } from "@/lib/invites/normalize";
import type { InviteData, InviteDraft } from "@/lib/invites/schema";
import { inviteAssets } from "@/lib/invites/theme-assets";
import { inviteLook, type InviteLook } from "@/lib/invites/theme-look";
import { cn } from "@/lib/utils";

type InvitationExperienceProps = {
  data: InviteData | InviteDraft;
  guest?: GuestInvite;
  preview?: boolean;
  className?: string;
};

type GatePhase = "closed" | "opening" | "open";

function visibleEvents(data: InviteData | InviteDraft, guest: GuestInvite) {
  if (guest.events.length === 0) return data.events;
  const allowed = new Set(guest.events);
  const matched = data.events.filter((event) => allowed.has(event.slug));
  return matched.length > 0 ? matched : data.events;
}

function sectionBody(data: InviteData | InviteDraft, kind: InviteDraft["sections"][number]["kind"]) {
  return data.sections.find((section) => section.kind === kind)?.body.trim() ?? "";
}

function Divider({ src }: { src: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="mx-auto h-8 w-full max-w-[200px] object-contain" />
  );
}

function subscribeToClock(onStoreChange: () => void) {
  const timer = window.setInterval(onStoreChange, 1000);
  return () => window.clearInterval(timer);
}

function getClockSnapshot() {
  return Math.floor(Date.now() / 1000);
}

function getServerClockSnapshot() {
  return 0;
}

function InviteCountdown({
  target,
  look,
  backdrop,
}: {
  target: Date;
  look: InviteLook;
  backdrop: string;
}) {
  const epochSeconds = useSyncExternalStore(
    subscribeToClock,
    getClockSnapshot,
    getServerClockSnapshot
  );
  const now = epochSeconds > 0 ? new Date(epochSeconds * 1000) : target;
  const remaining = remainingParts(target, now);
  const units = [
    ["Days", remaining.days],
    ["Hours", remaining.hours],
    ["Minutes", remaining.minutes],
    ["Seconds", remaining.seconds],
  ] as const;

  return (
    <section
      className="relative overflow-hidden px-5 py-12 text-center"
      style={{
        color: look.sceneInk,
        backgroundImage: `${look.countdownOverlay}, url(${backdrop})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <InviteReveal>
        <p className="text-[11px] uppercase tracking-[0.28em]" style={{ color: look.accent }}>
          Counting down
        </p>
        {remaining.started ? (
          <p className="mt-5 text-lg italic">The celebration has begun.</p>
        ) : (
          <div className="mt-6 grid grid-cols-4 gap-2">
            {units.map(([label, value]) => (
              <div
                key={label}
                className="rounded-2xl border px-1 py-3"
                style={{
                  borderColor: look.countdownPanelBorder,
                  background: look.countdownPanel,
                }}
              >
                <p className="text-2xl sm:text-3xl" style={{ color: look.sceneInk }}>
                  {epochSeconds > 0 ? value : "–"}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em]" style={{ color: look.accent }}>
                  {label}
                </p>
              </div>
            ))}
          </div>
        )}
      </InviteReveal>
    </section>
  );
}

export default function InvitationExperience({
  data,
  guest = EMPTY_GUEST,
  preview = false,
  className,
}: InvitationExperienceProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const nasheedRef = useRef<InviteNasheedHandle>(null);
  const reducedMotion = usePrefersReducedMotion();
  const coarsePointer = useCoarsePointer();
  const [phase, setPhase] = useState<GatePhase>("closed");
  const opened = reducedMotion || phase === "open";
  const showGate = !reducedMotion && phase !== "open";
  const motionEnabled = !reducedMotion;
  const theme = asInviteTheme(data.theme);
  const assets = inviteAssets(theme);
  const look = inviteLook(theme);

  useInvitePointer(cardRef, motionEnabled, motionEnabled);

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
  const countdownTarget = useMemo(() => firstCountdownTarget(events), [events]);
  const guestName = guest.to || "Family & Friends";

  useEffect(() => {
    if (preview || opened) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [opened, preview]);

  useEffect(() => {
    if (phase !== "opening") return;
    const timer = window.setTimeout(() => setPhase("open"), 1800);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const openInvitation = () => {
    nasheedRef.current?.play();
    if (reducedMotion) {
      setPhase("open");
      return;
    }
    setPhase((current) => (current === "closed" ? "opening" : current));
  };

  return (
    <div
      ref={cardRef}
      data-invite-theme={theme}
      className={cn(
        "invite-theme relative mx-auto w-full max-w-[480px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.35)]",
        !opened && (preview ? "h-[720px]" : "h-[100dvh]"),
        className
      )}
      style={{
        fontFamily: "var(--font-invite-serif), 'Times New Roman', serif",
        background: look.page,
        color: look.ink,
        ["--invite-page" as string]: look.page,
        ["--invite-accent" as string]: look.accent,
        ["--invite-glow-color" as string]: look.glow,
        ["--invite-shine" as string]: look.shine,
        ["--invite-gate-flood-inner" as string]: look.floodInner,
        ["--invite-gate-flood-mid" as string]: look.floodMid,
      }}
    >
      <div
        className={cn(!opened && "pointer-events-none")}
        aria-hidden={!opened}
        {...(!opened ? { inert: true } : {})}
      >
        <section
          className={cn(
            "relative flex flex-col items-center justify-end overflow-hidden px-8 pb-16 pt-20 text-center",
            preview ? "min-h-[720px]" : "min-h-[100dvh]"
          )}
        >
          <div
            className="invite-parallax-bg"
            style={{
              backgroundImage: `${look.heroOverlay}, url(${assets.hero})`,
            }}
          />
          <motion.div
            className="relative z-10"
            initial={false}
            animate={
              opened
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: reducedMotion ? 0 : 16 }
            }
            transition={{ duration: reducedMotion ? 0 : 0.8, delay: opened && !reducedMotion ? 0.15 : 0 }}
          >
            <p
              lang="ar"
              dir="rtl"
              className="text-[1.45rem] leading-relaxed"
              style={{ fontFamily: "var(--font-invite-arabic), serif", color: look.sceneInk }}
            >
              {BISMILLAH_ARABIC}
            </p>
            <p className="mt-3 text-[11px] uppercase tracking-[0.18em]" style={{ color: look.accent }}>
              {blessing}
            </p>
            <p className="mt-6 text-[12px] uppercase tracking-[0.18em]" style={{ color: look.sceneMuted }}>
              {hostLine}
            </p>
            <h1
              className="mt-4 break-words text-[2.6rem] leading-tight"
              style={{ fontFamily: "var(--font-invite-script), cursive", color: look.sceneInk }}
            >
              {groom}
              <span className="mx-2 text-3xl" style={{ color: look.accent }}>
                &
              </span>
              {bride}
            </h1>
            {message ? (
              <p className="mt-4 text-base italic" style={{ color: look.sceneMuted }}>
                {message}
              </p>
            ) : null}
          </motion.div>
          {opened && !reducedMotion ? <span className="invite-scroll-cue" aria-hidden="true" /> : null}
        </section>

        <section className="px-3 py-6" style={{ background: look.page }}>
          <InviteReveal>
            <div
              className="relative min-h-[960px] px-[26%] pb-64 pt-40 text-center"
              style={{
                color: look.letterInk,
                backgroundImage: `url(${assets.letterPaper})`,
                backgroundSize: "100% 100%",
                backgroundPosition: "center",
              }}
            >
              <div className="relative z-10 space-y-5">
                <p className="text-[11px] uppercase tracking-[0.28em]" style={{ color: look.letterAccent }}>
                  A letter for
                </p>
                <h2
                  className="break-words text-[1.85rem] leading-tight sm:text-[2.15rem]"
                  style={{ fontFamily: "var(--font-invite-script), cursive", color: look.letterInk }}
                >
                  {guestName}
                </h2>
                <Divider src={assets.divider} />
                <p
                  lang="ar"
                  dir="rtl"
                  className="text-lg leading-relaxed"
                  style={{ fontFamily: "var(--font-invite-arabic), serif", color: look.letterSoft }}
                >
                  {RUM_VERSE_ARABIC}
                </p>
                <p className="text-sm italic leading-relaxed">“{RUM_VERSE_TRANSLATION}”</p>
                <p className="text-[10px] uppercase tracking-[0.2em]" style={{ color: look.letterSoft }}>
                  Surah Ar-Rum · 30:21
                </p>
                <div className="space-y-3 text-center text-[13px] leading-relaxed">
                  <p>Dear {guestName},</p>
                  {data.blessingsOf.trim() ? <p>With the blessings of {data.blessingsOf.trim()}</p> : null}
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
                        <p className="text-[11px] uppercase tracking-[0.2em]" style={{ color: look.letterAccent }}>
                          {section.title}
                        </p>
                      ) : null}
                      <p>{section.body}</p>
                    </div>
                  ))}
                  <p className="italic">Your presence will be our joy.</p>
                </div>
              </div>
            </div>
          </InviteReveal>
        </section>

        {(data.groomParents.trim() || data.brideParents.trim()) && (
          <section className="relative flex min-h-[520px] flex-col items-center justify-center overflow-hidden px-12 py-20 text-center">
            <div
              className="invite-parallax-bg"
              style={{
                backgroundImage: `${look.familyOverlay}, url(${assets.family})`,
              }}
            />
            <InviteReveal className="relative z-10">
              <p className="text-[12px] uppercase tracking-[0.24em]" style={{ color: look.accent }}>
                Our Families
              </p>
              <Divider src={assets.divider} />
              {data.groomParents.trim() ? (
                <div className="mt-4">
                  <p className="text-[11px] uppercase tracking-[0.18em]" style={{ color: look.accent }}>
                    The groom’s family
                  </p>
                  <p className="mt-2 break-words text-xl" style={{ color: look.sceneInk }}>
                    {data.groomParents.trim()}
                  </p>
                </div>
              ) : null}
              {data.brideParents.trim() ? (
                <div className="mt-6">
                  <p className="text-[11px] uppercase tracking-[0.18em]" style={{ color: look.accent }}>
                    The bride’s family
                  </p>
                  <p className="mt-2 break-words text-xl" style={{ color: look.sceneInk }}>
                    {data.brideParents.trim()}
                  </p>
                </div>
              ) : null}
            </InviteReveal>
          </section>
        )}

        <section className="space-y-8 px-4 py-12 text-center" style={{ background: look.page }}>
          <InviteReveal>
            <p className="text-[11px] uppercase tracking-[0.22em]" style={{ color: look.accent }}>
              Please join us for
            </p>
            <h2 className="mt-2 text-[12px] uppercase tracking-[0.24em]" style={{ color: look.ink }}>
              The Festivities
            </h2>
            <Divider src={assets.divider} />
          </InviteReveal>
          {events.map((event, index) => (
            <InviteReveal key={event.id} delay={index * 0.08}>
              <article
                className="relative mx-auto flex min-h-[420px] max-w-[360px] flex-col items-center justify-center overflow-hidden px-12 py-16"
                style={{
                  backgroundImage: `url(${assets.eventFrame})`,
                  backgroundSize: "100% 100%",
                  backgroundPosition: "center",
                  backgroundRepeat: "no-repeat",
                }}
              >
                <span className="invite-event-shine" aria-hidden="true" />
                <h3
                  className="relative z-10 text-[12px] uppercase tracking-[0.24em]"
                  style={{ color: look.accent }}
                >
                  {event.title.trim() || "Event"}
                </h3>
                <p
                  className="relative z-10 mt-3 max-w-[15rem] text-base leading-snug tracking-wide"
                  style={{ color: look.sceneInk }}
                >
                  {[event.date.trim(), event.time.trim()].filter(Boolean).join(" · ") ||
                    "Date and time"}
                </p>
                <p className="relative z-10 mt-3 text-sm leading-relaxed" style={{ color: look.sceneMuted }}>
                  {event.venue.trim() || "Venue"}
                </p>
                {event.dressCode.trim() ? (
                  <p
                    className="relative z-10 mt-3 text-xs uppercase tracking-[0.16em]"
                    style={{ color: look.accent }}
                  >
                    Dress code · {event.dressCode.trim()}
                  </p>
                ) : null}
                {event.notes.trim() ? (
                  <p
                    className="relative z-10 mt-3 text-sm italic leading-relaxed"
                    style={{ color: look.sceneMuted }}
                  >
                    {event.notes.trim()}
                  </p>
                ) : null}
                {event.mapsUrl.trim().startsWith("https://") ? (
                  <a
                    href={event.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative z-10 mt-4 inline-block text-[11px] uppercase tracking-[0.18em] underline underline-offset-4"
                    style={{ color: look.accent }}
                  >
                    Open map
                  </a>
                ) : null}
              </article>
            </InviteReveal>
          ))}
        </section>

        {guest.seats ? (
          <InviteReveal>
            <p className="px-8 pb-8 text-center text-sm" style={{ background: look.page, color: look.muted }}>
              {`We have kept ${guest.seats} ${guest.seats === 1 ? "seat" : "seats"} in your honour${
                guest.extra > 0
                  ? `, with room for ${guest.extra} extra ${guest.extra === 1 ? "guest" : "guests"}`
                  : ""
              }.`}
            </p>
          </InviteReveal>
        ) : null}

        {countdownTarget ? (
          <InviteCountdown target={countdownTarget} look={look} backdrop={assets.countdown} />
        ) : null}

        <section className="relative flex min-h-[560px] flex-col items-center overflow-hidden px-14 pb-16 pt-20 text-center">
          <div
            className="invite-parallax-bg"
            style={{
              backgroundImage: `${look.closingOverlay}, url(${assets.closing})`,
            }}
          />
          <InviteReveal className="relative z-10">
            <p
              lang="ar"
              dir="rtl"
              className="text-lg leading-relaxed"
              style={{ fontFamily: "var(--font-invite-arabic), serif", color: look.sceneInk }}
            >
              {CLOSING_DUA_ARABIC}
            </p>
            <p className="mt-4 text-sm italic" style={{ color: look.sceneMuted }}>
              {CLOSING_DUA_TRANSLATION}
            </p>
            <p className="mt-6 text-sm italic" style={{ color: look.accent }}>
              {closing}
            </p>
          </InviteReveal>
        </section>
      </div>

      {motionEnabled ? <div className="invite-glow" aria-hidden="true" /> : null}
      <InviteGlitter
        hostRef={cardRef}
        enabled={motionEnabled}
        trail={motionEnabled && !coarsePointer}
        color={look.glitter}
      />

      {showGate ? (
        <InviteGate
          groom={groom}
          bride={bride}
          blessing={blessing}
          theme={theme}
          preview={preview}
          opening={phase === "opening"}
          reducedMotion={reducedMotion}
          onOpen={openInvitation}
        />
      ) : null}

      <InviteNasheed ref={nasheedRef} look={look} cardRef={cardRef} visible={opened} />
    </div>
  );
}
