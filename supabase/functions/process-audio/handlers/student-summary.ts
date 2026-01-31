import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { jsonResponse } from "../cors.ts";
import type { MakeResult } from "../make-client.ts";

export type StudentAction = 
  | "generate-lecture-notes"
  | "generate-group-work"
  | "generate-study-group"
  | "generate-study-technique"
  | "generate-glossary"
  | "generate-flashcards"
  | "generate-quiz";

interface StudentSummaryParams {
  action: StudentAction;
  sessionId: string;
  userId?: string;
  target_language?: string;
  authenticatedUserId: string | null;
}

// Maps our action to the database column to update
const ACTION_TO_COLUMN: Record<StudentAction, string> = {
  "generate-lecture-notes": "lecture_notes",
  "generate-group-work": "group_work",
  "generate-study-group": "study_group",
  "generate-study-technique": "study_technique",
  "generate-glossary": "glossary",
  "generate-flashcards": "flashcards",
  "generate-quiz": "quiz",
};

export async function handleStudentSummary(
  params: StudentSummaryParams,
  supabaseAdmin: SupabaseClient,
  makeRequest: (payload: Record<string, unknown>, timeoutMs?: number) => Promise<MakeResult>
): Promise<Response> {
  const { action, sessionId, userId, target_language, authenticatedUserId } = params;
  const userIdToSend = authenticatedUserId || userId;
  const languageToSend = target_language || "no";

  // Fetch the session transcription from the database
  let transcriptionText = "";
  try {
    const { data: sessionData, error: sessionError } = await supabaseAdmin
      .from("student_sessions")
      .select("transcription, title")
      .eq("id", sessionId)
      .single();
    
    if (sessionError) {
      console.error("Error fetching session:", sessionError);
    } else if (sessionData?.transcription) {
      transcriptionText = sessionData.transcription;
    }
  } catch (sessionFetchError) {
    console.error("Could not fetch session transcription:", sessionFetchError);
  }

  // Fetch any uploaded document text for this session
  let documentText = "";
  try {
    const { data: documents, error: docFetchError } = await supabaseAdmin
      .from("student_session_documents")
      .select("id, extracted_text, file_name, extraction_status, session_id")
      .eq("session_id", sessionId)
      .eq("extraction_status", "completed")
      .not("extracted_text", "is", null);
    
    if (docFetchError) {
      console.error("Error fetching documents:", docFetchError);
    }
    
    if (documents && documents.length > 0) {
      // Combine all document texts with headers
      documentText = documents
        .map((doc: { file_name: string; extracted_text: string }) => 
          `--- Dokument: ${doc.file_name} ---\n${doc.extracted_text}`
        )
        .join("\n\n");
    }
  } catch (docError) {
    console.error("Could not fetch documents:", docError);
  }

  // Validate that we have content to generate from
  if (!transcriptionText && !documentText) {
    console.error(`No transcription or documents found for session ${sessionId} - cannot generate content`);
    return jsonResponse({ 
      error: "No transcription or documents available to generate content from",
      sessionId,
      action 
    }, 400);
  }

  // Build payload with transcription and optional document text
  const payload: Record<string, unknown> = {
    action,
    sessionId,
    userId: userIdToSend,
    target_language: languageToSend,
    persona: "student",
  };
  
  // Add transcription if available
  if (transcriptionText) {
    payload.transcription = transcriptionText;
  }
  
  // Add document text if available
  if (documentText) {
    payload.document_text = documentText;
  }

  // Use 180 second timeout for AI processing (3 minutes for long lectures)
  const makeRes = await makeRequest(payload, 180000);

  if (!makeRes.ok) {
    return jsonResponse(makeRes.body, makeRes.status);
  }

  let result = makeRes.body;

  // Check if this is a pending/async response
  if (result.pending) {
    return jsonResponse({ pending: true, action });
  }

  // Handle case where result might be a string (JSON wrapped in string)
  if (typeof result === "string") {
    try {
      result = JSON.parse(result);
    } catch {
      // Result is a plain string, not JSON
    }
  }

  // Handle case where the actual data is nested in a property
  // deno-lint-ignore no-explicit-any
  const resultAny = result as any;
  if (resultAny.data && typeof resultAny.data === "object") {
    result = resultAny.data;
  }
  if (resultAny.result && typeof resultAny.result === "object") {
    result = resultAny.result;
  }
  if (resultAny.response && typeof resultAny.response === "object") {
    result = resultAny.response;
  }
  
  // Handle case where OpenAI response is nested in choices
  if (resultAny.choices?.[0]?.message?.content) {
    try {
      const content = resultAny.choices[0].message.content;
      result = typeof content === "string" ? JSON.parse(content) : content;
    } catch {
      // Could not parse OpenAI content as JSON
    }
  }

  // Parse structured JSON response for lecture notes
  let content = "";
  
  // Type assertion for the structured response
  // deno-lint-ignore no-explicit-any
  const r = result as any;
  const lectureMetadata = r.lecture_metadata as { topic?: string; complexity?: string } | undefined;
  const studyNotesPart1 = r.study_notes_part1 as string | undefined;
  const studyNotesPart2 = r.study_notes_part2 as string | undefined;
  const studyNotesPart3 = r.study_notes_part3 as string | undefined;
  const examSection = r.exam_section as string | undefined;
  const glossary = r.glossary as string | undefined;
  
  if (action === "generate-lecture-notes" && (lectureMetadata || studyNotesPart1 || studyNotesPart2 || studyNotesPart3)) {
    // Parse the structured lecture notes JSON format
    const parts: string[] = [];
    
    // Add metadata header
    if (lectureMetadata?.topic) {
      parts.push(`## ${lectureMetadata.topic}`);
      if (lectureMetadata.complexity) {
        parts.push(`*Kompleksitet: ${lectureMetadata.complexity}*`);
      }
      parts.push("");
    }
    
    // Add study notes parts
    if (studyNotesPart1) {
      parts.push(studyNotesPart1);
    }
    if (studyNotesPart2) {
      parts.push(studyNotesPart2);
    }
    if (studyNotesPart3) {
      parts.push(studyNotesPart3);
    }
    
    // Add exam section
    if (examSection) {
      parts.push(examSection);
    }
    
    // Add glossary
    if (glossary) {
      parts.push("### Ordliste\n");
      parts.push(glossary);
    }
    
    content = parts.filter(Boolean).join("\n\n");
  } else if (action === "generate-glossary") {
    // Handle glossary action - combine executive_summary and glossary
    const parts: string[] = [];
    
    // Add executive summary if present
    const executiveSummary = (r.executive_summary as string) || (r.executiveSummary as string);
    if (executiveSummary) {
      parts.push("## Oppsummering\n");
      parts.push(executiveSummary);
    }
    
    // Add glossary if present
    const glossaryContent = (r.glossary as string) || (r.begrepsliste as string);
    if (glossaryContent) {
      parts.push("## Begrepsliste\n");
      parts.push(glossaryContent);
    }
    
    // If structured parts exist, use them
    if (parts.length > 0) {
      content = parts.filter(Boolean).join("\n\n");
    } else {
      // Fallback to raw content
      content = (r.content as string) || (r.text as string) || "";
    }
  } else if (action === "generate-quiz") {
    // Handle quiz action - expects JSON array of questions
    let quizData = r.quiz || r.questions || r.data || [];
    
    // If it's a string, try to parse it
    if (typeof quizData === "string") {
      try {
        quizData = JSON.parse(quizData);
      } catch (e) {
        // Try to extract JSON from markdown code block
        const jsonMatch = quizData.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (jsonMatch) {
          try {
            quizData = JSON.parse(jsonMatch[1].trim());
          } catch {
            console.error("Failed to parse quiz JSON from code block:", e);
            quizData = [];
          }
        } else {
          console.error("Failed to parse quiz JSON:", e);
          quizData = [];
        }
      }
    }
    
    // Handle nested structure
    if (quizData && typeof quizData === "object" && !Array.isArray(quizData)) {
      const nested = quizData.questions || quizData.quiz || quizData.data;
      if (Array.isArray(nested)) {
        quizData = nested;
      }
    }
    
    // Validate and normalize quiz format
    if (Array.isArray(quizData)) {
      quizData = quizData.map((q: { 
        id?: string; 
        question?: string; 
        text?: string;
        prompt?: string;
        options?: string[]; 
        choices?: string[];
        alternatives?: string[];
        correctIndex?: number;
        correct?: number;
        answer?: number;
      }, index: number) => ({
        id: q.id || String(index + 1),
        question: q.question || q.text || q.prompt || "",
        options: q.options || q.choices || q.alternatives || [],
        correctIndex: typeof q.correctIndex === "number" 
          ? q.correctIndex 
          : typeof q.correct === "number"
            ? q.correct
            : typeof q.answer === "number"
              ? q.answer
              : 0,
      })).filter((q: { question: string; options: string[] }) => q.question && q.options.length >= 2);
    }
    
    // Store quiz as JSON string
    const quizJson = JSON.stringify(quizData);
    const { error: updateError } = await supabaseAdmin
      .from("student_sessions")
      .update({
        quiz: quizJson,
        updated_at: new Date().toISOString(),
      })
      .eq("id", sessionId);

    if (updateError) {
      console.error("Error storing quiz:", updateError);
    }

    return jsonResponse({
      action,
      success: true,
      quiz: quizJson,
    });
  } else {
    // Fallback for other actions or simple content
    content = (r.content as string) || 
              (r.lecture_notes as string) || 
              (r.group_work as string) || 
              (r.study_group as string) ||
              (r.study_technique as string) || 
              (r.text as string) ||
              "";
  }

  const columnToUpdate = ACTION_TO_COLUMN[action];

  // Store in student_sessions table
  if (content) {
    const updateData: Record<string, unknown> = {
      [columnToUpdate]: content,
      updated_at: new Date().toISOString(),
    };

    const { error: updateError } = await supabaseAdmin
      .from("student_sessions")
      .update(updateData)
      .eq("id", sessionId);

    if (updateError) {
      console.error(`Error storing ${action} result:`, updateError);
    }
  } else {
    console.warn(`No content extracted for ${action} - nothing to save`);
  }

  return jsonResponse({
    action,
    success: true,
    [columnToUpdate]: content,
  });
}
