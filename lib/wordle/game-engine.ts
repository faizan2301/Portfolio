export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;

export type LetterStatus = "correct" | "present" | "absent";
export type KeyStatus = LetterStatus | "unused";
export type GameStatus = "playing" | "won" | "lost";

export interface EvaluatedGuess {
  word: string;
  result: LetterStatus[];
}

const STATUS_RANK: Record<KeyStatus, number> = {
  unused: 0,
  absent: 1,
  present: 2,
  correct: 3,
};

export function normalizeWord(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z]/g, "");
}

export function isCompleteWord(word: string): boolean {
  return /^[a-z]{5}$/.test(word);
}

export function evaluateGuess(guess: string, answer: string): LetterStatus[] {
  const guessLetters = normalizeWord(guess);
  const answerLetters = normalizeWord(answer);

  if (!isCompleteWord(guessLetters) || !isCompleteWord(answerLetters)) {
    throw new Error("Wordle evaluation requires two 5-letter words.");
  }

  const result: LetterStatus[] = Array.from({ length: WORD_LENGTH }, () => "absent");
  const remaining = new Map<string, number>();

  for (let i = 0; i < WORD_LENGTH; i += 1) {
    const answerLetter = answerLetters[i];
    if (guessLetters[i] === answerLetter) {
      result[i] = "correct";
    } else {
      remaining.set(answerLetter, (remaining.get(answerLetter) ?? 0) + 1);
    }
  }

  for (let i = 0; i < WORD_LENGTH; i += 1) {
    if (result[i] === "correct") continue;
    const letter = guessLetters[i];
    const unused = remaining.get(letter) ?? 0;
    if (unused > 0) {
      result[i] = "present";
      remaining.set(letter, unused - 1);
    }
  }

  return result;
}

export function isWinningResult(result: readonly LetterStatus[]): boolean {
  return result.length === WORD_LENGTH && result.every((status) => status === "correct");
}

export function keyboardStatuses(
  guesses: readonly EvaluatedGuess[]
): Record<string, KeyStatus> {
  const statuses: Record<string, KeyStatus> = {};

  for (const guess of guesses) {
    for (let i = 0; i < guess.word.length; i += 1) {
      const letter = guess.word[i];
      const next = guess.result[i];
      const current = statuses[letter] ?? "unused";
      if (STATUS_RANK[next] > STATUS_RANK[current]) {
        statuses[letter] = next;
      }
    }
  }

  return statuses;
}

export function describeGuess(guess: EvaluatedGuess): string {
  const parts = guess.word.split("").map((letter, index) => {
    const status = guess.result[index];
    if (status === "correct") return `${letter.toUpperCase()} correct`;
    if (status === "present") return `${letter.toUpperCase()} present`;
    return `${letter.toUpperCase()} absent`;
  });
  return `${guess.word.toUpperCase()}: ${parts.join(", ")}`;
}
