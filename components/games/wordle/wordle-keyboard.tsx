"use client";

import { Delete } from "lucide-react";
import { cn } from "@/lib/utils";
import type { KeyStatus } from "@/lib/wordle/game-engine";

const ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["enter", "z", "x", "c", "v", "b", "n", "m", "backspace"],
] as const;

interface WordleKeyboardProps {
  statuses: Record<string, KeyStatus>;
  disabled?: boolean;
  onKey: (key: string) => void;
}

const STATUS_CLASS: Record<KeyStatus, string> = {
  unused: "border-border bg-card text-foreground hover:border-primary/50 hover:text-primary",
  correct: "border-primary bg-primary text-primary-foreground",
  present: "border-[#ffcc00] bg-[#ffcc00] text-background",
  absent: "border-border bg-muted text-muted-foreground",
};

export default function WordleKeyboard({
  statuses,
  disabled = false,
  onKey,
}: WordleKeyboardProps) {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-1.5 sm:gap-2" role="group" aria-label="On-screen keyboard">
      {ROWS.map((row) => (
        <div key={row.join("-")} className="flex justify-center gap-1 sm:gap-1.5">
          {row.map((key) => {
            const wide = key === "enter" || key === "backspace";
            const status = key.length === 1 ? (statuses[key] ?? "unused") : "unused";
            const label =
              key === "enter" ? "Enter" : key === "backspace" ? "Backspace" : key.toUpperCase();

            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                onClick={() => onKey(key)}
                aria-label={label}
                className={cn(
                  "flex h-12 min-w-0 items-center justify-center border font-label text-[11px] uppercase tracking-wider transition-colors touch-manipulation sm:h-14 sm:text-sm",
                  wide ? "flex-[1.45] px-1.5 sm:px-2" : "flex-1 px-0",
                  STATUS_CLASS[status],
                  disabled && "cursor-not-allowed opacity-70"
                )}
              >
                {key === "backspace" ? (
                  <Delete className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.5} aria-hidden="true" />
                ) : key === "enter" ? (
                  "Enter"
                ) : (
                  key
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
