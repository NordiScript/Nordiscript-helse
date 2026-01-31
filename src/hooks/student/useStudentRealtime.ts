import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { StudentTranscriptEntry } from "./types";
import { parseStudentTranscription } from "./studentUtils";
import { buildSpeakerPrefixRegex } from "./speakerPatterns";
import type { Flashcard } from "@/components/student/tabs/FlashcardsTab";

export interface UseStudentRealtimeOptions {
  sessionId: string | null;
  speedMode: boolean; // When true (Speed Mode), don't update transcript UI from Deepgram
  isRecording: boolean; // Used to track startup phase for privacy mode
  onTranscriptUpdate: (transcript: StudentTranscriptEntry[]) => void;
  onLectureNotesUpdate: (notes: string) => void;
  onGroupWorkUpdate: (notes: string) => void;
  onStudyGroupUpdate: (notes: string) => void;
  onStudyTechniqueUpdate: (notes: string) => void;
  onGlossaryUpdate: (glossary: string) => void;
  onFlashcardsUpdate: (flashcards: Flashcard[]) => void;
}

function deduplicateTranscriptionLines(fullText: string): string {
  // Split into lines and deduplicate based on normalized content
  const lines = fullText.split("\n").map(l => l.trim()).filter(Boolean);
  if (lines.length === 0) return "";

  const seenContent = new Set<string>();
  const uniqueLines: string[] = [];
  const speakerPrefixRegex = buildSpeakerPrefixRegex();

  for (const line of lines) {
    // Normalize line for comparison: remove leading "0" that Make.com sometimes adds
    let normalized = line.replace(speakerPrefixRegex, "$1: ");
    
    // Extract just the content after speaker prefix for comparison
    const colonIdx = normalized.indexOf(":");
    let contentKey = colonIdx > 0 && colonIdx < 30 
      ? normalized.substring(colonIdx + 1).trim()
      : normalized;
    
    // Normalize the content key for fuzzy matching:
    // - lowercase
    // - remove extra whitespace
    // - remove common punctuation variations
    contentKey = contentKey
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/[.,!?;:'"()-]/g, "")
      .trim();
    
    // Skip very short content (likely noise) - but be less aggressive
    if (contentKey.length < 3) {
      continue;
    }
    
    // Check for exact duplicate
    if (seenContent.has(contentKey)) {
      continue;
    }
    
    // Check for near-duplicate (one is substring of another with >80% overlap)
    let isNearDuplicate = false;
    for (const seen of seenContent) {
      const longer = contentKey.length > seen.length ? contentKey : seen;
      const shorter = contentKey.length > seen.length ? seen : contentKey;
      
      // If shorter is contained in longer and is >70% of longer's length, skip
      if (longer.includes(shorter) && shorter.length > longer.length * 0.7) {
        isNearDuplicate = true;
        break;
      }
    }
    
    if (isNearDuplicate) {
      continue;
    }
    
    seenContent.add(contentKey);
    uniqueLines.push(normalized);
  }

  return uniqueLines.join("\n");
}

function mergeTextChunksInOrder(chunks: string[]): { merged: string; lastChunkWasCumulative: boolean } {
  // Combine all chunks and then deduplicate at line level
  const normalized = chunks.map((c) => c.trim()).filter(Boolean);
  if (normalized.length === 0) return { merged: "", lastChunkWasCumulative: false };

  // Simply join all chunks and deduplicate the lines
  const combined = normalized.join("\n");
  const deduplicated = deduplicateTranscriptionLines(combined);
  
  // Check if the last chunk was cumulative (contained previous content)
  const last = normalized[normalized.length - 1];
  const allButLast = normalized.slice(0, -1);
  const lastIsCumulative = allButLast.length > 0 && allButLast.every((c) => last.includes(c));

  return { merged: deduplicated, lastChunkWasCumulative: lastIsCumulative };
}

export function useStudentRealtime({
  sessionId,
  speedMode,
  isRecording,
  onTranscriptUpdate,
  onLectureNotesUpdate,
  onGroupWorkUpdate,
  onStudyGroupUpdate,
  onStudyTechniqueUpdate,
  onGlossaryUpdate,
  onFlashcardsUpdate,
}: UseStudentRealtimeOptions) {
  useEffect(() => {
    if (!sessionId) return;

    let isCancelled = false;
    let lastCombinedTranscription: string | null = null;
    let lastLectureNotes: string | null = null;
    let lastGroupWork: string | null = null;
    let lastStudyGroup: string | null = null;
    let lastStudyTechnique: string | null = null;
    let lastGlossary: string | null = null;
    let lastFlashcards: string | null = null;
    let pollIntervalId: ReturnType<typeof setTimeout> | null = null;
    let lastRealtimeEventTime = Date.now();
    let isRealtimeConnected = false;
    const startTime = Date.now();
    
    // Dynamic polling intervals
    const STARTUP_PHASE_MS = 10000; // 10 seconds
    const STARTUP_POLL_INTERVAL_MS = speedMode ? 100 : 2000; // Privacy mode: 2s polling for Deepgram feedback
    const STABLE_POLL_INTERVAL_MS = 30000; // 30s for checking summaries

    /**
     * Privacy-First Logic:
     * - Speed Mode (speedMode=true): Never update transcript UI from Deepgram - Web Speech API handles preview
     * - Privacy Mode (speedMode=false): Poll Deepgram every 2s during startup (10s), then stop updating transcript UI
     */
    const shouldUpdateTranscriptUI = (isStartupPhase: boolean): boolean => {
      if (speedMode) {
        // Speed Mode: Never show Deepgram transcription in UI
        return false;
      }
      // Privacy Mode: Only update UI during startup phase (first 10s)
      return isStartupPhase;
    };

    const rebuildFromDb = async (source: "realtime" | "poll" | "initial") => {
      const elapsed = Date.now() - startTime;
      const isStartupPhase = elapsed < STARTUP_PHASE_MS;
      
      // Skip polling if realtime recently delivered data
      if (source === "poll" && isRealtimeConnected) {
        const timeSinceLastEvent = Date.now() - lastRealtimeEventTime;
        const skipThreshold = isStartupPhase ? 500 : 10000;
        if (timeSinceLastEvent < skipThreshold) {
          return;
        }
      }

      // IMPORTANT: Student sessions are stored like meeting notes:
      // one canonical row (id=sessionId) + additional chunk rows sharing session_id.
      const { data: rows, error } = await supabase
        .from("student_sessions")
        .select("id, transcription, lecture_notes, group_work, study_technique, glossary, flashcards, created_at, updated_at")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: true });

      if (error) {
        console.error("📥 [Student] Failed fetching session rows:", error);
        return;
      }

      if (isCancelled) return;
      if (!rows || rows.length === 0) return;

      const transcriptionChunks = rows
        .map((r) => r.transcription?.trim() ?? "")
        .filter((t) => t.length > 0);

      const merge = mergeTextChunksInOrder(transcriptionChunks);
      const mergedTranscription = merge.merged;

      // Prefer latest non-empty generated fields across rows
      const latestWithLectureNotes = [...rows].reverse().find((r) => (r.lecture_notes ?? "").trim().length > 0);
      const latestWithGroupWork = [...rows].reverse().find((r) => (r.group_work ?? "").trim().length > 0);
      const latestWithStudyTechnique = [...rows].reverse().find((r) => (r.study_technique ?? "").trim().length > 0);
      const latestWithGlossary = [...rows].reverse().find((r) => (r.glossary ?? "").trim().length > 0);
      const latestWithFlashcards = [...rows].reverse().find((r) => r.flashcards != null);

      const lectureNotes = latestWithLectureNotes?.lecture_notes?.trim() || null;
      const groupWork = latestWithGroupWork?.group_work?.trim() || null;
      const studyTechnique = latestWithStudyTechnique?.study_technique?.trim() || null;
      const glossary = latestWithGlossary?.glossary?.trim() || null;
      const flashcards = latestWithFlashcards?.flashcards || null;

      console.log(
        `📥 [Student][${source}] speedMode:${speedMode} isStartupPhase:${isStartupPhase} rows:`,
        rows.length,
        "chunks:",
        transcriptionChunks.length,
        "merged chars:",
        mergedTranscription.length
      );

      // Transcript UI update based on privacy-first logic
      if (shouldUpdateTranscriptUI(isStartupPhase)) {
        if (mergedTranscription !== (lastCombinedTranscription ?? "")) {
          lastCombinedTranscription = mergedTranscription;
          console.log("📝 [Student] Transcription UI update (chars):", mergedTranscription.length);
          onTranscriptUpdate(parseStudentTranscription(mergedTranscription || null));
        }
      } else {
        // Still track internally but don't update UI
        lastCombinedTranscription = mergedTranscription;
      }

      // IMPORTANT: Only update state if DB has NEW content that's different AND non-empty
      // This prevents overwriting local state with null/empty values from DB during tab switches
      // or before Make.com has written the generated content
      if (lectureNotes && lectureNotes !== lastLectureNotes) {
        lastLectureNotes = lectureNotes;
        console.log("📋 [Student] Lecture notes updated (chars):", lectureNotes.length);
        onLectureNotesUpdate(lectureNotes);
      }

      if (groupWork && groupWork !== lastGroupWork) {
        lastGroupWork = groupWork;
        console.log("📋 [Student] Group work updated (chars):", groupWork.length);
        onGroupWorkUpdate(groupWork);
      }

      if (studyTechnique && studyTechnique !== lastStudyTechnique) {
        lastStudyTechnique = studyTechnique;
        console.log("📋 [Student] Study technique updated (chars):", studyTechnique.length);
        onStudyTechniqueUpdate(studyTechnique);
      }

      if (glossary && glossary !== lastGlossary) {
        lastGlossary = glossary;
        console.log("📋 [Student] Glossary updated (chars):", glossary.length);
        onGlossaryUpdate(glossary);
      }

      // Handle flashcards (JSON data)
      const flashcardsStr = flashcards ? JSON.stringify(flashcards) : null;
      if (flashcardsStr && flashcardsStr !== lastFlashcards) {
        lastFlashcards = flashcardsStr;
        console.log("📋 [Student] Flashcards updated:", Array.isArray(flashcards) ? flashcards.length : 0, "cards");
        // Parse flashcards from JSONB
        let flashcardsData: Flashcard[] = [];
        if (Array.isArray(flashcards)) {
          flashcardsData = flashcards as unknown as Flashcard[];
        }
        onFlashcardsUpdate(flashcardsData);
      }
    };

    const channelName = `student-sessions-session-${sessionId}`;
    console.log("🔔 [Student] Setting up realtime updates:", { sessionId, channelName, speedMode, isRecording });

    void rebuildFromDb("initial");

    // Dynamic polling interval based on startup phase and mode
    const schedulePoll = () => {
      const elapsed = Date.now() - startTime;
      const isStartupPhase = elapsed < STARTUP_PHASE_MS;
      
      // In privacy mode during startup: poll every 2s for Deepgram feedback
      // In speed mode: standard polling (won't update UI anyway)
      // After startup: only poll for summaries at 30s intervals
      const interval = isStartupPhase ? STARTUP_POLL_INTERVAL_MS : STABLE_POLL_INTERVAL_MS;
      
      pollIntervalId = setTimeout(() => {
        if (!isRealtimeConnected) {
          void rebuildFromDb("poll");
        } else {
          const timeSinceLastEvent = Date.now() - lastRealtimeEventTime;
          const safetyThreshold = isStartupPhase ? 500 : 15000;
          if (timeSinceLastEvent > safetyThreshold) {
            void rebuildFromDb("poll");
          }
        }
        schedulePoll();
      }, interval);
    };
    
    schedulePoll();

    // Listen for new chunk rows + updates on any row within the session
    let channel = supabase.channel(channelName);

    channel = channel
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "student_sessions", filter: `session_id=eq.${sessionId}` },
        (payload) => {
          console.log("🔔 [Student] Realtime INSERT received:", payload);
          lastRealtimeEventTime = Date.now();
          void rebuildFromDb("realtime");
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "student_sessions", filter: `session_id=eq.${sessionId}` },
        (payload) => {
          lastRealtimeEventTime = Date.now();
          void rebuildFromDb("realtime");
        }
      );

    channel.subscribe((status, err) => {
      if (err) {
        console.warn("[Student] Realtime subscription error:", err.message);
      }
      isRealtimeConnected = status === "SUBSCRIBED";
    });

    return () => {
      isCancelled = true;
      if (pollIntervalId) clearTimeout(pollIntervalId);
      supabase.removeChannel(channel);
    };
  }, [sessionId, speedMode, isRecording, onTranscriptUpdate, onLectureNotesUpdate, onGroupWorkUpdate, onStudyGroupUpdate, onStudyTechniqueUpdate, onGlossaryUpdate, onFlashcardsUpdate]);
}
