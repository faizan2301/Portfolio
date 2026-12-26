"use client";

import { BarChart3, CircleHelp } from "lucide-react";

interface GameHeaderProps {
  guessesUsed: number;
  maxGuesses: number;
  onOpenInstructions: () => void;
  onOpenStats: () => void;
}

export default function GameHeader({
  guessesUsed,
  maxGuesses,
  onOpenInstructions,
  onOpenStats,
}: GameHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="font-mono text-sm text-foreground">
        <span className="hud-label me-2">Guesses</span>
        <span className="hud-value">
          {guessesUsed} / {maxGuesses}
        </span>
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onOpenInstructions}
          className="border border-transparent p-2 text-muted-foreground transition-colors hover:border-primary/30 hover:text-primary cyber-chamfer-sm"
          aria-label="How to play"
        >
          <CircleHelp className="h-4 w-4" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={onOpenStats}
          className="border border-transparent p-2 text-muted-foreground transition-colors hover:border-primary/30 hover:text-primary cyber-chamfer-sm"
          aria-label="Statistics"
        >
          <BarChart3 className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
