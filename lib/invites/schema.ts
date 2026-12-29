import { z } from "zod";

export const INVITE_THEMES = ["midnight", "ivory", "lantern"] as const;
export type InviteTheme = (typeof INVITE_THEMES)[number];

export const INVITE_THEME_LABELS: Record<InviteTheme, string> = {
  midnight: "Midnight navy",
  ivory: "Ivory gold",
  lantern: "Lantern court",
};

export const SECTION_KINDS = [
  "blessing",
  "host",
  "message",
  "parents",
  "closing",
  "custom",
] as const;

export type SectionKind = (typeof SECTION_KINDS)[number];

export const SECTION_LABELS: Record<SectionKind, string> = {
  blessing: "Blessing",
  host: "Host line",
  message: "Short message",
  parents: "Parent names",
  closing: "Closing line",
  custom: "Custom text",
};

const optionalHttpsUrl = z
  .string()
  .trim()
  .max(300, "Maps link must be at most 300 characters")
  .refine(
    (value) => value === "" || value.startsWith("https://"),
    "Maps link must start with https://"
  )
  .refine((value) => {
    if (value === "") return true;
    try {
      const url = new URL(value);
      return url.protocol === "https:";
    } catch {
      return false;
    }
  }, "Enter a valid https:// Maps link");

export const inviteSectionSchema = z.object({
  id: z.string().trim().min(1).max(40),
  kind: z.enum(SECTION_KINDS),
  title: z.string().trim().max(80, "Section title must be at most 80 characters"),
  body: z
    .string()
    .trim()
    .min(1, "Section text is required")
    .max(280, "Section text must be at most 280 characters"),
});

export const inviteEventSchema = z.object({
  id: z.string().trim().min(1).max(40),
  slug: z
    .string()
    .trim()
    .min(1, "Event key is required")
    .max(40, "Event key must be at most 40 characters")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a short event key like nikah or walima"),
  title: z
    .string()
    .trim()
    .min(1, "Event title is required")
    .max(80, "Event title must be at most 80 characters"),
  date: z
    .string()
    .trim()
    .min(1, "Event date is required")
    .max(60, "Event date must be at most 60 characters"),
  time: z
    .string()
    .trim()
    .min(1, "Event time is required")
    .max(40, "Event time must be at most 40 characters"),
  venue: z
    .string()
    .trim()
    .min(1, "Venue is required")
    .max(160, "Venue must be at most 160 characters"),
  mapsUrl: optionalHttpsUrl,
  dressCode: z.string().trim().max(80, "Dress code must be at most 80 characters"),
  notes: z.string().trim().max(280, "Event notes must be at most 280 characters"),
});

export const inviteDataSchema = z.object({
  theme: z.enum(INVITE_THEMES),
  groomName: z
    .string()
    .trim()
    .min(1, "Groom name is required")
    .max(60, "Groom name must be at most 60 characters"),
  brideName: z
    .string()
    .trim()
    .min(1, "Bride name is required")
    .max(60, "Bride name must be at most 60 characters"),
  groomParents: z
    .string()
    .trim()
    .max(120, "Groom parents must be at most 120 characters"),
  brideParents: z
    .string()
    .trim()
    .max(120, "Bride parents must be at most 120 characters"),
  blessingsOf: z
    .string()
    .trim()
    .max(160, "Blessings line must be at most 160 characters"),
  sections: z
    .array(inviteSectionSchema)
    .max(8, "You can add at most 8 extra sections"),
  events: z
    .array(inviteEventSchema)
    .min(1, "Add at least one event")
    .max(6, "You can add at most 6 events"),
});

export const inviteDraftSchema = z.object({
  theme: z.enum(INVITE_THEMES),
  groomName: z.string().max(60),
  brideName: z.string().max(60),
  groomParents: z.string().max(120),
  brideParents: z.string().max(120),
  blessingsOf: z.string().max(160),
  sections: z.array(
    z.object({
      id: z.string().max(40),
      kind: z.enum(SECTION_KINDS),
      title: z.string().max(80),
      body: z.string().max(280),
    })
  ),
  events: z.array(
    z.object({
      id: z.string().max(40),
      slug: z.string().max(40),
      title: z.string().max(80),
      date: z.string().max(60),
      time: z.string().max(40),
      venue: z.string().max(160),
      mapsUrl: z.string().max(300),
      dressCode: z.string().max(80),
      notes: z.string().max(280),
    })
  ),
});

export type InviteSection = z.infer<typeof inviteSectionSchema>;
export type InviteEvent = z.infer<typeof inviteEventSchema>;
export type InviteData = z.infer<typeof inviteDataSchema>;
export type InviteDraft = z.infer<typeof inviteDraftSchema>;

export const DRAFT_STORAGE_KEY = "wedding-invite-draft-v2";
