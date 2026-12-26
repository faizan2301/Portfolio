import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Flag, Grid3x3 } from "lucide-react";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import ScrollProgress from "@/components/ui/scroll-progress";
import CustomCursor from "@/components/ui/custom-cursor";
import MeshBackground from "@/components/ui/mesh-background";
import SectionHeading from "@/components/ui/section-heading";
import CyberCard from "@/components/ui/cyber-card";
import AdContainer from "@/components/ads/AdContainer";

const pageUrl = "https://www.faizanshaikh.dev/games";

export const metadata: Metadata = {
  title: { absolute: "Games | Faizan Shaikh" },
  description: "Play browser games built by Faizan Shaikh, including Flag Challenge and unlimited Wordle.",
  alternates: { canonical: pageUrl },
};

const games = [
  {
    name: "Unlimited Wordle",
    description: "Guess the hidden 5-letter word in six tries. New puzzle every round, no daily limit.",
    href: "/games/wordle",
    icon: Grid3x3,
  },
  {
    name: "Flag Challenge",
    description: "A new country every round. Name the flag before six attempts run out.",
    href: "/games/flag",
    icon: Flag,
  },
];

export default function GamesPage() {
  return (
    <>
      <MeshBackground />
      <ScrollProgress />
      <CustomCursor />
      <Navbar />
      <main className="min-h-screen">
        <section className="relative overflow-hidden py-24 sm:py-28 md:py-32">
          <div
            className="pointer-events-none absolute top-20 right-1/4 h-96 w-96 opacity-10 blur-3xl"
            style={{ background: "radial-gradient(circle, #00ff88, transparent)" }}
          />
          <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading
              badge="// Playground"
              title={
                <>
                  Mini <span className="neon-text">Games</span>
                </>
              }
              subtitle="Short browser games built into the portfolio."
            />

            <AdContainer placement="gamesList" className="mb-10 px-0 sm:mb-12 sm:px-0" />

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
              {games.map((game) => (
                <Link key={game.href} href={game.href} className="group block">
                  <CyberCard hoverEffect className="h-full">
                    <div className="flex items-start gap-4">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center border border-primary/40 cyber-chamfer-sm"
                        style={{ boxShadow: "var(--box-shadow-neon-sm)" }}
                      >
                        <game.icon className="h-4 w-4 text-primary" strokeWidth={1.5} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h2 className="mb-1 font-heading text-sm font-bold uppercase tracking-wider transition-all group-hover:neon-text sm:text-base">
                          {game.name}
                        </h2>
                        <p className="mb-3 font-mono text-xs leading-relaxed text-muted-foreground sm:text-sm">
                          {game.description}
                        </p>
                        <span className="inline-flex items-center gap-1.5 font-label text-[10px] uppercase tracking-widest text-primary">
                          Play{" "}
                          <ArrowRight
                            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                            strokeWidth={1.5}
                          />
                        </span>
                      </div>
                    </div>
                  </CyberCard>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
