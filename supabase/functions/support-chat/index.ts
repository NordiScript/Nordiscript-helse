import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, accept-language",
};

// Inline i18n for messages
type SupportedLanguage = 'no' | 'en' | 'sv';

interface Messages {
  // Error messages
  tooManyRequests: string;
  serviceUnavailable: string;
  aiConnectionError: string;
  apiNotConfigured: string;
  unexpectedError: string;
  // UI messages
  checkTicketsMessage: string;
  ticketCreatedMessage: string;
  welcomeMessage: string;
}

const messages: Record<SupportedLanguage, Messages> = {
  no: {
    tooManyRequests: "For mange forespørsler. Vennligst prøv igjen om litt.",
    serviceUnavailable: "Tjenesten er midlertidig utilgjengelig.",
    aiConnectionError: "Kunne ikke koble til AI-tjenesten.",
    apiNotConfigured: "AI-tjenesten er ikke konfigurert.",
    unexpectedError: "En feil oppstod",
    checkTicketsMessage: "For å se dine saker, vennligst gå til Support-siden i innstillinger.",
    ticketCreatedMessage: "Din henvendelse er registrert. Vi svarer så snart som mulig.",
    welcomeMessage: "Hei! Hvordan kan jeg hjelpe deg i dag?",
  },
  en: {
    tooManyRequests: "Too many requests. Please try again later.",
    serviceUnavailable: "Service temporarily unavailable.",
    aiConnectionError: "Could not connect to AI service.",
    apiNotConfigured: "AI service is not configured.",
    unexpectedError: "An error occurred",
    checkTicketsMessage: "To see your tickets, please go to the Support page in settings.",
    ticketCreatedMessage: "Your inquiry has been registered. We will respond as soon as possible.",
    welcomeMessage: "Hi! How can I help you today?",
  },
  sv: {
    tooManyRequests: "För många förfrågningar. Vänligen försök igen senare.",
    serviceUnavailable: "Tjänsten är tillfälligt otillgänglig.",
    aiConnectionError: "Kunde inte ansluta till AI-tjänsten.",
    apiNotConfigured: "AI-tjänsten är inte konfigurerad.",
    unexpectedError: "Ett fel uppstod",
    checkTicketsMessage: "För att se dina ärenden, gå till supportsidan i inställningar.",
    ticketCreatedMessage: "Din förfrågan har registrerats. Vi svarar så snart som möjligt.",
    welcomeMessage: "Hej! Hur kan jag hjälpa dig idag?",
  },
};

function parseAcceptLanguage(header: string | null): SupportedLanguage {
  if (!header) return 'no';
  const firstLang = header.split(',')[0]?.split('-')[0]?.toLowerCase();
  if (firstLang === 'en') return 'en';
  if (firstLang === 'sv') return 'sv';
  return 'no';
}

function getMessages(req: Request): Messages {
  const acceptLanguage = req.headers.get("Accept-Language") || req.headers.get("accept-language");
  return messages[parseAcceptLanguage(acceptLanguage)];
}

function getLanguageCode(req: Request): SupportedLanguage {
  const acceptLanguage = req.headers.get("Accept-Language") || req.headers.get("accept-language");
  return parseAcceptLanguage(acceptLanguage);
}

// Multilingual FAQ context - indexed by language code (NO/EN/SV only)
const FAQ_CONTEXTS: Record<SupportedLanguage, string> = {
  no: `Du er NordiScript sin AI-kundeassistent. Du hjelper brukere med spørsmål om NordiScript, en transkripsjon-app for helsepersonell og andre profesjoner.

VIKTIG PRODUKTINFORMASJON:
- NordiScript er en tale-til-tekst løsning som transkriberer konsultasjoner
- Appen genererer journalnotater og pasientoppsummeringer automatisk
- Støtter 12 språk for pasientoppsummeringer: Norsk, Svensk, Dansk, Engelsk, Fransk, Polsk, Ukrainsk, Arabisk, Somalisk, Tysk, Spansk og Nordsamisk
- Data lagres kun i 24 timer for personvern
- All data er kryptert

RETNINGSLINJER:
- Svar alltid på norsk
- Vær vennlig og profesjonell
- Gi korte, konsise svar`,

  en: `You are NordiScript's AI customer assistant. You help users with questions about NordiScript, a transcription app for healthcare professionals and other professions.

IMPORTANT PRODUCT INFORMATION:
- NordiScript is a speech-to-text solution that transcribes consultations
- The app automatically generates journal notes and patient summaries
- Supports 12 languages for patient summaries
- Data is stored only for 24 hours for privacy
- All data is encrypted

GUIDELINES:
- Always respond in English
- Be friendly and professional
- Give short, concise answers`,

  sv: `Du är NordiScripts AI-kundassistent. Du hjälper användare med frågor om NordiScript, en transkriptionsapp för vårdpersonal och andra yrken.

VIKTIG PRODUKTINFORMATION:
- NordiScript är en tal-till-text-lösning som transkriberar konsultationer
- Appen genererar journalanteckningar och patientsammanfattningar automatiskt
- Stöder 12 språk för patientsammanfattningar
- Data lagras endast i 24 timmar för sekretess
- All data är krypterad

RIKTLINJER:
- Svara alltid på svenska
- Var vänlig och professionell
- Ge korta, koncisa svar`,
};

// Default to Norwegian if language not found
const getContextForLanguage = (langCode: SupportedLanguage): string => {
  return FAQ_CONTEXTS[langCode] || FAQ_CONTEXTS['no'];
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const t = getMessages(req);
  const langCode = getLanguageCode(req);

  try {
    const { messages: chatMessages, action, language } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY not configured");
      throw new Error(t.apiNotConfigured);
    }

    // Use the detected language or provided language parameter
    const effectiveLang = language ? parseAcceptLanguage(language) : langCode;
    const faqContext = getContextForLanguage(effectiveLang);

    // Handle ticket status check action
    if (action === "check_tickets") {
      return new Response(JSON.stringify({ 
        type: "ticket_check",
        message: t.checkTicketsMessage
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: faqContext },
          ...chatMessages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: t.tooManyRequests }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: t.serviceUnavailable }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: t.aiConnectionError }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Support chat error:", error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : t.unexpectedError 
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});