"use client";

import { useEffect, type ReactNode } from "react";

/**
 * Ensures the AdSense command queue exists once for the whole app.
 * Safe under React Strict Mode and client-side navigation.
 */
export default function AdSenseProvider({
  active,
  children,
}: {
  active: boolean;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!active) return;
    window.adsbygoogle = window.adsbygoogle || [];
  }, [active]);

  return children;
}
