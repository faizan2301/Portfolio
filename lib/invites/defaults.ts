import { nanoid } from "nanoid";
import { uniqueEventSlug } from "./guest";
import type { InviteDraft, InviteEvent, InviteSection, SectionKind } from "./schema";

export const BISMILLAH_ARABIC = "بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";
export const BISMILLAH_TRANSLITERATION = "Bismillah hir Rahman nir Rahim";
export const LEGACY_BLESSING_BODY =
  "In the name of Allah, the Most Gracious, the Most Merciful.";
export const RUM_VERSE_ARABIC =
  "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً";
export const RUM_VERSE_TRANSLATION =
  "And of His signs is that He created for you from yourselves mates that you may find tranquillity in them; and He placed between you affection and mercy.";
export const CLOSING_DUA_ARABIC =
  "بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ";
export const CLOSING_DUA_TRANSLATION =
  "May Allah bless you both, shower His blessings upon you, and unite you in goodness.";

export function newSection(kind: SectionKind): InviteSection {
  const defaults: Record<SectionKind, { title: string; body: string }> = {
    blessing: {
      title: "",
      body: BISMILLAH_TRANSLITERATION,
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
      body: "With love and duas, the family.",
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

export function newEvent(title = "Nikah", usedSlugs: string[] = []): InviteEvent {
  const used = new Set(usedSlugs);
  return {
    id: nanoid(10),
    slug: uniqueEventSlug(title, used, "event"),
    title,
    date: "",
    time: "",
    venue: "",
    mapsUrl: "",
    dressCode: "",
    notes: "",
  };
}

export function createDefaultDraft(): InviteDraft {
  const nikah = newEvent("Nikah");
  const walima = newEvent("Walima", [nikah.slug]);
  return {
    theme: "midnight",
    groomName: "",
    brideName: "",
    groomParents: "",
    brideParents: "",
    blessingsOf: "",
    sections: [newSection("blessing"), newSection("host")],
    events: [nikah, walima],
  };
}
