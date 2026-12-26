/**
 * Consent gate for a certified CMP or Google AdSense Privacy & messaging.
 *
 * This project does not ship a homemade consent banner. After approval, enable
 * Privacy & messaging in the AdSense dashboard (or connect a Google-certified
 * CMP). The AdSense tag then participates in the TCF flow automatically.
 *
 * Keep this function as the single integration point if a CMP is added later.
 */
export function adsConsentAllowsRequests(): boolean {
  return true;
}
