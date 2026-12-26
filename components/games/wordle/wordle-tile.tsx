"use client";

import { cn } from "@/lib/utils";
import type { LetterStatus } from "@/lib/wordle/game-engine";

interface WordleTileProps {
  letter: string;
  status?: LetterStatus | "empty" | "filled";
  reveal?: boolean;
  delayMs?: number;
  pop?: boolean;
}

const STATUS_CLASS: Record<LetterStatus, string> = {
  correct: "border-primary bg-primary text-primary-foreground shadow-[var(--box-shadow-neon-sm)]",
  present: "border-[#ffcc00] bg-[#ffcc00] text-background",
  absent: "border-border bg-muted text-muted-foreground",
};

const FILLED_CLASS = "border-primary/50 bg-card text-foreground";
const EMPTY_CLASS = "border-border bg-card/60 text-transparent";
const FACE_CLASS =
  "wordle-tile-face border font-heading text-lg font-black uppercase tracking-wider sm:text-2xl";

export default function WordleTile({
  letter,
  status = "empty",
  reveal = false,
  delayMs = 0,
  pop = false,
}: WordleTileProps) {
  const hasResult = status === "correct" || status === "present" || status === "absent";
  const flipping = reveal && hasResult;

  return (
    <div
      className={cn(
        "wordle-tile aspect-square w-full",
        pop && letter ? "wordle-tile-pop" : null,
        flipping ? "wordle-tile-flip" : null
      )}
    >
      {flipping ? (
        <div className="wordle-tile-flipper" style={{ animationDelay: `${delayMs}ms` }}>
          <div className={cn(FACE_CLASS, "wordle-tile-front", FILLED_CLASS)} aria-hidden="true">
            {letter}
          </div>
          <div
            className={cn(FACE_CLASS, "wordle-tile-back", STATUS_CLASS[status])}
            aria-hidden="true"
          >
            {letter}
          </div>
        </div>
      ) : (
        <div
          className={cn(
            FACE_CLASS,
            hasResult ? STATUS_CLASS[status] : letter ? FILLED_CLASS : EMPTY_CLASS
          )}
          aria-hidden="true"
        >
          {letter}
        </div>
      )}
    </div>
  );
}
