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
  letterPaper: string;
  sceneInk: string;
  sceneMuted: string;
  sceneScrim: string;
  sceneShadow: string;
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
    letterAccent: "#6a4a22",
    letterSoft: "#5c4524",
    letterPaper: "#efe6d4",
    sceneInk: "#f8f1e2",
    sceneMuted: "#f6edd9",
    sceneScrim: "rgba(7, 18, 33, 0.62)",
    sceneShadow: "0 1px 12px rgba(7, 18, 33, 0.7)",
    heroOverlay: "linear-gradient(to bottom, rgba(7,18,33,0.28), rgba(7,18,33,0.78))",
    familyOverlay: "linear-gradient(rgba(7,18,33,0.42), rgba(7,18,33,0.58))",
    closingOverlay: "linear-gradient(to bottom, rgba(7,18,33,0.38), rgba(7,18,33,0.72))",
    countdownOverlay: "linear-gradient(rgba(7,18,33,0.48), rgba(7,18,33,0.68))",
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
    accent: "#5c3e1c",
    muted: "#4a3728",
    letterInk: "#3a2c1c",
    letterAccent: "#6a4a22",
    letterSoft: "#5c4524",
    letterPaper: "#f4eee2",
    sceneInk: "#2f2418",
    sceneMuted: "#4a3828",
    sceneScrim: "rgba(255, 250, 241, 0.78)",
    sceneShadow: "0 1px 0 rgba(255, 250, 241, 0.85)",
    heroOverlay: "linear-gradient(to bottom, rgba(246,239,226,0.06), rgba(246,239,226,0.22) 52%, rgba(246,239,226,0.48))",
    familyOverlay: "linear-gradient(rgba(246,239,226,0.22), rgba(246,239,226,0.4))",
    closingOverlay: "linear-gradient(to bottom, rgba(246,239,226,0.22), rgba(246,239,226,0.5))",
    countdownOverlay: "linear-gradient(rgba(246,239,226,0.28), rgba(246,239,226,0.46))",
    countdownPanel: "rgba(255,250,241,0.72)",
    countdownPanelBorder: "rgba(154,115,64,0.4)",
    gateShadow: "0 1px 0 rgba(255, 250, 241, 0.95), 0 1px 8px rgba(58, 44, 28, 0.28)",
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
    letterAccent: "#6a4a22",
    letterSoft: "#5c4524",
    letterPaper: "#f3ebdd",
    sceneInk: "#f8f0e2",
    sceneMuted: "#f4e8d4",
    sceneScrim: "rgba(20, 26, 46, 0.64)",
    sceneShadow: "0 1px 12px rgba(20, 26, 46, 0.72)",
    heroOverlay: "linear-gradient(to bottom, rgba(20,26,46,0.32), rgba(20,26,46,0.8))",
    familyOverlay: "linear-gradient(rgba(20,26,46,0.46), rgba(20,26,46,0.62))",
    closingOverlay: "linear-gradient(to bottom, rgba(20,26,46,0.4), rgba(20,26,46,0.74))",
    countdownOverlay: "linear-gradient(rgba(20,26,46,0.5), rgba(20,26,46,0.7))",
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
