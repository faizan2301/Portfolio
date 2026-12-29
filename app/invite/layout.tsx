import type { Metadata } from "next";
import { inviteFontClassName } from "@/components/invites/invite-fonts";
import InviteRouteChrome from "@/components/invites/invite-route-chrome";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function InviteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={inviteFontClassName}>
      <InviteRouteChrome />
      {children}
    </div>
  );
}
