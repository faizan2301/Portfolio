"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "framer-motion";
import { CyberButton } from "@/components/ui/cyber-button";
import GameHeader from "@/components/games/wordle/game-header";
import GameInstructionsModal from "@/components/games/wordle/game-instructions-modal";
import GameResultModal from "@/components/games/wordle/game-result-modal";
import GameStatisticsModal from "@/components/games/wordle/game-statistics-modal";
import WordleBoard from "@/components/games/wordle/wordle-board";
import WordleKeyboard from "@/components/games/wordle/wordle-keyboard";
import {
  MAX_GUESSES,
  WORD_LENGTH,
  describeGuess,
  evaluateGuess,
  isWinningResult,
  keyboardStatuses,
  type EvaluatedGuess,
  type GameStatus,
} from "@/lib/wordle/game-engine";
import {
  emptyStats,
  loadStats,
  recordFinishedGame,
  saveStats,
  type WordleStats,
} from "@/lib/wordle/statistics";
import { pickAnswer } from "@/lib/wordle/word-generator";
import { isAllowedGuess } from "@/lib/wordle/word-list";

const REVEAL_MS = 1800;
const TOAST_MS = 1600;

interface Session {
  answer: string;
  guesses: EvaluatedGuess[];
  status: GameStatus;
  statsRecorded: boolean;
}

interface GameSnapshot {
  session: Session | null;
  stats: WordleStats;
}

const SERVER_SNAPSHOT: GameSnapshot = { session: null, stats: emptyStats() };

let snapshot: GameSnapshot = SERVER_SNAPSHOT;
let booted = false;
let previousAnswer: string | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function createSession(): Session {
  const answer = pickAnswer(previousAnswer);
  previousAnswer = answer;
  return {
    answer,
    guesses: [],
    status: "playing",
    statsRecorded: false,
  };
}

function bootSnapshot(): GameSnapshot {
  if (!booted) {
    booted = true;
    snapshot = {
      session: createSession(),
      stats: loadStats(),
    };
  }
  return snapshot;
}

function getSnapshot(): GameSnapshot {
  return bootSnapshot();
}

function getServerSnapshot(): GameSnapshot {
  return SERVER_SNAPSHOT;
}

function commit(next: GameSnapshot) {
  snapshot = next;
  emit();
}

