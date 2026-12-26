import answersJson from "@/data/wordle/answers.json";
import guessesJson from "@/data/wordle/guesses.json";
import { isCompleteWord, normalizeWord } from "@/lib/wordle/game-engine";

const ANSWERS: readonly string[] = (answersJson as string[]).filter(isCompleteWord);
const GUESS_SET: ReadonlySet<string> = new Set(
  [...(guessesJson as string[]), ...ANSWERS].map((word) => word.toLowerCase())
);

export function getAnswerWords(): readonly string[] {
  return ANSWERS;
}

export function isAllowedGuess(word: string): boolean {
  const normalized = normalizeWord(word);
  return isCompleteWord(normalized) && GUESS_SET.has(normalized);
}
