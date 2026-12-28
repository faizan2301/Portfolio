import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InvitationCard from "@/components/invites/invitation-card";
import { getInviteBySlug } from "@/lib/invites/load";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const invite = await getInviteBySlug(slug);
  if (!invite) {
    return { title: "Invitation not found", robots: { index: false, follow: false } };
  }

  return {
    title: `${invite.groomName} & ${invite.brideName} | Wedding Invitation`,
    robots: { index: false, follow: false },
  };
}

export default async function PublicInvitePage({ params }: Props) {
  const { slug } = await params;
  const invite = await getInviteBySlug(slug);
  if (!invite) notFound();

  return (
    <main className="min-h-screen bg-[#f3e6da] px-3 py-8 sm:px-4 sm:py-10">
      <InvitationCard data={invite} />
    </main>
  );
}
