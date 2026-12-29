"use client";

import { useEffect, useSyncExternalStore, type RefObject } from "react";

function subscribeMedia(query: string, onStoreChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onStoreChange) => subscribeMedia("(prefers-reduced-motion: reduce)", onStoreChange),
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

export function useCoarsePointer() {
  return useSyncExternalStore(
    (onStoreChange) => subscribeMedia("(pointer: coarse)", onStoreChange),
    () => window.matchMedia("(pointer: coarse)").matches,
    () => false
  );
}

export function useInvitePointer(
  ref: RefObject<HTMLElement | null>,
  enabled: boolean,
  glowEnabled: boolean
) {
  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) {
      node?.style.setProperty("--invite-px", "0");
      node?.style.setProperty("--invite-py", "0");
      node?.style.setProperty("--invite-glow", "0");
      return;
    }

    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let glow = 0;
    let glowTarget = 0;

    const tick = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      glow += (glowTarget - glow) * 0.16;
      node.style.setProperty("--invite-px", currentX.toFixed(3));
      node.style.setProperty("--invite-py", currentY.toFixed(3));
      node.style.setProperty("--invite-glow", glow.toFixed(3));
      frame = window.requestAnimationFrame(tick);
    };

    const setFromEvent = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      node.style.setProperty("--invite-gx", `${x}px`);
      node.style.setProperty("--invite-gy", `${y}px`);
      targetX = rect.width ? (x / rect.width) * 2 - 1 : 0;
      targetY = rect.height ? (y / rect.height) * 2 - 1 : 0;
      glowTarget = glowEnabled ? 1 : 0;
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      setFromEvent(event);
    };

    const handleLeave = () => {
      targetX = 0;
      targetY = 0;
      glowTarget = 0;
    };

    const handleDown = (event: PointerEvent) => {
      setFromEvent(event);
      if (event.pointerType === "touch") {
        glowTarget = glowEnabled ? 0.7 : 0;
        window.setTimeout(() => {
          glowTarget = 0;
        }, 420);
      }
    };

    node.addEventListener("pointermove", handleMove, { passive: true });
    node.addEventListener("pointerleave", handleLeave);
    node.addEventListener("pointerdown", handleDown, { passive: true });
    frame = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frame);
      node.removeEventListener("pointermove", handleMove);
      node.removeEventListener("pointerleave", handleLeave);
      node.removeEventListener("pointerdown", handleDown);
      node.style.setProperty("--invite-px", "0");
      node.style.setProperty("--invite-py", "0");
      node.style.setProperty("--invite-glow", "0");
    };
  }, [enabled, glowEnabled, ref]);
}
