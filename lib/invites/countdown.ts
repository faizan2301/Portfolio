const MONTHS: Record<string, number> = {
  january: 0,
  jan: 0,
  february: 1,
  feb: 1,
  march: 2,
  mar: 2,
  april: 3,
  apr: 3,
  may: 4,
  june: 5,
  jun: 5,
  july: 6,
  jul: 6,
  august: 7,
  aug: 7,
  september: 8,
  sept: 8,
  sep: 8,
  october: 9,
  oct: 9,
  november: 10,
  nov: 10,
  december: 11,
  dec: 11,
};

function atLocalTime(year: number, month: number, day: number, timeText: string): Date | null {
  const date = new Date(year, month, day, 0, 0, 0, 0);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }

  const time = timeText.trim().toLowerCase().replace(/\./g, "");
  if (!time) return date;

  const match = time.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/);
  if (!match) return date;

  let hours = Number.parseInt(match[1], 10);
  const minutes = match[2] ? Number.parseInt(match[2], 10) : 0;
  const meridiem = match[3];
  if (meridiem === "pm" && hours < 12) hours += 12;
  if (meridiem === "am" && hours === 12) hours = 0;
  if (hours > 23 || minutes > 59) return date;

  date.setHours(hours, minutes, 0, 0);
  return date;
}

export function parseEventDateTime(dateText: string, timeText = ""): Date | null {
  const raw = dateText
    .trim()
    .replace(
      /^(monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|wed|thu|fri|sat|sun),?\s+/i,
      ""
    );
  if (!raw) return null;

  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    return atLocalTime(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]), timeText);
  }

  const dayMonthYear = raw.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
  if (dayMonthYear) {
    const day = Number(dayMonthYear[1]);
    const month = Number(dayMonthYear[2]);
    if (month >= 1 && month <= 12) {
      return atLocalTime(Number(dayMonthYear[3]), month - 1, day, timeText);
    }
  }

  const named = raw
    .toLowerCase()
    .replace(/,/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .match(
      /^(?:(\d{1,2})(?:st|nd|rd|th)?\s+)?([a-z]+)(?:\s+(\d{1,2})(?:st|nd|rd|th)?)?,?\s+(\d{4})$/
    );
  if (named) {
    const month = MONTHS[named[2]];
    if (month !== undefined) {
      const day = Number(named[1] || named[3]);
      if (day) return atLocalTime(Number(named[4]), month, day, timeText);
    }
  }

  const parsed = Date.parse(raw);
  if (Number.isNaN(parsed)) return null;
  const date = new Date(parsed);
  if (!timeText.trim()) return date;
  return atLocalTime(date.getFullYear(), date.getMonth(), date.getDate(), timeText);
}

export function firstCountdownTarget(
  events: Array<{ date: string; time: string }>
): Date | null {
  for (const event of events) {
    const parsed = parseEventDateTime(event.date, event.time);
    if (parsed) return parsed;
  }
  return null;
}

export function remainingParts(target: Date, now = new Date()) {
  const diff = Math.max(0, target.getTime() - now.getTime());
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    started: diff === 0,
  };
}
