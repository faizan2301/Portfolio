"use client";

import GameModal from "@/components/games/wordle/game-modal";

interface GameInstructionsModalProps {
  open: boolean;
  onClose: () => void;
}

export default function GameInstructionsModal({ open, onClose }: GameInstructionsModalProps) {
  return (
    <GameModal open={open} title="How to play" onClose={onClose}>
      <div className="space-y-4 font-mono text-sm leading-relaxed text-muted-foreground">
        <p className="text-foreground">Guess the hidden 5-letter word in 6 tries.</p>
        <ul className="space-y-2">
          <li>{"> "}Every guess must be a valid 5-letter English word.</li>
          <li>{"> "}Press Enter to submit, Backspace to delete.</li>
          <li>{"> "}Unlimited games — start a new word whenever you finish.</li>
        </ul>
        <div className="space-y-3">
          <p className="hud-label">Feedback</p>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center border border-primary bg-primary font-heading text-sm font-black text-primary-foreground">
              W
            </span>
            <span>Green: correct letter, correct position.</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center border border-[#ffcc00] bg-[#ffcc00] font-heading text-sm font-black text-background">
              O
            </span>
            <span>Yellow: letter is in the word, wrong position.</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center border border-border bg-muted font-heading text-sm font-black text-muted-foreground">
              R
            </span>
            <span>Gray: letter is not in the hidden word.</span>
          </div>
        </div>
        <p>Duplicate letters only light up as many times as they appear in the answer.</p>
      </div>
    </GameModal>
  );
}
