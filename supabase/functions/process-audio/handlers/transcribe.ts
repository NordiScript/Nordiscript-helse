import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import type { Messages, SpeakerLabels } from "../i18n.ts";
import { jsonResponse } from "../cors.ts";
import type { MakeResult } from "../make-client.ts";

interface TranscribeParams {
  audio: string;
  sessionId: string;
  meetingNoteId?: string;
  userId?: string;
  audioFormat?: string;
  mimeType?: string;
  meetingMode?: boolean;
  persona?: string;
  authenticatedUserId: string | null;
}

function getExtFromMime(mt: string): string {
  if (mt.includes("wav")) return "wav";
  if (mt.includes("mpeg") || mt.includes("mp3")) return "mp3";
  if (mt.includes("webm")) return "webm";
  if (mt.includes("ogg")) return "ogg";
  return "bin";
}

export async function handleTranscribe(
  params: TranscribeParams,
  supabaseAdmin: SupabaseClient,
  makeRequest: (payload: Record<string, unknown>, timeoutMs?: number) => Promise<MakeResult>,
  msg: Messages,
  speakerLabels: SpeakerLabels
): Promise<Response> {
  const { audio, sessionId, meetingNoteId, userId, audioFormat, mimeType, meetingMode, persona, authenticatedUserId } = params;

  // Decode base64 audio to binary
  const binaryString = atob(audio);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  const resolvedMimeType = typeof mimeType === "string" && mimeType.trim() ? mimeType.trim() : "audio/wav";
  const resolvedExt = typeof audioFormat === "string" && audioFormat.trim()
    ? audioFormat.trim().toLowerCase()
    : getExtFromMime(resolvedMimeType);

  // Generate unique filename
  const timestamp = Date.now();
  const filename = `${authenticatedUserId || "anonymous"}/${sessionId}/${timestamp}.${resolvedExt}`;

  // Upload to Supabase Storage
  const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
    .from("audio-recordings")
    .upload(filename, bytes, {
      contentType: resolvedMimeType,
      upsert: false,
    });

  if (uploadError) {
    console.error("Storage upload error:", uploadError);
    return jsonResponse({ error: msg.audioUploadFailed }, 500);
  }

  // Get public URL for the uploaded file
  const { data: urlData } = supabaseAdmin.storage
    .from("audio-recordings")
    .getPublicUrl(uploadData.path);

  const audioUrl = urlData.publicUrl;

  // Send URL to Make.com with format + mimeType so Deepgram can fetch reliably
  // NOTE: Transcription can take longer than other actions, so we use a longer timeout.
  const userIdToSend = authenticatedUserId || userId;
  const makeRes = await makeRequest(
    {
      action: "transcribe",
      audio: audioUrl,
      audioFormat: resolvedExt,
      mimeType: resolvedMimeType,
      sessionId,
      userId: userIdToSend,
      meetingMode: meetingMode || false,
      persona: persona || (meetingMode ? "business" : "helse"),
    },
    60000
  );

  if (!makeRes.ok) {
    return jsonResponse(makeRes.body, makeRes.status);
  }

  const transcriptionResult = makeRes.body;

  // Store transcription chunk in Supabase
  if (transcriptionResult?.text && sessionId) {
    const speaker = (transcriptionResult.speaker as string) || (meetingMode ? speakerLabels.meeting : speakerLabels.consultation);

    if (persona === "student") {
      await storeStudentTranscription(supabaseAdmin, sessionId, speaker, transcriptionResult.text as string);
    } else if (meetingMode) {
      await storeMeetingTranscription(supabaseAdmin, sessionId, meetingNoteId, speaker, transcriptionResult.text as string);
    } else {
      await storeConsultationTranscription(supabaseAdmin, sessionId, speaker, transcriptionResult.text as string);
    }
  }

  return jsonResponse(transcriptionResult);
}

