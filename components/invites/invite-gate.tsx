"use client";

import { motion } from "framer-motion";
import { BISMILLAH_ARABIC } from "@/lib/invites/defaults";
import { MIDNIGHT_ASSETS } from "@/lib/invites/midnight-assets";
import { cn } from "@/lib/utils";

type InviteGateProps = {
  groom: string;
  bride: string;
  blessing: string;
  preview?: boolean;
  opening: boolean;
  reducedMotion: boolean;
  onOpen: () => void;
};

export default function InviteGate({
  groom,
  bride,
  blessing,
  preview = false,
  opening,
  reducedMotion,
  onOpen,
}: InviteGateProps) {
  const swing = reducedMotion
    ? { duration: 0 }
    : { duration: 1.35, ease: [0.22, 0.7, 0.2, 1] as const };

  return (
    <motion.div
      className={cn(
        "invite-gate absolute inset-0 z-40 overflow-hidden",
        opening && "is-opening",
        preview ? "min-h-[720px]" : "min-h-[100dvh]"
      )}
      initial={false}
      animate={{ opacity: opening ? 0 : 1 }}
      transition={{ duration: reducedMotion ? 0 : 0.45, delay: opening && !reducedMotion ? 1.2 : 0 }}
    >
      <div className="invite-gate-flood" aria-hidden="true" />
      <motion.div
        className="invite-gate-leaf invite-gate-leaf-left"
        initial={false}
        animate={{ rotateY: opening && !reducedMotion ? -112 : 0 }}
        transition={swing}
        aria-hidden="true"
      >
        <div
          className="invite-gate-art"
          style={{ backgroundImage: `url(${MIDNIGHT_ASSETS.gateLeft})` }}
        />
      </motion.div>
      <motion.div
        className="invite-gate-leaf invite-gate-leaf-right"
        initial={false}
        animate={{ rotateY: opening && !reducedMotion ? 112 : 0 }}
        transition={swing}
        aria-hidden="true"
      >
        <div
          className="invite-gate-art"
          style={{ backgroundImage: `url(${MIDNIGHT_ASSETS.gateRight})` }}
        />
      </motion.div>

      <motion.div
        className="invite-gate-copy"
        initial={false}
        animate={{ opacity: opening ? 0 : 1, y: opening ? -10 : 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.45 }}
      >
        <p
          lang="ar"
          dir="rtl"
          className="text-[1.7rem] leading-relaxed text-[#f6edd9]"
          style={{ fontFamily: "var(--font-invite-arabic), serif" }}
        >
          {BISMILLAH_ARABIC}
        </p>
        <p className="mt-3 max-w-[16rem] text-[10px] uppercase leading-relaxed tracking-[0.16em] text-[#d4b483]">
          {blessing}
        </p>
        <p className="mt-8 text-[11px] uppercase tracking-[0.28em] text-[#d4b483]">
          Together with their families
        </p>
        <h1
          className="mt-4 break-words text-[2.35rem] leading-tight text-[#f6edd9] sm:text-[2.7rem]"
          style={{ fontFamily: "var(--font-invite-script), cursive" }}
        >
          {groom}
          <span className="mx-2 text-3xl text-[#d4b483]">&</span>
          {bride}
        </h1>
        <p className="mt-4 text-sm italic text-[#f0e2c4]">invite you to celebrate their wedding</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={MIDNIGHT_ASSETS.seal} alt="" className="mt-7 h-20 w-20 object-contain" />
        <p className="mt-5 text-[11px] uppercase tracking-[0.2em] text-[#f6edd9]">
          Touch the seal to enter
        </p>
      </motion.div>

      <button
        type="button"
        onClick={onOpen}
        disabled={opening}
        aria-label="Touch the seal to enter"
        className="absolute inset-0 z-20 cursor-pointer bg-transparent"
      />
    </motion.div>
  );
}
