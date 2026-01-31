import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { escapeHtml, escapeHtmlWithLineBreaks, escapeEmail } from "../_shared/html-utils.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, accept-language",
};

// Inline i18n for error messages
type SupportedLanguage = 'no' | 'en' | 'sv';

interface Messages {
  // Error messages
  emailServiceNotConfigured: string;
  nameRequired: string;
  emailRequired: string;
  messageRequired: string;
  contactFormSuccess: string;
  unexpectedError: string;
  // Email template
  emailHeader: string;
  emailFromLabel: string;
  emailEmailLabel: string;
  emailPhoneLabel: string;
  emailMessageLabel: string;
  emailFooter: string;
}

const messages: Record<SupportedLanguage, Messages> = {
  no: {
    emailServiceNotConfigured: "Kontaktskjematjenesten er ikke konfigurert.",
    nameRequired: "Navn er påkrevd og må være minst 2 tegn",
    emailRequired: "En gyldig e-postadresse er påkrevd",
    messageRequired: "Melding er påkrevd og må være minst 10 tegn",
    contactFormSuccess: "Kontaktskjema sendt",
    unexpectedError: "En uventet feil oppstod",
    emailHeader: "Ny kontaktforespørsel fra NordiScript",
    emailFromLabel: "Fra",
    emailEmailLabel: "E-post",
    emailPhoneLabel: "Telefon",
    emailMessageLabel: "Melding",
    emailFooter: "Sendt fra kontaktskjemaet på nordiscript.no",
  },
  en: {
    emailServiceNotConfigured: "Contact form service is not configured.",
    nameRequired: "Name is required and must be at least 2 characters",
    emailRequired: "A valid email address is required",
    messageRequired: "Message is required and must be at least 10 characters",
    contactFormSuccess: "Contact form submitted successfully",
    unexpectedError: "An unexpected error occurred",
    emailHeader: "New contact request from NordiScript",
    emailFromLabel: "From",
    emailEmailLabel: "Email",
    emailPhoneLabel: "Phone",
    emailMessageLabel: "Message",
    emailFooter: "Sent from the contact form at nordiscript.no",
  },
  sv: {
    emailServiceNotConfigured: "Kontaktformulärtjänsten är inte konfigurerad.",
    nameRequired: "Namn krävs och måste vara minst 2 tecken",
    emailRequired: "En giltig e-postadress krävs",
    messageRequired: "Meddelande krävs och måste vara minst 10 tecken",
    contactFormSuccess: "Kontaktformuläret har skickats",
    unexpectedError: "Ett oväntat fel uppstod",
    emailHeader: "Ny kontaktförfrågan från NordiScript",
    emailFromLabel: "Från",
    emailEmailLabel: "E-post",
    emailPhoneLabel: "Telefon",
    emailMessageLabel: "Meddelande",
    emailFooter: "Skickat från kontaktformuläret på nordiscript.no",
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

function buildEmailHtml(t: Messages, name: string, email: string, message: string, phone?: string): string {
  // Escape all user-provided content to prevent XSS
  const safeName = escapeHtml(name);
  const safeEmail = escapeEmail(email);
  const safeEmailDisplay = escapeHtml(email);
  const safePhone = phone ? escapeHtml(phone) : null;
  const safeMessage = escapeHtmlWithLineBreaks(message);
  
  const phoneRow = safePhone 
    ? `<p><strong>${t.emailPhoneLabel}:</strong> ${safePhone}</p>`
    : '';
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 20px 30px; border-radius: 12px 12px 0 0;">
        <h1 style="color: #fff; margin: 0; font-size: 20px;">${t.emailHeader}</h1>
      </div>
      
      <div style="background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
        <p style="margin-top: 0;"><strong>${t.emailFromLabel}:</strong> ${safeName}</p>
        <p><strong>${t.emailEmailLabel}:</strong> <a href="mailto:${safeEmail}">${safeEmailDisplay}</a></p>
        ${phoneRow}
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
        
        <p><strong>${t.emailMessageLabel}:</strong></p>
        <div style="background: #f9fafb; padding: 15px; border-radius: 8px; margin-top: 10px;">
          ${safeMessage}
        </div>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 25px 0;">
        
        <p style="color: #6b7280; font-size: 12px; margin-bottom: 0;">
          ${t.emailFooter}
        </p>
      </div>
    </body>
    </html>
  `;
}

interface ContactFormRequest {
  name: string;
  email: string;
  phone?: string;
  message: string;
}

// Simple validation
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 255;
};

const sanitizeString = (str: string, maxLength: number): string => {
  return str.trim().slice(0, maxLength);
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const t = getMessages(req);

  try {
    const makeWebhookUrl = Deno.env.get("MAKE_WEBHOOK_URL");
    if (!makeWebhookUrl) {
      console.error("MAKE_WEBHOOK_URL not configured");
      return new Response(
        JSON.stringify({ 
          error: t.emailServiceNotConfigured,
          code: "MAKE_NOT_CONFIGURED"
        }),
        { status: 503, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const body: ContactFormRequest = await req.json();
    
    // Validate and sanitize inputs
    const name = sanitizeString(body.name || "", 100);
    const email = sanitizeString(body.email || "", 255);
    const phone = body.phone ? sanitizeString(body.phone, 20) : undefined;
    const message = sanitizeString(body.message || "", 2000);

    if (!name || name.length < 2) {
      return new Response(
        JSON.stringify({ error: t.nameRequired }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (!email || !validateEmail(email)) {
      return new Response(
        JSON.stringify({ error: t.emailRequired }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (!message || message.length < 10) {
      return new Response(
        JSON.stringify({ error: t.messageRequired }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Build email HTML for internal notification using i18n and XSS protection
    const langCode = getLanguageCode(req);
    const emailHtml = buildEmailHtml(t, name, email, message, phone);

    // Send to Make webhook for internal notification
    const makePayload = {
      type: "contact_form",
      to: "admin@nordiscript.no", // Internal email to receive contact form submissions
      subject: `Kontaktskjema: Ny henvendelse fra ${escapeHtml(name)}`,
      html: emailHtml,
      from_name: "NordiScript Kontaktskjema",
      reply_to: email,
      metadata: {
        sender_name: name,
        sender_email: email,
        sender_phone: phone || null,
        message: message,
        language: langCode,
        sent_at: new Date().toISOString(),
      }
    };

    console.log("Sending contact form via Make webhook:", { 
      from: name,
      email: email,
      messageLength: message.length
    });

    const makeResponse = await fetch(makeWebhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(makePayload),
    });

    const makeResponseText = await makeResponse.text();
    console.log("Make webhook response:", makeResponse.status, makeResponseText);

    if (!makeResponse.ok) {
      throw new Error(`Failed to send contact form: ${makeResponseText}`);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: t.contactFormSuccess
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in contact-form:", error);
    return new Response(
      JSON.stringify({ error: error.message || t.unexpectedError }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
