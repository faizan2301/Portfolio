"use client";

import { cn } from "@/lib/utils";
import {
  MAX_GUESSES,
  WORD_LENGTH,
  type EvaluatedGuess,
  type GameStatus,
} from "@/lib/wordle/game-engine";
import WordleTile from "@/components/games/wordle/wordle-tile";

interface WordleBoardProps {
  guesses: readonly EvaluatedGuess[];
  currentGuess: string;
  shake: boolean;
  revealingRow: number | null;
  status: GameStatus;
}

export default function WordleBoard({
  guesses,
  currentGuess,
  shake,
  revealingRow,
  status,
}: WordleBoardProps) {
  return (
    <div
      className="mx-auto grid w-full max-w-[22rem] grid-rows-6 gap-1.5 sm:max-w-sm sm:gap-2"
      role="grid"
      aria-label="Wordle board"
    >
      {Array.from({ length: MAX_GUESSES }, (_, rowIndex) => {
        const submitted = guesses[rowIndex];
        const isCurrent = rowIndex === guesses.length && status === "playing";
        const letters = submitted
          ? submitted.word.toUpperCase().split("")
          : isCurrent
            ? currentGuess
                .toUpperCase()
                .padEnd(WORD_LENGTH, " ")
                .split("")
                .map((char) => (char === " " ? "" : char))
            : Array.from({ length: WORD_LENGTH }, () => "");
        const revealing = revealingRow === rowIndex;
        const wonRow =
          status === "won" && rowIndex === guesses.length - 1 && revealingRow === null;

        return (
          <div
            key={rowIndex}
            role="row"
            className={cn(
              "grid grid-cols-5 gap-1.5 sm:gap-2",
              shake && isCurrent ? "wordle-row-shake" : null,
              wonRow ? "wordle-row-win" : null
            )}
          >
            {letters.map((letter, colIndex) => {
              const result = submitted?.result[colIndex];
              const tileStatus = submitted
                ? result ?? "filled"
                : letter
                  ? "filled"
                  : "empty";

              return (
                <div
                  key={colIndex}
                  role="gridcell"
                  aria-label={tileLabel(letter, result, Boolean(submitted) && !revealing)}
                >
                  <WordleTile
                    letter={letter}
                    status={tileStatus}
                    reveal={revealing}
                    delayMs={revealing ? colIndex * 280 : 0}
                    pop={isCurrent && Boolean(letter) && colIndex === currentGuess.length - 1}
                  />
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function tileLabel(
  letter: string,
  status: EvaluatedGuess["result"][number] | undefined,
  described: boolean
): string {
  if (!letter) return "Empty";
  if (!status || !described) return letter.toUpperCase();
  if (status === "correct") return `${letter.toUpperCase()}, correct`;
  if (status === "present") return `${letter.toUpperCase()}, wrong position`;
  return `${letter.toUpperCase()}, not in word`;
}
