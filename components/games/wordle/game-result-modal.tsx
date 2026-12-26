"use client";

import GameModal from "@/components/games/wordle/game-modal";
import { CyberButton } from "@/components/ui/cyber-button";
import type { GameStatus } from "@/lib/wordle/game-engine";

interface GameResultModalProps {
  open: boolean;
  status: GameStatus;
  answer: string;
  guessCount: number;
  onClose: () => void;
  onNewGame: () => void;
}

export default function GameResultModal({
  open,
  status,
  answer,
  guessCount,
  onClose,
  onNewGame,
}: GameResultModalProps) {
  const won = status === "won";

  return (
    <GameModal open={open} title={won ? "Victory" : "Game over"} onClose={onClose}>
      <div className="space-y-4 text-center" role="status">
        <h2 className={`font-heading text-2xl font-black tracking-widest ${won ? "neon-text" : "text-destructive"}`}>
          {won ? "Congratulations!" : "Better luck next time!"}
        </h2>
        <p className="font-mono text-sm text-muted-foreground">
          {won
            ? `Solved in ${guessCount} ${guessCount === 1 ? "guess" : "guesses"}.`
            : "The hidden word was"}
        </p>
        {!won ? (
          <p className="font-heading text-2xl tracking-[0.3em] text-foreground">{answer.toUpperCase()}</p>
        ) : (
          <p className="font-heading text-xl tracking-[0.28em] text-foreground">{answer.toUpperCase()}</p>
        )}
        <div className="pt-2">
          <CyberButton type="button" onClick={onNewGame}>
            New Game
          </CyberButton>
        </div>
      </div>
    </GameModal>
  );
}
