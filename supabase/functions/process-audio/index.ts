import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

import { getMessages, getSpeakerLabels } from "./i18n.ts";
import { handleCors, jsonResponse } from "./cors.ts";
import { createMakeClient } from "./make-client.ts";
import { handleTranscribe } from "./handlers/transcribe.ts";
import { handleGenerateSummary } from "./handlers/summary.ts";
import { handleGenerateReferral } from "./handlers/referral.ts";
import { handleGenerateMeetingSummary } from "./handlers/meeting-summary.ts";
import { handleCreateSession } from "./handlers/create-session.ts";
import { handleStudentSummary, type StudentAction } from "./handlers/student-summary.ts";

// Helper to resolve webhook URL based on persona
async function resolveWebhookUrl(
  // deno-lint-ignore no-explicit-any
  supabaseAdmin: any,
  persona: string | undefined,
  fallbackUrl: string | undefined
): Promise<string | null> {
  // Normalize persona value - default to helse if not provided
  const normalizedPersona = persona || "helse";

  // Try to fetch from database
  const { data, error } = await supabaseAdmin
    .from("persona_webhooks")
    .select("webhook_url")
    .eq("persona", normalizedPersona)
    .single();

  const webhookData = data as { webhook_url: string | null } | null;

  if (!error && webhookData?.webhook_url) {
    return webhookData.webhook_url;
  }

  // Fall back to env variable if no database entry
  return fallbackUrl || null;
}

serve(async (req) => {
  // Handle CORS preflight requests
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  const msg = getMessages(req);

  try {
    // Initialize Supabase clients
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const fallbackWebhookUrl = Deno.env.get("MAKE_WEBHOOK_URL");

    // Service role client for database operations
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // Get user from auth header (when provided)
    const authHeader = req.headers.get("Authorization");
    let authenticatedUserId: string | null = null;

    if (authHeader) {
      const userClient = createClient(supabaseUrl, supabaseAnonKey, {
        global: { headers: { Authorization: authHeader } },
      });

      const {
        data: { user },
        error: userError,
      } = await userClient.auth.getUser();

      if (!userError && user) {
        authenticatedUserId = user.id;
      }
    }

    const body = await req.json();
    const { action, sessionId, meetingNoteId, userId, audio, audioFormat, mimeType, target_language, meetingMode, persona } = body;

    // Resolve webhook URL based on persona
    const primaryWebhookUrl = await resolveWebhookUrl(supabaseAdmin, persona, fallbackWebhookUrl);
    if (!primaryWebhookUrl) {
      console.error("No webhook URL configured for persona:", persona);
      return jsonResponse({ error: msg.serviceNotConfigured }, 500);
    }

    // Optional fallback: if persona-specific webhook is misconfigured, we can still try the default
    // MAKE_WEBHOOK_URL as a backup (this is what meetings/consultations typically use).
    const secondaryWebhookUrl =
      fallbackWebhookUrl && fallbackWebhookUrl !== primaryWebhookUrl ? fallbackWebhookUrl : null;

    const makeRequestPrimary = createMakeClient(primaryWebhookUrl, msg);
    const makeRequestSecondary = secondaryWebhookUrl
      ? createMakeClient(secondaryWebhookUrl, msg)
      : null;

    // Wrapper that retries via secondary webhook when the primary returns a pending/empty payload.
    const makeRequest = async (
      payload: Record<string, unknown>,
      timeoutMs?: number
    ): Promise<import("./make-client.ts").MakeResult> => {
      const res1 = await makeRequestPrimary(payload, timeoutMs);

      const body1 = (res1.ok ? res1.body : {}) as Record<string, unknown>;
      const text1 = (body1.text || body1.transcript || body1.transcription) as string | undefined;
      const pending1 = Boolean(body1.pending);

      if (makeRequestSecondary && (pending1 || !text1)) {
        const res2 = await makeRequestSecondary(payload, timeoutMs);
        const body2 = (res2.ok ? res2.body : {}) as Record<string, unknown>;
        const text2 = (body2.text || body2.transcript || body2.transcription) as string | undefined;
        const pending2 = Boolean(body2.pending);

        // Prefer secondary if it yielded text or a non-pending response.
        if (text2 || !pending2) return res2;
      }

      return res1;
    };

    // Student-specific generation actions
    const studentActions: StudentAction[] = [
      "generate-lecture-notes",
      "generate-group-work",
      "generate-study-group",
      "generate-study-technique",
      "generate-glossary",
      "generate-flashcards",
      "generate-quiz",
    ];

    // Route to appropriate handler based on action
    switch (action) {
      case "transcribe":
        return handleTranscribe(
          { audio, sessionId, meetingNoteId, userId, audioFormat, mimeType, meetingMode, persona, authenticatedUserId },
          supabaseAdmin,
          makeRequest,
          msg,
          getSpeakerLabels(req)
        );

      case "generate-summary":
        return handleGenerateSummary(
          { sessionId, userId, target_language, persona, authenticatedUserId },
          supabaseAdmin,
          makeRequest
        );

      case "generate-referral":
        return handleGenerateReferral(
          { sessionId, userId, persona, authenticatedUserId },
          supabaseAdmin,
          makeRequest
        );

      case "generate-meeting-summary":
        return handleGenerateMeetingSummary(
          { sessionId, userId, target_language, persona, authenticatedUserId },
          supabaseAdmin,
          makeRequest
        );

      case "create-session":
        return handleCreateSession(
          { userId, authenticatedUserId },
          supabaseAdmin,
          msg
        );

      // Student-specific actions
      case "generate-lecture-notes":
      case "generate-group-work":
      case "generate-study-group":
      case "generate-study-technique":
      case "generate-glossary":
      case "generate-flashcards":
      case "generate-quiz":
        return handleStudentSummary(
          { action: action as StudentAction, sessionId, userId, target_language, authenticatedUserId },
          supabaseAdmin,
          makeRequest
        );

      default:
        return jsonResponse({ error: msg.invalidAction }, 400);
    }
  } catch (error: unknown) {
    console.error("Error in process-audio function:", error);
    return jsonResponse({ error: msg.unexpectedError }, 500);
  }
});
