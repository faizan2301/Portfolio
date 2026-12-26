import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import ScrollProgress from "@/components/ui/scroll-progress";
import CustomCursor from "@/components/ui/custom-cursor";
import MeshBackground from "@/components/ui/mesh-background";
import WordleGame from "@/components/games/wordle/wordle-game";
import AdContainer from "@/components/ads/AdContainer";

const pageUrl = "https://www.faizanshaikh.dev/games/wordle";
const title = "Unlimited Wordle | Faizan Shaikh";
const description =
  "Play unlimited Wordle in the browser — guess the hidden 5-letter word in six tries, with no daily limit.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    siteName: "Faizan Shaikh Portfolio",
    title,
    description,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Faizan Shaikh — React Native & Flutter Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-image.png"],
  },
};

export default function WordlePage() {
  return (
    <>
      <MeshBackground />
      <ScrollProgress />
      <CustomCursor />
      <Navbar />
      <main className="min-h-screen overflow-x-hidden">
        <section className="relative py-24 sm:py-28">
          <div
            className="pointer-events-none absolute top-20 right-1/4 h-96 w-96 opacity-10 blur-3xl"
            style={{ background: "radial-gradient(circle, #00ff88, transparent)" }}
          />
          <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6">
            <Link
              href="/games"
              className="mb-8 inline-flex items-center gap-2 font-label text-[10px] uppercase tracking-widest text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              Games
            </Link>

            <div className="mb-8 text-center sm:mb-10">
              <span className="section-badge mb-4 inline-block sm:mb-5">{"// Wordle.sys"}</span>
              <h1 className="section-heading mb-3 pb-3 font-heading text-2xl font-black uppercase tracking-widest sm:mb-4 sm:text-4xl md:text-5xl">
                Unlimited <span className="neon-text">Wordle</span>
              </h1>
              <p className="mx-auto mt-5 max-w-2xl px-2 font-mono text-sm leading-relaxed tracking-wide text-muted-foreground sm:px-0 sm:text-base">
                {"> "}Guess the hidden 5-letter word in six tries. New puzzle whenever you want.
              </p>
            </div>

            <WordleGame />

            <AdContainer
              placement="gameDetail"
              width="narrow"
              className="mt-12 px-0 sm:mt-16 sm:px-0"
            />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
