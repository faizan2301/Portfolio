import type { InviteData } from "@/lib/invites/schema";
import { INVITE_THEME_LABELS } from "@/lib/invites/schema";
import type { GuestInvite } from "@/lib/invites/guest";

export default function InviteAgentSummary({
  invite,
  guest,
}: {
  invite: InviteData;
  guest: GuestInvite;
}) {
  const couple = `${invite.groomName.trim()} & ${invite.brideName.trim()}`;
  const events =
    guest.events.length > 0
      ? invite.events.filter((event) => guest.events.includes(event.slug))
      : invite.events;
  const visibleEvents = events.length > 0 ? events : invite.events;

  return (
    <article className="sr-only">
      <h1>{couple} wedding invitation</h1>
      {guest.to ? <p>A letter for {guest.to}.</p> : null}
      <p>
        Theme: {INVITE_THEME_LABELS[invite.theme]}. Together with their families, {couple} invite
        you to celebrate their wedding.
      </p>
      {invite.groomParents.trim() || invite.brideParents.trim() ? (
        <p>
          {invite.groomParents.trim() ? `Groom’s family: ${invite.groomParents.trim()}. ` : ""}
          {invite.brideParents.trim() ? `Bride’s family: ${invite.brideParents.trim()}.` : ""}
        </p>
      ) : null}
      <h2>Events</h2>
      <ul>
        {visibleEvents.map((event) => (
          <li key={event.id}>
            {event.title.trim()}: {event.date.trim()} · {event.time.trim()} at {event.venue.trim()}
            {event.dressCode.trim() ? `. Dress code: ${event.dressCode.trim()}` : ""}
          </li>
        ))}
      </ul>
      {guest.seats ? (
        <p>
          Reserved seats: {guest.seats}
          {guest.extra > 0 ? `, plus ${guest.extra} extra ${guest.extra === 1 ? "guest" : "guests"}` : ""}.
        </p>
      ) : null}
    </article>
  );
}
