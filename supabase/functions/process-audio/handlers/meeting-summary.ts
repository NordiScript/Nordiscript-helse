import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { jsonResponse } from "../cors.ts";
import type { MakeResult } from "../make-client.ts";

interface MeetingSummaryParams {
  sessionId: string;
  userId?: string;
  target_language?: string;
  persona?: string;
  authenticatedUserId: string | null;
}

export async function handleGenerateMeetingSummary(
  params: MeetingSummaryParams,
  supabaseAdmin: SupabaseClient,
  makeRequest: (payload: Record<string, unknown>, timeoutMs?: number) => Promise<MakeResult>
): Promise<Response> {
  const { sessionId, userId, target_language, persona, authenticatedUserId } = params;
  const userIdToSend = authenticatedUserId || userId;
  const languageToSend = target_language || "no";

  // Use 60 second timeout for summary generation (AI processing takes time)
  const makeRes = await makeRequest(
    {
      action: "generate-meeting-summary",
      sessionId,
      userId: userIdToSend,
      target_language: languageToSend,
      persona: persona || "business",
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

  // Make.com may return either:
  // - a plain string under `summary` / `meeting_summary`, OR
  // - a JSON object with fields like `formattedContent`, `generatedAt`, etc.
  const summaryPayload = summaryResult?.summary ?? summaryResult?.meeting_summary ?? summaryResult;

  let summaryToStore = "";
  if (typeof summaryPayload === "string") {
    summaryToStore = summaryPayload;
  } else if (summaryPayload && typeof summaryPayload === "object") {
    // Store the full JSON so the frontend can extract formattedContent.
    summaryToStore = JSON.stringify(summaryPayload);
  }

  // Store in meeting_notes table if we have data
  if (summaryToStore && sessionId) {
    const { error: updateError } = await supabaseAdmin
      .from("meeting_notes")
      .update({
        summary: summaryToStore,
        updated_at: new Date().toISOString(),
      })
      .eq("session_id", sessionId);

    if (updateError) {
      console.error("Error storing meeting summary:", updateError);
    }
  }

  return jsonResponse({ summary: summaryToStore });
}
