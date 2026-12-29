import { BISMILLAH_ARABIC } from "@/lib/invites/defaults";
import type { InviteData, InviteDraft } from "@/lib/invites/schema";
import { cn } from "@/lib/utils";

type InvitationCardProps = {
  data: InviteData | InviteDraft;
  className?: string;
};

function FloralCorner({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={cn("pointer-events-none absolute h-24 w-24 text-[#c4a574]", className)}
      aria-hidden="true"
    >
      <path
        d="M18 102c18-8 28-28 24-48 18 10 38 6 50-10-6 22 4 40 24 50-22 2-38 14-44 34-10-18-30-26-54-26z"
        fill="currentColor"
        opacity="0.18"
      />
      <path
        d="M28 28c10 2 18 10 20 20 8-12 22-16 34-12-10 8-14 20-12 32-12-6-26-4-36 6 2-16-2-30-6-46z"
        fill="#d9a7a0"
        opacity="0.55"
      />
      <circle cx="78" cy="34" r="7" fill="#e8c9b8" />
      <circle cx="92" cy="48" r="5" fill="#f0ddd2" />
    </svg>
  );
}

export default function InvitationCard({ data, className }: InvitationCardProps) {
  const groom = data.groomName.trim() || "Groom";
  const bride = data.brideName.trim() || "Bride";

  return (
    <article
      className={cn(
        "invite-theme relative mx-auto w-full max-w-[420px] overflow-hidden rounded-[28px] border border-[#e6d3c4] bg-[#fbf6ef] px-5 py-10 text-center text-[#5c4638] shadow-[0_20px_50px_rgba(92,70,56,0.12)] sm:px-8",
        className
      )}
      style={{
        fontFamily: "var(--font-invite-serif), 'Times New Roman', serif",
      }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,#fff8f1,transparent_55%),radial-gradient(circle_at_bottom,#f7ebe1,transparent_50%)]" />
      <FloralCorner className="left-1 top-1" />
      <FloralCorner className="right-1 top-1 -scale-x-100" />
      <FloralCorner className="bottom-1 left-1 -scale-y-100" />
      <FloralCorner className="bottom-1 right-1 -scale-100" />

      <div className="relative z-10 space-y-5">
        {data.sections.map((section) => {
          const body = section.body.trim();
          if (!body) return null;

          if (section.kind === "blessing") {
            return (
              <div key={section.id} className="space-y-2">
                <p
                  lang="ar"
                  dir="rtl"
                  className="px-1 text-[1.35rem] leading-relaxed text-[#8a6a45] sm:text-2xl"
                  style={{ fontFamily: "var(--font-invite-arabic), serif" }}
                >
                  {BISMILLAH_ARABIC}
                </p>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#8a7564]">
                  {body}
                </p>
              </div>
            );
          }

          if (section.kind === "custom" && section.title.trim()) {
            return (
              <div key={section.id} className="space-y-1">
                <p className="text-[11px] uppercase tracking-[0.24em] text-[#8a6a45]">
                  {section.title}
                </p>
                <p className="text-base leading-relaxed">{body}</p>
              </div>
            );
          }

          return (
            <p
              key={section.id}
              className={cn(
                "leading-relaxed",
                section.kind === "host" && "text-[12px] uppercase tracking-[0.18em]",
                section.kind === "message" && "text-base italic",
                section.kind === "parents" && "text-sm",
                section.kind === "closing" && "pt-2 text-sm italic"
              )}
            >
              {body}
            </p>
          );
        })}

        <div className="space-y-1 py-2">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#8a6a45]">
            Wedding of
          </p>
          <h1
            className="break-words text-[2.35rem] leading-tight text-[#6b4b32] sm:text-5xl"
            style={{ fontFamily: "var(--font-invite-script), cursive" }}
          >
            {groom}
            <span className="mx-2 text-3xl text-[#c4a574]">&</span>
            {bride}
          </h1>
        </div>

        <div className="space-y-6">
          {data.events.map((event) => (
            <section key={event.id} className="space-y-2">
              <div className="mx-auto h-px w-24 bg-[#d8c2ad]" />
              <h2 className="text-[12px] uppercase tracking-[0.24em] text-[#8a6a45]">
                {event.title.trim() || "Event"}
              </h2>
              <p className="text-lg tracking-wide">
                {[event.date.trim(), event.time.trim()].filter(Boolean).join(" · ") ||
                  "Date and time"}
              </p>
              <p className="px-2 text-sm leading-relaxed">
                {event.venue.trim() || "Venue"}
              </p>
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
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
