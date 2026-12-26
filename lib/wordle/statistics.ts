export interface WordleStats {
  played: number;
  won: number;
  currentStreak: number;
  maxStreak: number;
  distribution: [number, number, number, number, number, number];
}

const STATS_KEY = "wordle:stats";

const EMPTY_STATS: WordleStats = {
  played: 0,
  won: 0,
  currentStreak: 0,
  maxStreak: 0,
  distribution: [0, 0, 0, 0, 0, 0],
};

let memoryStats: WordleStats = emptyStats();

function canUseStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    const probe = "__wordle_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return null;
  }
}

export function emptyStats(): WordleStats {
  return {
    ...EMPTY_STATS,
    distribution: [...EMPTY_STATS.distribution],
  };
}

export function winPercentage(stats: WordleStats): number | null {
  if (stats.played <= 0) return null;
  return Math.round((stats.won / stats.played) * 100);
}

export function formatWinPercentage(stats: WordleStats): string {
  const value = winPercentage(stats);
  return value === null ? "—" : `${value}%`;
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function parseStats(value: unknown): WordleStats {
  if (!value || typeof value !== "object") return emptyStats();
  const stats = value as Partial<WordleStats>;
  if (
    !isCount(stats.played) ||
    !isCount(stats.won) ||
    !isCount(stats.currentStreak) ||
    !isCount(stats.maxStreak) ||
    stats.won > stats.played ||
    stats.currentStreak > stats.maxStreak ||
    !Array.isArray(stats.distribution) ||
    stats.distribution.length !== 6 ||
    !stats.distribution.every(isCount)
  ) {
    return emptyStats();
  }

  const distribution = stats.distribution.map((count) => Math.floor(count)) as WordleStats["distribution"];
  const distributedWins = distribution.reduce((sum, count) => sum + count, 0);
  if (distributedWins !== Math.floor(stats.won)) {
    return emptyStats();
  }

  return {
    played: Math.floor(stats.played),
    won: Math.floor(stats.won),
    currentStreak: Math.floor(stats.currentStreak),
    maxStreak: Math.floor(stats.maxStreak),
    distribution,
  };
}

export function recordFinishedGame(
  stats: WordleStats,
  won: boolean,
  guessCount: number
): WordleStats {
  const next = {
    ...stats,
    distribution: [...stats.distribution] as WordleStats["distribution"],
    played: stats.played + 1,
    won: stats.won + (won ? 1 : 0),
    currentStreak: won ? stats.currentStreak + 1 : 0,
    maxStreak: won
      ? Math.max(stats.maxStreak, stats.currentStreak + 1)
      : stats.maxStreak,
  };

  if (won && guessCount >= 1 && guessCount <= 6) {
    next.distribution[guessCount - 1] += 1;
  }

  return next;
}

export function loadStats(): WordleStats {
  const storage = canUseStorage();
  if (!storage) return { ...memoryStats, distribution: [...memoryStats.distribution] };

  try {
    const raw = storage.getItem(STATS_KEY);
    if (!raw) return emptyStats();
    const parsed = parseStats(JSON.parse(raw) as unknown);
    memoryStats = parsed;
    return { ...parsed, distribution: [...parsed.distribution] };
  } catch {
    return { ...memoryStats, distribution: [...memoryStats.distribution] };
  }
}

export function saveStats(stats: WordleStats): void {
  memoryStats = {
    ...stats,
    distribution: [...stats.distribution],
  };

  const storage = canUseStorage();
  if (!storage) return;

  try {
    storage.setItem(STATS_KEY, JSON.stringify(memoryStats));
  } catch {
    // Quota or private mode: keep the in-memory copy.
  }
}
