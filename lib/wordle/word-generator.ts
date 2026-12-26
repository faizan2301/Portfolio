import { getAnswerWords } from "@/lib/wordle/word-list";

function randomIndex(length: number): number {
  if (length <= 1) return 0;
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const buffer = new Uint32Array(1);
    crypto.getRandomValues(buffer);
    return buffer[0] % length;
  }
  return Math.floor(Math.random() * length);
}

export function pickAnswer(previous?: string | null): string {
  const answers = getAnswerWords();
  if (answers.length === 0) {
    throw new Error("Wordle answer list is empty.");
  }

  const blocked = previous?.toLowerCase() ?? null;
  const pool =
    blocked && answers.length > 1
      ? answers.filter((word) => word !== blocked)
      : answers;

  return pool[randomIndex(pool.length)];
}
