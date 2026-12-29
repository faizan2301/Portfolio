"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import type { InviteLook } from "@/lib/invites/theme-look";

export const WEDDING_NASHEED_SRC = "/WeddingNasheed.m4a";

export type InviteNasheedHandle = {
  play: () => void;
};

type InviteNasheedProps = {
  look: InviteLook;
  cardRef: RefObject<HTMLElement | null>;
  visible: boolean;
};

const InviteNasheed = forwardRef<InviteNasheedHandle, InviteNasheedProps>(
  function InviteNasheed({ look, cardRef, visible }, ref) {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [playing, setPlaying] = useState(false);
    const [anchor, setAnchor] = useState({ right: 16, bottom: 20 });
    const light = look.theme === "ivory";

    const play = () => {
      const audio = audioRef.current;
      if (!audio) return;
      audio.loop = true;
      audio.volume = 0.86;
      void audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    };

    const pause = () => {
      audioRef.current?.pause();
      setPlaying(false);
    };

    useImperativeHandle(ref, () => ({ play }), []);

    useEffect(() => {
      const audio = audioRef.current;
      return () => {
        audio?.pause();
      };
    }, []);

    useEffect(() => {
      if (!visible) return;

      const update = () => {
        const rect = cardRef.current?.getBoundingClientRect();
        if (!rect) return;
        setAnchor({
          right: Math.max(12, window.innerWidth - rect.right + 14),
          bottom: 20,
        });
      };

      update();
      window.addEventListener("resize", update);
      window.addEventListener("scroll", update, { passive: true });
      return () => {
        window.removeEventListener("resize", update);
        window.removeEventListener("scroll", update);
      };
    }, [cardRef, visible]);

    const buttonStyle: CSSProperties = {
      right: anchor.right,
      bottom: anchor.bottom,
      color: light ? look.letterInk : look.ink,
      borderColor: look.manageBorder,
      background: light ? "rgba(255, 250, 241, 0.92)" : look.managePanel,
    };

    return (
      <>
        <audio ref={audioRef} src={WEDDING_NASHEED_SRC} preload="auto" loop playsInline />
        {visible ? (
          <button
            type="button"
            onClick={() => (playing ? pause() : play())}
            aria-label={playing ? "Mute wedding nasheed" : "Play wedding nasheed"}
            aria-pressed={playing}
            className="fixed z-50 flex h-11 w-11 items-center justify-center rounded-full border shadow-[0_8px_20px_rgba(0,0,0,0.28)]"
            style={buttonStyle}
          >
            {playing ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M4 9.5v5h3.2L12 18.8V5.2L7.2 9.5H4Zm11.7.2 1.4-1.4 1.4 1.4 1.4-1.4 1.4 1.4-1.4 1.4 1.4 1.4-1.4 1.4-1.4-1.4-1.4 1.4-1.4-1.4 1.4-1.4-1.4-1.4Z"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M4 9.5v5h3.2L12 18.8V5.2L7.2 9.5H4Zm11.1-.8a4.2 4.2 0 0 1 0 6.6l-1.3-1.3a2.4 2.4 0 0 0 0-4l1.3-1.3Zm2.6-2.6a7.8 7.8 0 0 1 0 11.8l-1.3-1.3a6 6 0 0 0 0-9.2l1.3-1.3Z"
                />
              </svg>
            )}
          </button>
        ) : null}
      </>
    );
  }
);

export default InviteNasheed;
