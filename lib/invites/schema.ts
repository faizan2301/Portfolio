import { z } from "zod";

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

const utcOffsetSchema = z
  .string()
  .trim()
  .regex(/^[+-](?:0\d|1[0-4]):[0-5]\d$/, "Use a UTC offset like +04:00");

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
  title: z
    .string()
    .trim()
    .min(1, "Event title is required")
    .max(80, "Event title must be at most 80 characters"),
  date: z
    .string()
    .trim()
    .min(1, "Event date is required")
    .max(40, "Event date must be at most 40 characters"),
  time: z
    .string()
    .trim()
    .min(1, "Event time is required")
    .max(20, "Event time must be at most 20 characters"),
  utcOffset: utcOffsetSchema,
  venue: z
    .string()
    .trim()
    .min(1, "Venue is required")
    .max(160, "Venue must be at most 160 characters"),
  mapsUrl: optionalHttpsUrl,
});

export const inviteDataSchema = z.object({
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
  sections: z
    .array(inviteSectionSchema)
    .max(8, "You can add at most 8 extra sections"),
  events: z
    .array(inviteEventSchema)
    .min(1, "Add at least one event")
    .max(4, "You can add at most 4 events"),
});

export const inviteDraftSchema = z.object({
  groomName: z.string().max(60),
  brideName: z.string().max(60),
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
      title: z.string().max(80),
      date: z.string().max(40),
      time: z.string().max(20),
      utcOffset: z.string().max(6),
      venue: z.string().max(160),
      mapsUrl: z.string().max(300),
    })
  ),
});

export type InviteSection = z.infer<typeof inviteSectionSchema>;
export type InviteEvent = z.infer<typeof inviteEventSchema>;
export type InviteData = z.infer<typeof inviteDataSchema>;
export type InviteDraft = z.infer<typeof inviteDraftSchema>;

export const DRAFT_STORAGE_KEY = "wedding-invite-draft";
