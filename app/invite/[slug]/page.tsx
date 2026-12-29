import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InvitationExperience from "@/components/invites/invitation-experience";
import InviteAgentSummary from "@/components/invites/invite-agent-summary";
import JsonLd from "@/components/seo/json-ld";
import { parseGuestParams } from "@/lib/invites/guest";
import { getInviteBySlug } from "@/lib/invites/load";
import {
  inviteMissingMetadata,
  inviteShareJsonLd,
  inviteShareMetadata,
} from "@/lib/invites/seo";
import { THEME_PAGE_BG } from "@/lib/invites/theme-assets";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const invite = await getInviteBySlug(slug);
  if (!invite) return inviteMissingMetadata();
  return inviteShareMetadata(invite, slug);
}

export default async function PublicInvitePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const invite = await getInviteBySlug(slug);
  if (!invite) notFound();
  const guest = parseGuestParams(await searchParams);

  return (
    <>
      <JsonLd data={inviteShareJsonLd(invite, slug)} />
      <InviteAgentSummary invite={invite} guest={guest} />
      <main className="min-h-screen" style={{ background: THEME_PAGE_BG[invite.theme] }} data-invite-theme={invite.theme}>
        <InvitationExperience data={invite} guest={guest} />
      </main>
    </>
  );
}
