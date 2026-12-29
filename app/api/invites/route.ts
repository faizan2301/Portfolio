import { NextResponse } from "next/server";
import { normalizeInviteInput } from "@/lib/invites/normalize";
import { inviteDataSchema } from "@/lib/invites/schema";
import { createInviteSlug, createManageToken, hashManageToken } from "@/lib/invites/tokens";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

function jsonError(message: string, status: number) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

function originFrom(request: Request) {
  const url = new URL(request.url);
  return url.origin;
}

export async function POST(request: Request) {
  try {
    const parsed = inviteDataSchema.safeParse(normalizeInviteInput(await request.json()));
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Invalid invitation", 400);
    }

    const supabase = createAdminClient();
    const manageToken = createManageToken();
    const editTokenHash = hashManageToken(manageToken);

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const slug = createInviteSlug();
      const { error } = await supabase.from("invites").insert({
        slug,
        edit_token_hash: editTokenHash,
        data: parsed.data,
      });

      if (!error) {
        const origin = originFrom(request);
        return NextResponse.json({
          ok: true,
          publicUrl: `${origin}/invite/${slug}`,
          manageUrl: `${origin}/invite/manage/${manageToken}`,
        });
      }

      if (error.code !== "23505") {
        return jsonError("Could not save the invitation", 500);
      }
    }

    return jsonError("Could not create a unique invitation link", 500);
  } catch {
    return jsonError("Could not publish the invitation", 500);
  }
}
