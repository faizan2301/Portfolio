import {
  ADSENSE_SCRIPT_SRC_BASE,
  getAdSenseClientId,
  shouldLoadAdSenseScript,
} from "@/lib/ads/config";

/**
 * Official AdSense site tag. Rendered once in the root document head.
 * Publisher ID comes from ADSENSE_CLIENT — never hardcoded.
 */
export default function AdSenseScript() {
  if (!shouldLoadAdSenseScript()) {
    return null;
  }

  const client = getAdSenseClientId();
  if (!client) {
    return null;
  }

  return (
    <script
      async
      src={`${ADSENSE_SCRIPT_SRC_BASE}${client}`}
      crossOrigin="anonymous"
    />
  );
}
