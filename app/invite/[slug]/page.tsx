import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InvitationExperience from "@/components/invites/invitation-experience";
import { parseGuestParams } from "@/lib/invites/guest";
import { getInviteBySlug } from "@/lib/invites/load";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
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

export default async function PublicInvitePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const invite = await getInviteBySlug(slug);
  if (!invite) notFound();
  const guest = parseGuestParams(await searchParams);

  return (
    <main className="min-h-screen bg-[#3a221c] px-3 py-6 sm:px-4 sm:py-10">
      <InvitationExperience data={invite} guest={guest} />
    </main>
  );
}