async function storeMeetingTranscription(
  supabaseAdmin: SupabaseClient,
  sessionId: string,
  meetingNoteId: string | undefined,
  speaker: string,
  text: string
): Promise<void> {
  // Resolve the target row ID
  let targetRowId: string | null = typeof meetingNoteId === "string" && meetingNoteId ? meetingNoteId : null;

  if (!targetRowId) {
    const { data: firstRow, error: firstRowError } = await supabaseAdmin
      .from("meeting_notes")
      .select("id, transcription")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (firstRowError) {
      console.error("Error fetching canonical meeting row:", firstRowError);
    }
    targetRowId = firstRow?.id ?? null;
  }

  if (!targetRowId) {
    console.error("Could not resolve meeting_notes row to update for session:", sessionId);
    return;
  }

  const { data: meeting, error: fetchError } = await supabaseAdmin
    .from("meeting_notes")
    .select("transcription")
    .eq("id", targetRowId)
    .maybeSingle();

  if (fetchError) {
    console.error("Error fetching meeting:", fetchError);
    return;
  }

  const existingTranscription = meeting?.transcription || "";
  const newLine = `${speaker}: ${text}`;

  // Prevent accidental double-append if the same line is retried
  const existingLines = existingTranscription
    .split("\n")
    .map((l: string) => l.trim())
    .filter(Boolean);
  const normalizedNew = newLine.trim().toLowerCase();
  const alreadyExists = existingLines.some(
    (l: string) => l.trim().toLowerCase() === normalizedNew
  );
  const newTranscription = alreadyExists
    ? existingTranscription
    : existingTranscription
      ? `${existingTranscription}\n${newLine}`
      : newLine;

  const { error: updateError } = await supabaseAdmin
    .from("meeting_notes")
    .update({
      transcription: newTranscription,
      updated_at: new Date().toISOString(),
    })
    .eq("id", targetRowId);

  if (updateError) {
    console.error("Error updating meeting transcription:", updateError);
  }
}

async function storeConsultationTranscription(
  supabaseAdmin: SupabaseClient,
  sessionId: string,
  speaker: string,
  text: string
): Promise<void> {
  const { data: session, error: fetchError } = await supabaseAdmin
    .from("consultation_sessions")
    .select("transcription")
    .eq("id", sessionId)
    .maybeSingle();

  if (fetchError) {
    console.error("Error fetching session:", fetchError);
    return;
  }

  const existingTranscription = session?.transcription || "";
  const newTranscription = existingTranscription
    ? `${existingTranscription}\n${speaker}: ${text}`
    : `${speaker}: ${text}`;

  const { error: updateError } = await supabaseAdmin
    .from("consultation_sessions")
    .update({
      transcription: newTranscription,
      updated_at: new Date().toISOString(),
    })
    .eq("id", sessionId);

  if (updateError) {
    console.error("Error updating session:", updateError);
  }
}

async function storeStudentTranscription(
  supabaseAdmin: SupabaseClient,
  sessionId: string,
  speaker: string,
  text: string
): Promise<void> {
  const { data: session, error: fetchError } = await supabaseAdmin
    .from("student_sessions")
    .select("transcription")
    .eq("id", sessionId)
    .maybeSingle();

  if (fetchError) {
    console.error("Error fetching student session:", fetchError);
    return;
  }

  const existingTranscription = session?.transcription || "";
  const newLine = `${speaker}: ${text}`;

  // Prevent accidental double-append if the same line is retried
  const existingLines = existingTranscription
    .split("\n")
    .map((l: string) => l.trim())
    .filter(Boolean);
  const normalizedNew = newLine.trim().toLowerCase();
  const alreadyExists = existingLines.some(
    (l: string) => l.trim().toLowerCase() === normalizedNew
  );
  const newTranscription = alreadyExists
    ? existingTranscription
    : existingTranscription
      ? `${existingTranscription}\n${newLine}`
      : newLine;

  const { error: updateError } = await supabaseAdmin
    .from("student_sessions")
    .update({
      transcription: newTranscription,
      updated_at: new Date().toISOString(),
    })
    .eq("id", sessionId);

  if (updateError) {
    console.error("Error updating student session:", updateError);
  }
}
