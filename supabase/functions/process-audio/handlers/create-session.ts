import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import type { Messages } from "../i18n.ts";
import { jsonResponse } from "../cors.ts";

interface CreateSessionParams {
  userId?: string;
  authenticatedUserId: string | null;
}

export async function handleCreateSession(
  params: CreateSessionParams,
  supabaseAdmin: SupabaseClient,
  msg: Messages
): Promise<Response> {
  const { userId, authenticatedUserId } = params;
  const userIdToUse = authenticatedUserId || userId;

  if (!userIdToUse) {
    return jsonResponse({ error: msg.userNotAuthenticated }, 401);
  }

  console.log("Creating new session for user:", userIdToUse);

  const { data: newSession, error: createError } = await supabaseAdmin
    .from("consultation_sessions")
    .insert({
      user_id: userIdToUse,
      patient_summary: "",
      session_date: new Date().toISOString(),
    })
    .select()
    .single();

  if (createError) {
    console.error("Session creation failed:", createError);
    return jsonResponse({ error: msg.sessionCreationFailed }, 500);
  }

  console.log("Session created:", newSession.id);
  return jsonResponse({ sessionId: newSession.id });
}
