import { inviteDataSchema, type InviteData } from "./schema";
import { hashManageToken } from "./tokens";
import { createAdminClient } from "@/lib/supabase/admin";

export async function getInviteBySlug(slug: string): Promise<InviteData | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("invites")
    .select("data")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) return null;
  const parsed = inviteDataSchema.safeParse(data.data);
  return parsed.success ? parsed.data : null;
}

export async function getInviteByManageToken(token: string): Promise<InviteData | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("invites")
    .select("data")
    .eq("edit_token_hash", hashManageToken(token))
    .maybeSingle();

  if (error || !data) return null;
  const parsed = inviteDataSchema.safeParse(data.data);
  return parsed.success ? parsed.data : null;
}
