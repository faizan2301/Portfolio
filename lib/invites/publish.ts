import { normalizeInviteInput } from "./normalize";
import { inviteDataSchema, type InviteData, type InviteDraft } from "./schema";

export function sanitizeInviteDraft(draft: InviteDraft): InviteData {
  return inviteDataSchema.parse(
    normalizeInviteInput({
      theme: draft.theme,
      groomName: draft.groomName,
      brideName: draft.brideName,
      groomParents: draft.groomParents,
      brideParents: draft.brideParents,
      blessingsOf: draft.blessingsOf,
      sections: draft.sections
        .map((section) => ({
          ...section,
          title: section.title.trim(),
          body: section.body.trim(),
        }))
        .filter((section) => section.body.length > 0),
      events: draft.events.map((event) => ({
        ...event,
        slug: event.slug.trim(),
        title: event.title.trim(),
        date: event.date.trim(),
        time: event.time.trim(),
        venue: event.venue.trim(),
        mapsUrl: event.mapsUrl.trim(),
        dressCode: event.dressCode.trim(),
        notes: event.notes.trim(),
      })),
    })
  );
}
