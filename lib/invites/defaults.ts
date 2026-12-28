import { nanoid } from "nanoid";
import type { InviteDraft, InviteEvent, InviteSection, SectionKind } from "./schema";

export function browserUtcOffset(): string {
  const offsetMinutes = -new Date().getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const absolute = Math.abs(offsetMinutes);
  const hours = String(Math.floor(absolute / 60)).padStart(2, "0");
  const minutes = String(absolute % 60).padStart(2, "0");
  return `${sign}${hours}:${minutes}`;
}

export function newSection(kind: SectionKind): InviteSection {
  const defaults: Record<SectionKind, { title: string; body: string }> = {
    blessing: {
      title: "",
      body: "In the name of Allah, the Most Gracious, the Most Merciful.",
    },
    host: {
      title: "",
      body: "Together with our families, we request the honour of your presence.",
    },
    message: {
      title: "",
      body: "Invite you to celebrate their wedding.",
    },
    parents: {
      title: "",
      body: "Son of … & Daughter of …",
    },
    closing: {
      title: "",
      body: "Best regards from the family.",
    },
    custom: {
      title: "Note",
      body: "",
    },
  };

  return {
    id: nanoid(10),
    kind,
    ...defaults[kind],
  };
}

export function newEvent(utcOffset = "+00:00"): InviteEvent {
  return {
    id: nanoid(10),
    title: "Nikah Ceremony",
    date: "",
    time: "",
    utcOffset,
    venue: "",
    mapsUrl: "",
  };
}

export function createDefaultDraft(utcOffset = "+00:00"): InviteDraft {
  return {
    groomName: "",
    brideName: "",
    sections: [newSection("blessing"), newSection("host")],
    events: [newEvent(utcOffset)],
  };
}
