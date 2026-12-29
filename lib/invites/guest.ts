export type GuestInvite = {
  to: string;
  seats: number | null;
  extra: number;
  events: string[];
};

export const EMPTY_GUEST: GuestInvite = {
  to: "",
  seats: null,
  extra: 0,
  events: [],
};

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function parseCount(value: string, fallback: number | null): number | null {
  if (!value.trim()) return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) return fallback;
  return parsed;
}

export function slugifyEvent(title: string, fallback = "event"): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return slug || fallback;
}

export function uniqueEventSlug(title: string, used: Set<string>, fallback = "event"): string {
  const base = slugifyEvent(title, fallback);
  if (!used.has(base)) return base;
  for (let index = 2; index < 20; index += 1) {
    const next = `${base.slice(0, 36)}-${index}`;
    if (!used.has(next)) return next;
  }
  return `${base.slice(0, 32)}-${Date.now().toString(36).slice(-4)}`;
}

export function parseGuestParams(
  searchParams: Record<string, string | string[] | undefined> | URLSearchParams
): GuestInvite {
  const read = (key: string) => {
    if (searchParams instanceof URLSearchParams) return searchParams.get(key) ?? "";
    return firstValue(searchParams[key]);
  };

  const seats = parseCount(read("seats"), null);
  const extra = parseCount(read("extra"), 0) ?? 0;
  const events = read("events")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 6);

  return {
    to: read("to").trim().slice(0, 120),
    seats: seats === null ? null : Math.min(20, Math.max(1, seats)),
    extra: Math.min(10, Math.max(0, extra)),
    events,
  };
}

export function guestSeatLimit(guest: GuestInvite): number {
  if (guest.seats === null) return 10;
  return Math.min(20, guest.seats + guest.extra);
}

export function buildGuestInviteUrl(
  publicUrl: string,
  guest: {
    to?: string;
    seats?: number | null;
    extra?: number;
    events?: string[];
  }
): string {
  const url = new URL(publicUrl);
  const to = guest.to?.trim() ?? "";
  if (to) url.searchParams.set("to", to);
  else url.searchParams.delete("to");

  if (guest.seats && guest.seats > 0) url.searchParams.set("seats", String(guest.seats));
  else url.searchParams.delete("seats");

  const extra = guest.extra ?? 0;
  if (guest.seats && guest.seats > 0) url.searchParams.set("extra", String(Math.max(0, extra)));
  else url.searchParams.delete("extra");

  const events = (guest.events ?? []).map((item) => item.trim()).filter(Boolean);
  if (events.length > 0) url.searchParams.set("events", events.join(","));
  else url.searchParams.delete("events");

  return url.toString();
}
