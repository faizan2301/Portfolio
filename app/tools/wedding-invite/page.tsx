import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import ScrollProgress from "@/components/ui/scroll-progress";
import CustomCursor from "@/components/ui/custom-cursor";
import MeshBackground from "@/components/ui/mesh-background";
import WeddingInviteTool from "@/components/tools/wedding-invite";
import AdContainer from "@/components/ads/AdContainer";
import { inviteFontClassName } from "@/components/invites/invite-fonts";

export const metadata: Metadata = {
  title: "Wedding Invitation Maker | Dev Tools",
  description:
    "Create a floral wedding invitation, preview it live, and publish a shareable link.",
};

export default function WeddingInvitePage() {
  return (
    <div className={inviteFontClassName}>
      <MeshBackground />
      <ScrollProgress />
      <CustomCursor />
      <Navbar />
      <main className="min-h-screen">
        <div className="mx-auto max-w-6xl px-4 pt-20 sm:px-6 sm:pt-24">
          <Link
            href="/tools"
            className="inline-flex items-center gap-2 font-label text-[10px] uppercase tracking-widest text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            All tools
          </Link>
        </div>
        <WeddingInviteTool />
        <AdContainer placement="toolDetail" className="pb-12 sm:pb-16" />
      </main>
      <Footer />
    </div>
  );
}
