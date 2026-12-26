export const AD_PLACEMENTS = {
  toolsList: "toolsList",
  toolsCategoryList: "toolsCategoryList",
  toolDetail: "toolDetail",
  gamesList: "gamesList",
  gameDetail: "gameDetail",
} as const;

export type AdPlacement = (typeof AD_PLACEMENTS)[keyof typeof AD_PLACEMENTS];

const PLACEHOLDER_CLIENT = /x{4,}/i;
const CLIENT_ID_PATTERN = /^ca-pub-\d+$/;
const SLOT_ID_PATTERN = /^\d+$/;

const SLOT_ENV: Record<AdPlacement, string | undefined> = {
  toolsList: process.env.ADSENSE_SLOT_TOOLS_LIST,
  toolsCategoryList: process.env.ADSENSE_SLOT_TOOLS_CATEGORY_LIST,
  toolDetail: process.env.ADSENSE_SLOT_TOOL_DETAIL,
  gamesList: process.env.ADSENSE_SLOT_GAMES_LIST,
  gameDetail: process.env.ADSENSE_SLOT_GAME_DETAIL,
};

function readEnv(value: string | undefined): string {
  return value?.trim() ?? "";
}

export function getAdSenseClientId(): string | null {
  const client = readEnv(process.env.ADSENSE_CLIENT);
  if (!client || PLACEHOLDER_CLIENT.test(client) || !CLIENT_ID_PATTERN.test(client)) {
    return null;
  }
  return client;
}

export function getAdsTxtPublisherId(): string | null {
  const client = getAdSenseClientId();
  if (!client) return null;
  return client.replace(/^ca-/, "");
}

export function isAdSenseFlagEnabled(): boolean {
  return readEnv(process.env.ADSENSE_ENABLED).toLowerCase() === "true";
}

export function isAdSenseDevelopment(): boolean {
  return process.env.NODE_ENV === "development";
}

/** Load the official AdSense tag whenever a real publisher ID is configured. */
export function shouldLoadAdSenseScript(): boolean {
  return getAdSenseClientId() !== null;
}

export function getAdSlotId(placement: AdPlacement): string | null {
  const specific = readEnv(SLOT_ENV[placement]);
  const fallback = readEnv(process.env.ADSENSE_SLOT_DEFAULT);
  const slot = specific || fallback;
  if (!slot || !SLOT_ID_PATTERN.test(slot)) {
    return null;
  }
  return slot;
}

/**
 * Ad units render only after approval, with a real publisher ID and slot ID.
 * Development stays ad-free even if the enable flag is on.
 */
export function shouldRenderAdPlacement(placement: AdPlacement): boolean {
  if (isAdSenseDevelopment()) return false;
  if (!isAdSenseFlagEnabled()) return false;
  if (!getAdSenseClientId()) return false;
  if (!getAdSlotId(placement)) return false;
  return true;
}

export const ADSENSE_SCRIPT_SRC_BASE =
  "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=";
