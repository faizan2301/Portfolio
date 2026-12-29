import { Amiri, Cormorant_Garamond, Great_Vibes } from "next/font/google";

export const inviteSerif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-invite-serif",
  display: "swap",
});

export const inviteScript = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-invite-script",
  display: "swap",
});

export const inviteArabic = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-invite-arabic",
  display: "swap",
});

export const inviteFontClassName = `${inviteSerif.variable} ${inviteScript.variable} ${inviteArabic.variable}`;
