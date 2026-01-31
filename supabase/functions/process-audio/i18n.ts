// ===== Internationalization =====
export type SupportedLanguage = "no" | "en" | "sv";

export interface Messages {
  serviceNotConfigured: string;
  audioUploadFailed: string;
  audioProcessing: string;
  requestAccepted: string;
  userNotAuthenticated: string;
  sessionCreationFailed: string;
  invalidAction: string;
  unexpectedError: string;
}

export interface SpeakerLabels {
  meeting: string;
  consultation: string;
}

const messages: Record<SupportedLanguage, Messages> = {
  no: {
    serviceNotConfigured: "Tjenesten er ikke konfigurert",
    audioUploadFailed: "Kunne ikke laste opp lyd",
    audioProcessing: "Lyd sendt til prosessering",
    requestAccepted: "Forespørsel akseptert",
    userNotAuthenticated: "Bruker ikke autentisert",
    sessionCreationFailed: "Kunne ikke opprette økt",
    invalidAction: "Ugyldig handling",
    unexpectedError: "En uventet feil oppstod",
  },
  en: {
    serviceNotConfigured: "Service is not configured",
    audioUploadFailed: "Could not upload audio",
    audioProcessing: "Audio sent for processing",
    requestAccepted: "Request accepted",
    userNotAuthenticated: "User not authenticated",
    sessionCreationFailed: "Could not create session",
    invalidAction: "Invalid action",
    unexpectedError: "An unexpected error occurred",
  },
  sv: {
    serviceNotConfigured: "Tjänsten är inte konfigurerad",
    audioUploadFailed: "Kunde inte ladda upp ljud",
    audioProcessing: "Ljud skickat för bearbetning",
    requestAccepted: "Förfrågan accepterad",
    userNotAuthenticated: "Användare inte autentiserad",
    sessionCreationFailed: "Kunde inte skapa session",
    invalidAction: "Ogiltig åtgärd",
    unexpectedError: "Ett oväntat fel uppstod",
  },
};

const speakerLabels: Record<SupportedLanguage, SpeakerLabels> = {
  no: { meeting: "Deltaker", consultation: "Taler" },
  en: { meeting: "Participant", consultation: "Speaker" },
  sv: { meeting: "Deltagare", consultation: "Talare" },
};

export function getLanguageFromHeader(req: Request): SupportedLanguage {
  const acceptLang = req.headers.get("accept-language") || "";
  if (acceptLang.includes("sv")) return "sv";
  if (acceptLang.includes("en")) return "en";
  return "no";
}

export function getMessages(req: Request): Messages {
  return messages[getLanguageFromHeader(req)];
}

export function getSpeakerLabels(req: Request): SpeakerLabels {
  return speakerLabels[getLanguageFromHeader(req)];
}
