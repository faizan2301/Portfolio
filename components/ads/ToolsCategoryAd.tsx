"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const CATEGORY_HUBS = new Set([
  "/tools/mobile",
  "/tools/date-time",
  "/tools/color-ui",
  "/tools/git-devops",
  "/tools/rn-flutter",
  "/tools/network",
]);

/**
 * Category layouts wrap both hub listings and individual tools.
 * Hub pages render their own listing ad; detail pages get an ad after the tool.
 */
export default function ToolsCategoryAd({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const path = pathname.replace(/\/$/, "") || "/";

  if (CATEGORY_HUBS.has(path)) {
    return null;
  }

  const segments = path.split("/").filter(Boolean);
  if (segments[0] !== "tools" || segments.length < 3) {
    return null;
  }

  return children;
}
