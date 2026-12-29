"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import InvitationExperience from "@/components/invites/invitation-experience";
import type { InviteData } from "@/lib/invites/schema";

export default function ManageInvite({
  token,
  data,
}: {
  token: string;
  data: InviteData;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function remove() {
    setDeleting(true);
    setError("");
    try {
      const response = await fetch("/api/invites/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, confirm: true }),
      });
      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Could not delete the invitation");
      }
      router.push("/tools/wedding-invite");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the invitation");
      setDeleting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#071221] px-3 py-8 sm:px-4 sm:py-10">
      <div className="mx-auto flex max-w-[480px] flex-col gap-6">
        <InvitationExperience data={data} preview />
        <div className="rounded-2xl border border-[#d4b483]/40 bg-[#0d1b33] p-4 text-center text-[#f6edd9]">
          <p className="text-sm">This private page can delete the invitation.</p>
          {confirming ? (
            <div className="mt-4 space-y-3">
              <p className="text-sm">Delete this invitation permanently?</p>
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  className="rounded-full border border-[#d4b483] px-4 py-2 text-xs uppercase tracking-[0.16em]"
                  onClick={() => setConfirming(false)}
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="rounded-full bg-[#8a3b32] px-4 py-2 text-xs uppercase tracking-[0.16em] text-white"
                  onClick={remove}
                  disabled={deleting}
                >
                  {deleting ? "Deleting…" : "Delete"}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="mt-4 rounded-full border border-[#d4b483] px-4 py-2 text-xs uppercase tracking-[0.16em] text-[#d4b483]"
              onClick={() => setConfirming(true)}
            >
              Delete invitation
            </button>
          )}
          {error ? <p className="mt-3 text-sm text-[#f0b4ae]">{error}</p> : null}
        </div>
      </div>
    </main>
  );
}
