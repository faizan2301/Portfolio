import { uniqueEventSlug } from "./guest";
import {
  INVITE_THEMES,
  inviteDataSchema,
  inviteDraftSchema,
  type InviteData,
  type InviteDraft,
  type InviteTheme,
} from "./schema";

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function asInviteTheme(value: unknown): InviteTheme {
  return INVITE_THEMES.includes(value as InviteTheme) ? (value as InviteTheme) : "midnight";
}

function normalizeEvents(value: unknown) {
  if (!Array.isArray(value)) return [];
  const used = new Set<string>();

  return value.map((item, index) => {
    const event = asRecord(item) ?? {};
    const title = asString(event.title);
    const requested = asString(event.slug).trim().toLowerCase();
    const slug = uniqueEventSlug(requested || title, used, `event-${index + 1}`);
    used.add(slug);

    return {
      id: asString(event.id) || `event-${index + 1}`,
      slug,
      title,
      date: asString(event.date),
      time: asString(event.time),
      venue: asString(event.venue),
      mapsUrl: asString(event.mapsUrl),
      dressCode: asString(event.dressCode),
      notes: asString(event.notes),
    };
  });
}

export function normalizeInviteInput(raw: unknown) {
  const data = asRecord(raw) ?? {};
  return {
    theme: asInviteTheme(data.theme),
    groomName: asString(data.groomName),
    brideName: asString(data.brideName),
    groomParents: asString(data.groomParents),
    brideParents: asString(data.brideParents),
    blessingsOf: asString(data.blessingsOf),
    sections: Array.isArray(data.sections) ? data.sections : [],
    events: normalizeEvents(data.events),
  };
}

export function parseInviteData(raw: unknown): InviteData | null {
  const parsed = inviteDataSchema.safeParse(normalizeInviteInput(raw));
  return parsed.success ? parsed.data : null;
}

export function parseInviteDraft(raw: unknown): InviteDraft | null {
  const parsed = inviteDraftSchema.safeParse(normalizeInviteInput(raw));
  return parsed.success ? parsed.data : null;
}
