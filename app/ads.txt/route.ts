import { getAdsTxtPublisherId } from "@/lib/ads/config";

/**
 * Official AdSense ads.txt line. Publisher ID is read from env — never invented.
 * Google's certification authority ID for AdSense is public and constant.
 */
export function GET() {
  const publisherId = getAdsTxtPublisherId();

  if (!publisherId) {
    return new Response(
      "# Configure ADSENSE_CLIENT to publish ads.txt.\n",
      {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "public, max-age=0, must-revalidate",
        },
      }
    );
  }

  const body = `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`;

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
