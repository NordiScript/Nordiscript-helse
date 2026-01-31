import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { jsonResponse } from "../cors.ts";
import type { MakeResult } from "../make-client.ts";

interface ReferralParams {
  sessionId: string;
  userId?: string;
  persona?: string;
  authenticatedUserId: string | null;
}

export async function handleGenerateReferral(
  params: ReferralParams,
  supabaseAdmin: SupabaseClient,
  makeRequest: (payload: Record<string, unknown>, timeoutMs?: number) => Promise<MakeResult>
): Promise<Response> {
  const { sessionId, userId, persona, authenticatedUserId } = params;
  const userIdToSend = authenticatedUserId || userId;

  // Use 60 second timeout for referral generation (AI processing takes time)
  const makeRes = await makeRequest(
    {
      action: "generate_referral",
      sessionId,
      userId: userIdToSend,
      persona: persona || "helse",
    },
    60000
  );

  if (!makeRes.ok) {
    return jsonResponse(makeRes.body, makeRes.status);
  }

  const referralResult = makeRes.body;

  // Check if this is a pending/async response
  if (referralResult.pending) {
    return jsonResponse({ pending: true });
  }

  const referralNote = (referralResult.referral as string) || (referralResult.referral_note as string) || "";

  // Store in database if we have data
  if (referralNote && sessionId) {
    const { error: updateError } = await supabaseAdmin
      .from("consultation_sessions")
      .update({
        referral_note: referralNote,
        updated_at: new Date().toISOString(),
      })
      .eq("id", sessionId);

    if (updateError) {
      console.error("Error storing referral:", updateError);
    }
  }

  return jsonResponse({ referralNote });
}
