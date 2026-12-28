import { inviteDataSchema, type InviteData, type InviteDraft } from "./schema";

export function sanitizeInviteDraft(draft: InviteDraft): InviteData {
  return inviteDataSchema.parse({
    groomName: draft.groomName,
    brideName: draft.brideName,
    sections: draft.sections
      .map((section) => ({
        ...section,
        title: section.title.trim(),
        body: section.body.trim(),
      }))
      .filter((section) => section.body.length > 0),
    events: draft.events.map((event) => ({
      ...event,
      title: event.title.trim(),
      date: event.date.trim(),
      time: event.time.trim(),
      utcOffset: event.utcOffset.trim(),
      venue: event.venue.trim(),
      mapsUrl: event.mapsUrl.trim(),
    })),
  });
}
