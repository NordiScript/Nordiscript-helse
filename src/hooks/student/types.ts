export interface StudentTranscriptEntry {
  id: string;
  speaker: string;
  speakerSlug?: string;
  text: string;
  timestamp: string;
}

export interface StudentSessionState {
  sessionId: string | null;
  isRecording: boolean;
  isPaused: boolean;
  transcript: StudentTranscriptEntry[];
  lectureNotes: string;
  groupWork: string;
  studyGroup: string;
  studyTechnique: string;
}
