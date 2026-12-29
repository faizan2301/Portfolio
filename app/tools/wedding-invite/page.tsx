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
import JsonLd from "@/components/seo/json-ld";
import { inviteFontClassName } from "@/components/invites/invite-fonts";
import {
  WEDDING_INVITE_FAQS,
  WEDDING_INVITE_MAKER_DESCRIPTION,
  inviteMakerJsonLd,
  inviteMakerMetadata,
} from "@/lib/invites/seo";

export const metadata: Metadata = inviteMakerMetadata();

export default function WeddingInvitePage() {
  return (
    <div className={inviteFontClassName}>
      <JsonLd data={inviteMakerJsonLd()} />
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
        <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6" aria-labelledby="wedding-invite-faq">
          <h2
            id="wedding-invite-faq"
            className="font-heading text-xl uppercase tracking-widest text-foreground sm:text-2xl"
          >
            Wedding invitation maker FAQ
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {WEDDING_INVITE_MAKER_DESCRIPTION}
          </p>
          <dl className="mt-6 space-y-5">
            {WEDDING_INVITE_FAQS.map((item) => (
              <div key={item.question}>
                <dt className="font-label text-xs uppercase tracking-widest text-primary">
                  {item.question}
                </dt>
                <dd className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <AdContainer placement="toolDetail" className="pb-12 sm:pb-16" />
      </main>
      <Footer />
    </div>
  );
}
