"use client";

import GameModal from "@/components/games/wordle/game-modal";
import { CyberButton } from "@/components/ui/cyber-button";
import { formatWinPercentage, type WordleStats } from "@/lib/wordle/statistics";

interface GameStatisticsModalProps {
  open: boolean;
  stats: WordleStats;
  highlightGuesses?: number | null;
  onClose: () => void;
  onNewGame?: () => void;
}

export default function GameStatisticsModal({
  open,
  stats,
  highlightGuesses = null,
  onClose,
  onNewGame,
}: GameStatisticsModalProps) {
  const maxBar = Math.max(1, ...stats.distribution);

  return (
    <GameModal open={open} title="Statistics" onClose={onClose}>
      <div className="space-y-5">
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Played" value={String(stats.played)} />
          <Stat label="Win %" value={formatWinPercentage(stats)} />
          <Stat label="Streak" value={String(stats.currentStreak)} />
          <Stat label="Max streak" value={String(stats.maxStreak)} />
        </dl>
        <p className="font-mono text-xs text-muted-foreground">
          Games won {stats.won} / {stats.played}
        </p>

        <div>
          <p className="hud-label mb-3">Guess distribution</p>
          <ol className="space-y-1.5" aria-label="Guess distribution">
            {stats.distribution.map((count, index) => {
              const guesses = index + 1;
              const width = `${Math.max(8, (count / maxBar) * 100)}%`;
              const active = highlightGuesses === guesses;
              return (
                <li key={guesses} className="flex items-center gap-2 font-mono text-xs">
                  <span className="w-3 text-muted-foreground">{guesses}</span>
                  <div className="h-5 flex-1 bg-muted">
                    <div
                      className={active ? "flex h-5 items-center justify-end bg-primary px-2 text-primary-foreground" : "flex h-5 items-center justify-end bg-secondary px-2 text-foreground"}
                      style={{ width }}
                    >
                      {count}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {onNewGame ? (
          <div className="pt-1 text-center">
            <CyberButton type="button" onClick={onNewGame}>
              New Game
            </CyberButton>
          </div>
        ) : null}
      </div>
    </GameModal>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-border bg-card px-3 py-3 cyber-chamfer-sm">
      <dt className="hud-label">{label}</dt>
      <dd className="hud-value mt-1 font-heading text-xl font-black tracking-wider">{value}</dd>
    </div>
  );
}
