import type { InviteTheme } from "@/lib/invites/schema";

export type InviteAssetMap = {
  cover: string;
  seal: string;
  hero: string;
  letterPaper: string;
  letterBorder: string;
  family: string;
  eventFrame: string;
  countdown: string;
  closing: string;
  divider: string;
  corner: string;
  gateLeft: string;
  gateRight: string;
};

export const THEME_ASSETS: Record<InviteTheme, InviteAssetMap> = {
  midnight: {
    cover: "/invites/midnight/cover-backdrop.jpg",
    seal: "/invites/midnight/seal.png",
    hero: "/invites/midnight/hero-backdrop.jpg",
    letterPaper: "/invites/midnight/letter-paper.jpg",
    letterBorder: "/invites/midnight/letter-border.png",
    family: "/invites/midnight/family-scene.jpg",
    eventFrame: "/invites/midnight/event-frame.png",
    countdown: "/invites/midnight/countdown-backdrop.jpg",
    closing: "/invites/midnight/closing-scene.jpg",
    divider: "/invites/midnight/divider.png",
    corner: "/invites/midnight/corner-flourish.png",
    gateLeft: "/invites/midnight/gate-left.jpg",
    gateRight: "/invites/midnight/gate-right.jpg",
  },
  ivory: {
    cover: "/invites/ivory/cover-backdrop.jpg",
    seal: "/invites/ivory/seal.png",
    hero: "/invites/ivory/hero-backdrop.jpg",
    letterPaper: "/invites/ivory/letter-paper.jpg",
    letterBorder: "/invites/ivory/letter-border.png",
    family: "/invites/ivory/family-scene.jpg",
    eventFrame: "/invites/ivory/event-frame.png",
    countdown: "/invites/ivory/countdown-backdrop.jpg",
    closing: "/invites/ivory/closing-scene.jpg",
    divider: "/invites/ivory/divider.png",
    corner: "/invites/ivory/corner-flourish.png",
    gateLeft: "/invites/ivory/gate-left.jpg",
    gateRight: "/invites/ivory/gate-right.jpg",
  },
  lantern: {
    cover: "/invites/lantern/cover-backdrop.jpg",
    seal: "/invites/lantern/seal.png",
    hero: "/invites/lantern/hero-backdrop.jpg",
    letterPaper: "/invites/lantern/letter-paper.jpg",
    letterBorder: "/invites/lantern/letter-border.png",
    family: "/invites/lantern/family-scene.jpg",
    eventFrame: "/invites/lantern/event-frame.png",
    countdown: "/invites/lantern/countdown-backdrop.jpg",
    closing: "/invites/lantern/closing-scene.jpg",
    divider: "/invites/lantern/divider.png",
    corner: "/invites/lantern/corner-flourish.png",
    gateLeft: "/invites/lantern/gate-left.jpg",
    gateRight: "/invites/lantern/gate-right.jpg",
  },
};

export function inviteAssets(theme: InviteTheme = "midnight") {
  return THEME_ASSETS[theme] ?? THEME_ASSETS.midnight;
}

export const THEME_PAGE_BG: Record<InviteTheme, string> = {
  midnight: "#071221",
  ivory: "#f6efe2",
  lantern: "#141a2e",
};
