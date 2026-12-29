import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InvitationExperience from "@/components/invites/invitation-experience";
import { parseGuestParams } from "@/lib/invites/guest";
import { getInviteBySlug } from "@/lib/invites/load";
import { THEME_PAGE_BG } from "@/lib/invites/theme-assets";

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
    <main className="min-h-screen" style={{ background: THEME_PAGE_BG[invite.theme] }} data-invite-theme={invite.theme}>
      <InvitationExperience data={invite} guest={guest} />
    </main>
  );
}