export default function WordleGame() {
  const reducedMotion = useReducedMotion();
  const { session, stats } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [currentGuess, setCurrentGuess] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("Guess the hidden five-letter word.");
  const [shake, setShake] = useState(false);
  const [revealingRow, setRevealingRow] = useState<number | null>(null);
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const guesses = useMemo(() => session?.guesses ?? [], [session]);
  const status = session?.status ?? "playing";
  const answer = session?.answer ?? "";
  const ready = session !== null;
  const keyStatuses = useMemo(() => {
    const visibleGuesses = revealingRow === null ? guesses : guesses.slice(0, revealingRow);
    return keyboardStatuses(visibleGuesses);
  }, [guesses, revealingRow]);
  const inputLocked = !ready || status !== "playing" || revealingRow !== null;
  const modalOpen = instructionsOpen || statsOpen || resultOpen;

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), TOAST_MS);
  }, []);

  const triggerShake = useCallback(() => {
    setShake(true);
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => setShake(false), 420);
  }, []);

  const startGame = useCallback((announce = true) => {
    commit({ session: createSession(), stats: snapshot.stats });
    setCurrentGuess("");
    setShake(false);
    setRevealingRow(null);
    setResultOpen(false);
    setStatsOpen(false);
    setToast(null);
    if (announce) {
      setAnnouncement("New game started. Guess the hidden five-letter word.");
    }
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const finishGame = useCallback(
    (nextStatus: GameStatus, guessCount: number, nextAnswer: string, nextGuesses: EvaluatedGuess[]) => {
      const current = snapshot.session;
      if (!current) return;

      let nextStats = snapshot.stats;
      if (!current.statsRecorded) {
        nextStats = recordFinishedGame(loadStats(), nextStatus === "won", guessCount);
        saveStats(nextStats);
      }

      commit({
        session: {
          ...current,
          guesses: nextGuesses,
          status: nextStatus,
          statsRecorded: true,
        },
        stats: nextStats,
      });

      setResultOpen(true);
      if (nextStatus === "won") {
        setAnnouncement(
          `Congratulations! You guessed ${nextAnswer.toUpperCase()} in ${guessCount} ${guessCount === 1 ? "try" : "tries"}.`
        );
        showToast("Congratulations!");
      } else {
        setAnnouncement(`Better luck next time! The word was ${nextAnswer.toUpperCase()}.`);
        showToast("Better luck next time!");
      }
    },
    [showToast]
  );

  const submitGuess = useCallback(() => {
    if (!session || inputLocked) return;

    if (currentGuess.length < WORD_LENGTH) {
      triggerShake();
      showToast("Not enough letters");
      setAnnouncement("Not enough letters.");
      return;
    }

    if (!isAllowedGuess(currentGuess)) {
      triggerShake();
      showToast("Not in word list");
      setAnnouncement("Not in word list.");
      return;
    }

    const result = evaluateGuess(currentGuess, session.answer);
    const evaluated: EvaluatedGuess = { word: currentGuess, result };
    const nextGuesses = [...session.guesses, evaluated];
    const won = isWinningResult(result);
    const lost = !won && nextGuesses.length >= MAX_GUESSES;
    const rowIndex = session.guesses.length;

    commit({
      session: { ...session, guesses: nextGuesses },
      stats: snapshot.stats,
    });
    setCurrentGuess("");
    setRevealingRow(rowIndex);
    setAnnouncement(describeGuess(evaluated));

    const revealDelay = reducedMotion ? 0 : REVEAL_MS;
    if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
    revealTimerRef.current = window.setTimeout(() => {
      setRevealingRow(null);
      if (won) finishGame("won", nextGuesses.length, session.answer, nextGuesses);
      else if (lost) finishGame("lost", nextGuesses.length, session.answer, nextGuesses);
      else {
        const remaining = MAX_GUESSES - nextGuesses.length;
        setAnnouncement(
          `${describeGuess(evaluated)}. ${remaining} ${remaining === 1 ? "guess" : "guesses"} left.`
        );
      }
    }, revealDelay);
  }, [
    currentGuess,
    finishGame,
    inputLocked,
    reducedMotion,
    session,
    showToast,
    triggerShake,
  ]);

  const handleKey = useCallback(
    (key: string) => {
      if (modalOpen) return;
      const normalized = key.toLowerCase();

      if (normalized === "enter") {
        submitGuess();
        return;
      }

      if (normalized === "backspace") {
        if (inputLocked) return;
        setCurrentGuess((value) => value.slice(0, -1));
        return;
      }

      if (!/^[a-z]$/.test(normalized) || inputLocked) return;
      setCurrentGuess((value) => (value.length < WORD_LENGTH ? `${value}${normalized}` : value));
    },
    [inputLocked, modalOpen, submitGuess]
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Enter") {
        event.preventDefault();
        handleKey("enter");
        return;
      }
      if (event.key === "Backspace") {
        event.preventDefault();
        handleKey("backspace");
        return;
      }
      if (/^[a-zA-Z]$/.test(event.key)) {
        handleKey(event.key);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleKey]);

  const handleNewGame = useCallback(() => {
    startGame(true);
  }, [startGame]);

  return (
    <div className="space-y-4 sm:space-y-5">
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>

      <div className="cyber-terminal">
        <div className="cyber-terminal-header">
          <span className="cyber-terminal-dot bg-[#ff3366]" />
          <span className="cyber-terminal-dot bg-[#ffcc00]" />
          <span className="cyber-terminal-dot bg-[#00ff88]" />
          <span className="ms-2 font-label text-xs uppercase tracking-widest text-muted-foreground">
            wordle.sys
          </span>
        </div>
        <div className="space-y-5 p-3 sm:p-6">
          <GameHeader
            guessesUsed={guesses.length}
            maxGuesses={MAX_GUESSES}
            onOpenInstructions={() => setInstructionsOpen(true)}
            onOpenStats={() => setStatsOpen(true)}
          />

          <div className="relative min-h-8">
            {toast ? (
              <div
                className="absolute inset-x-0 -top-1 z-10 mx-auto w-fit border border-primary/40 bg-background px-3 py-1.5 text-center font-label text-xs uppercase tracking-widest text-primary shadow-[var(--box-shadow-neon-sm)]"
                role="status"
              >
                {toast}
              </div>
            ) : null}
          </div>

          {ready ? (
            <WordleBoard
              guesses={guesses}
              currentGuess={currentGuess}
              shake={shake}
              revealingRow={revealingRow}
              status={status}
            />
          ) : (
            <div
              className="mx-auto grid w-full max-w-[22rem] grid-rows-6 gap-1.5 sm:max-w-sm"
              aria-busy="true"
            >
              <span className="sr-only">Loading Wordle</span>
              {Array.from({ length: MAX_GUESSES }, (_, row) => (
                <div key={row} className="grid grid-cols-5 gap-1.5 sm:gap-2">
                  {Array.from({ length: WORD_LENGTH }, (_, col) => (
                    <div key={col} className="aspect-square border border-border bg-card/60" />
                  ))}
                </div>
              ))}
            </div>
          )}

          {status !== "playing" && revealingRow === null ? (
            <div className="flex justify-center">
              <CyberButton type="button" onClick={handleNewGame}>
                New Game
              </CyberButton>
            </div>
          ) : null}

          <WordleKeyboard statuses={keyStatuses} disabled={inputLocked} onKey={handleKey} />
        </div>
      </div>

      <GameInstructionsModal open={instructionsOpen} onClose={() => setInstructionsOpen(false)} />
      <GameStatisticsModal
        open={statsOpen}
        stats={stats}
        highlightGuesses={status === "won" ? guesses.length : null}
        onClose={() => setStatsOpen(false)}
        onNewGame={status !== "playing" ? handleNewGame : undefined}
      />
      <GameResultModal
        open={resultOpen}
        status={status}
        answer={answer}
        guessCount={guesses.length}
        onClose={() => setResultOpen(false)}
        onNewGame={handleNewGame}
      />
    </div>
  );
}
