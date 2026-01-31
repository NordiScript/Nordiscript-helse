import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { jsonResponse } from "../cors.ts";
import type { MakeResult } from "../make-client.ts";

interface SummaryParams {
  sessionId: string;
  userId?: string;
  target_language?: string;
  persona?: string;
  authenticatedUserId: string | null;
}

export async function handleGenerateSummary(
  params: SummaryParams,
  supabaseAdmin: SupabaseClient,
  makeRequest: (payload: Record<string, unknown>, timeoutMs?: number) => Promise<MakeResult>
): Promise<Response> {
  const { sessionId, userId, target_language, persona, authenticatedUserId } = params;
  const userIdToSend = authenticatedUserId || userId;
  const languageToSend = target_language || "no";

  // Use 60 second timeout for summary generation (AI processing takes time)
  const makeRes = await makeRequest(
    {
      action: "generate-summary",
      sessionId,
      userId: userIdToSend,
      target_language: languageToSend,
      persona: persona || "helse",
    },
    60000
  );

  if (!makeRes.ok) {
    return jsonResponse(makeRes.body, makeRes.status);
  }

  const summaryResult = makeRes.body;

  // Check if this is a pending/async response
  if (summaryResult.pending) {
    return jsonResponse({ pending: true });
  }

  // Make.com returns: dialog, journal, pasient_info (with underscore)
  const dialog = (summaryResult.dialog as string) || "";
  const journal = (summaryResult.journal as string) || "";
  const pasientInfo = (summaryResult.pasient_info as string) || (summaryResult.pasientInfo as string) || "";

  // Store in database if we have data (using correct column names)
  if (dialog || journal || pasientInfo) {
    const { error: updateError } = await supabaseAdmin
      .from("consultation_sessions")
      .update({
        corrected_dialog: dialog,
        journal_note: journal,
        patient_summary: pasientInfo,
        updated_at: new Date().toISOString(),
      })
      .eq("id", sessionId);

    if (updateError) {
      console.error("Error storing summary:", updateError);
    }
  }

  // Return all three fields for frontend (using camelCase)
  return jsonResponse({
    dialog,
    journal,
    pasientInfo,
  });
}
