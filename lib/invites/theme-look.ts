import type { InviteTheme } from "@/lib/invites/schema";
import { asInviteTheme } from "@/lib/invites/normalize";

export type InviteLook = {
  theme: InviteTheme;
  page: string;
  ink: string;
  accent: string;
  muted: string;
  letterInk: string;
  letterAccent: string;
  letterSoft: string;
  sceneInk: string;
  sceneMuted: string;
  heroOverlay: string;
  familyOverlay: string;
  closingOverlay: string;
  countdownOverlay: string;
  countdownPanel: string;
  countdownPanelBorder: string;
  gateShadow: string;
  glow: string;
  shine: string;
  glitter: string;
  floodInner: string;
  floodMid: string;
  managePanel: string;
  manageBorder: string;
  manageInk: string;
  error: string;
};

export const THEME_LOOKS: Record<InviteTheme, InviteLook> = {
  midnight: {
    theme: "midnight",
    page: "#071221",
    ink: "#f6edd9",
    accent: "#d4b483",
    muted: "#f0e2c4",
    letterInk: "#1b2740",
    letterAccent: "#8a6a3d",
    letterSoft: "#6d542c",
    sceneInk: "#f6edd9",
    sceneMuted: "#f0e2c4",
    heroOverlay: "linear-gradient(to bottom, rgba(7,18,33,0.18), rgba(7,18,33,0.72))",
    familyOverlay: "linear-gradient(rgba(7,18,33,0.28), rgba(7,18,33,0.42))",
    closingOverlay: "linear-gradient(to bottom, rgba(7,18,33,0.2), rgba(7,18,33,0.55))",
    countdownOverlay: "linear-gradient(rgba(7,18,33,0.35), rgba(7,18,33,0.55))",
    countdownPanel: "rgba(7,18,33,0.55)",
    countdownPanelBorder: "rgba(212,180,131,0.35)",
    gateShadow: "0 8px 24px rgba(7, 18, 33, 0.55)",
    glow: "rgba(212, 180, 131, 0.2)",
    shine: "rgba(212, 180, 131, 0.16)",
    glitter: "246, 226, 176",
    floodInner: "rgba(246, 237, 217, 0.58)",
    floodMid: "rgba(212, 180, 131, 0.2)",
    managePanel: "#0d1b33",
    manageBorder: "rgba(212,180,131,0.4)",
    manageInk: "#f6edd9",
    error: "#f0b4ae",
  },
  ivory: {
    theme: "ivory",
    page: "#f6efe2",
    ink: "#3a2c1c",
    accent: "#9a7340",
    muted: "#5c4636",
    letterInk: "#3a2c1c",
    letterAccent: "#9a7340",
    letterSoft: "#6d542c",
    sceneInk: "#3a2c1c",
    sceneMuted: "#5c4636",
    heroOverlay: "linear-gradient(to bottom, rgba(246,239,226,0.18), rgba(246,239,226,0.72))",
    familyOverlay: "linear-gradient(rgba(246,239,226,0.28), rgba(246,239,226,0.48))",
    closingOverlay: "linear-gradient(to bottom, rgba(246,239,226,0.22), rgba(246,239,226,0.62))",
    countdownOverlay: "linear-gradient(rgba(246,239,226,0.42), rgba(246,239,226,0.62))",
    countdownPanel: "rgba(255,250,241,0.72)",
    countdownPanelBorder: "rgba(154,115,64,0.4)",
    gateShadow: "0 1px 0 rgba(246, 239, 226, 0.8), 0 8px 22px rgba(246, 239, 226, 0.55)",
    glow: "rgba(154, 115, 64, 0.22)",
    shine: "rgba(154, 115, 64, 0.2)",
    glitter: "154, 115, 64",
    floodInner: "rgba(255, 250, 241, 0.7)",
    floodMid: "rgba(154, 115, 64, 0.18)",
    managePanel: "#fffaf1",
    manageBorder: "rgba(154,115,64,0.4)",
    manageInk: "#3a2c1c",
    error: "#8a3b32",
  },
  lantern: {
    theme: "lantern",
    page: "#141a2e",
    ink: "#f4e8d4",
    accent: "#d4b06a",
    muted: "#e4d2b4",
    letterInk: "#1c2438",
    letterAccent: "#8a6230",
    letterSoft: "#5c4a32",
    sceneInk: "#f4e8d4",
    sceneMuted: "#e4d2b4",
    heroOverlay: "linear-gradient(to bottom, rgba(20,26,46,0.2), rgba(20,26,46,0.74))",
    familyOverlay: "linear-gradient(rgba(20,26,46,0.3), rgba(20,26,46,0.46))",
    closingOverlay: "linear-gradient(to bottom, rgba(20,26,46,0.22), rgba(20,26,46,0.58))",
    countdownOverlay: "linear-gradient(rgba(20,26,46,0.36), rgba(20,26,46,0.56))",
    countdownPanel: "rgba(20,26,46,0.58)",
    countdownPanelBorder: "rgba(212,176,106,0.38)",
    gateShadow: "0 8px 24px rgba(20, 26, 46, 0.58)",
    glow: "rgba(212, 176, 106, 0.22)",
    shine: "rgba(232, 180, 184, 0.18)",
    glitter: "232, 196, 168",
    floodInner: "rgba(244, 232, 212, 0.52)",
    floodMid: "rgba(212, 176, 106, 0.22)",
    managePanel: "#1b2338",
    manageBorder: "rgba(212,176,106,0.4)",
    manageInk: "#f4e8d4",
    error: "#f0b4ae",
  },
};

export function inviteLook(theme: unknown): InviteLook {
  return THEME_LOOKS[asInviteTheme(theme)];
}
