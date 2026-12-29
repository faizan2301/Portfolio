import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ManageInvite from "@/components/invites/manage-invite";
import { getInviteByManageToken } from "@/lib/invites/load";
import { inviteManageMetadata } from "@/lib/invites/seo";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ token: string }>;
};

export const metadata: Metadata = inviteManageMetadata();

export default async function ManageInvitePage({ params }: Props) {
  const { token } = await params;
  const invite = await getInviteByManageToken(token);
  if (!invite) notFound();

  return <ManageInvite token={token} data={invite} />;
}
