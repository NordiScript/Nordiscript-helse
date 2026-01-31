import i18n from "@/lib/i18n";
import { getIntlLocale } from "@/lib/formatUtils";
import { isLecturerPattern, isStudentPattern } from "./speakerPatterns";
import type { StudentTranscriptEntry } from "./types";

/**
 * Parse transcription text into StudentTranscriptEntry array
 */
export const parseStudentTranscription = (text: string | null): StudentTranscriptEntry[] => {
  if (!text) return [];
  
  const lines = text.split("\n").filter(line => line.trim());
  const locale = getIntlLocale(i18n.language);
  
  return lines.map((line, index) => {
    const colonIndex = line.indexOf(":");
    let speaker = i18n.t("student.speakers.lecturer");
    let content = line;
    let speakerSlug = "lecturer";
    
    if (colonIndex > 0 && colonIndex < 30) {
      const potentialSpeaker = line.substring(0, colonIndex).trim();
      
      if (isLecturerPattern(potentialSpeaker)) {
        speaker = i18n.t("student.speakers.lecturer");
        speakerSlug = "lecturer";
        content = line.substring(colonIndex + 1).trim();
      } else if (isStudentPattern(potentialSpeaker)) {
        speaker = i18n.t("student.speakers.student");
        speakerSlug = "student";
        content = line.substring(colonIndex + 1).trim();
      } else {
        // Use the speaker name as-is
        speaker = potentialSpeaker;
        speakerSlug = "other";
        content = line.substring(colonIndex + 1).trim();
      }
    }
    
    return {
      id: `db-${index}-${Date.now()}`,
      speaker,
      speakerSlug,
      text: content,
      timestamp: new Date().toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }),
    };
  });
};
