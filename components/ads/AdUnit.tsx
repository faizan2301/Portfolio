"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { adsConsentAllowsRequests } from "@/lib/ads/consent";

const initializedSlots = new WeakSet<Element>();

type AdUnitProps = {
  client: string;
  slot: string;
};

export default function AdUnit({ client, slot }: AdUnitProps) {
  const insRef = useRef<HTMLModElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const node = insRef.current;
    if (!node || !client || !slot) return;
    if (!adsConsentAllowsRequests()) return;
    if (initializedSlots.has(node)) return;
    if (node.getAttribute("data-adsbygoogle-status")) {
      initializedSlots.add(node);
      return;
    }

    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      initializedSlots.add(node);
    } catch {
      // AdSense is unavailable or blocked; leave the reserved slot empty.
    }
  }, [client, slot, pathname]);

  if (!client) {
    return null;
  }

  return (
    <ins
      ref={insRef}
      className="adsbygoogle"
      style={{ display: "block" }}
      data-ad-client={client}
      data-ad-slot={slot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}
