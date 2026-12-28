import { NextResponse } from "next/server";
import { z } from "zod";
import { hashManageToken } from "@/lib/invites/tokens";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const deleteSchema = z.object({
  token: z.string().trim().min(16).max(64),
  confirm: z.literal(true),
});

function jsonError(message: string, status: number) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export async function POST(request: Request) {
  try {
    const parsed = deleteSchema.safeParse(await request.json());
    if (!parsed.success) {
      return jsonError("Confirm deletion to continue", 400);
    }

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("invites")
      .delete()
      .eq("edit_token_hash", hashManageToken(parsed.data.token))
      .select("id");

    if (error) {
      return jsonError("Could not delete the invitation", 500);
    }

    if (!data?.length) {
      return jsonError("Invitation not found", 404);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return jsonError("Could not delete the invitation", 500);
  }
}
