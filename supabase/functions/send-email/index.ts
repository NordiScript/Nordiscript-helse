import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { escapeHtml, escapeHtmlWithLineBreaks } from "../_shared/html-utils.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, accept-language",
};

// Inline i18n for error messages and email template
type SupportedLanguage = 'no' | 'en' | 'sv';

interface Messages {
  // Error messages
  emailServiceNotConfigured: string;
  missingAuthorization: string;
  invalidToken: string;
  missingRequiredFields: string;
  emailSent: string;
  unexpectedError: string;
  // Email template
  emailGreeting: (name?: string | null) => string;
  emailSignOff: string;
}

const messages: Record<SupportedLanguage, Messages> = {
  no: {
    emailServiceNotConfigured: "E-posttjenesten er ikke konfigurert.",
    missingAuthorization: "Manglende autorisasjon",
    invalidToken: "Ugyldig token",
    missingRequiredFields: "Manglende påkrevde felt (toEmail, subject, message)",
    emailSent: "E-post sendt",
    unexpectedError: "En uventet feil oppstod",
    emailGreeting: (name) => name ? `Hei ${escapeHtml(name)},` : "Hei,",
    emailSignOff: "Med vennlig hilsen,",
  },
  en: {
    emailServiceNotConfigured: "Email service is not configured.",
    missingAuthorization: "Missing authorization",
    invalidToken: "Invalid token",
    missingRequiredFields: "Missing required fields (toEmail, subject, message)",
    emailSent: "Email sent",
    unexpectedError: "An unexpected error occurred",
    emailGreeting: (name) => name ? `Hi ${escapeHtml(name)},` : "Hi,",
    emailSignOff: "Best regards,",
  },
  sv: {
    emailServiceNotConfigured: "E-posttjänsten är inte konfigurerad.",
    missingAuthorization: "Saknar auktorisering",
    invalidToken: "Ogiltig token",
    missingRequiredFields: "Saknar obligatoriska fält (toEmail, subject, message)",
    emailSent: "E-post skickad",
    unexpectedError: "Ett oväntat fel uppstod",
    emailGreeting: (name) => name ? `Hej ${escapeHtml(name)},` : "Hej,",
    emailSignOff: "Med vänliga hälsningar,",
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

interface SendEmailRequest {
  toEmail: string;
  toName?: string | null;
  subject: string;
  message: string;
}

function buildEmailHtml(t: Messages, subject: string, toName: string | null | undefined, message: string, senderName: string): string {
  // Escape all user-provided content to prevent XSS
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtmlWithLineBreaks(message);
  const safeSenderName = escapeHtml(senderName);
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 20px 30px; border-radius: 12px 12px 0 0;">
        <h1 style="color: #fff; margin: 0; font-size: 20px;">${safeSubject}</h1>
      </div>
      
      <div style="background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
        <p style="margin-top: 0;">${t.emailGreeting(toName)}</p>
        
        <div style="margin: 20px 0;">
          ${safeMessage}
        </div>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 25px 0;">
        
        <p style="color: #6b7280; font-size: 14px; margin-bottom: 0;">
          ${t.emailSignOff}<br>
          <strong>${safeSenderName}</strong><br>
          Nordiscript
        </p>
      </div>
    </body>
    </html>
  `;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const t = getMessages(req);
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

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

    // Verify authentication
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: t.missingAuthorization }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Verify the user token
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: t.invalidToken }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const { toEmail, toName, subject, message }: SendEmailRequest = await req.json();

    if (!toEmail || !subject || !message) {
      return new Response(
        JSON.stringify({ error: t.missingRequiredFields }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Get sender profile
    const { data: senderProfile } = await supabase
      .from("profiles")
      .select("id, full_name, email, organization_id")
      .eq("user_id", user.id)
      .single();

    const senderName = senderProfile?.full_name || "Nordiscript";
    const senderEmail = senderProfile?.email || "no-reply@nordiscript.no";

    // Build email HTML with i18n and XSS protection
    const emailHtml = buildEmailHtml(t, subject, toName, message, senderName);

    // Create email log entry (pending)
    const { data: emailLog, error: logError } = await supabase
      .from("email_logs")
      .insert({
        direction: "outgoing",
        email_type: "manual",
        from_email: senderEmail,
        from_name: senderName,
        to_email: toEmail,
        to_name: toName || null,
        subject: subject,
        body_preview: message.substring(0, 500),
        status: "pending",
        organization_id: senderProfile?.organization_id || null,
        profile_id: senderProfile?.id || null,
        metadata: {
          sent_by_user_id: user.id,
          language: getLanguageCode(req),
          sent_at: new Date().toISOString(),
        }
      })
      .select()
      .single();

    if (logError) {
      console.error("Error creating email log:", logError);
    }

    // Send to Make webhook
    const makePayload = {
      type: "manual_email",
      to: toEmail,
      subject: subject,
      html: emailHtml,
      from_name: senderName,
      reply_to: senderEmail,
      metadata: {
        recipient_email: toEmail,
        recipient_name: toName || null,
        sender_id: user.id,
        sender_name: senderName,
        sender_email: senderEmail,
        language: getLanguageCode(req),
        sent_at: new Date().toISOString(),
        email_log_id: emailLog?.id,
      }
    };

    console.log("Sending manual email via Make webhook:", { 
      to: toEmail, 
      subject: subject,
      from: senderName,
      language: getLanguageCode(req)
    });

    const makeResponse = await fetch(makeWebhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(makePayload),
    });

    const makeResponseText = await makeResponse.text();
    console.log("Make webhook response:", makeResponse.status, makeResponseText);

    // Update email log with result
    if (emailLog) {
      await supabase
        .from("email_logs")
        .update({
          status: makeResponse.ok ? "sent" : "failed",
          error_message: makeResponse.ok ? null : makeResponseText,
          webhook_response: { status: makeResponse.status, body: makeResponseText }
        })
        .eq("id", emailLog.id);
    }

    if (!makeResponse.ok) {
      throw new Error(`Make webhook failed: ${makeResponseText}`);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: t.emailSent,
        emailLogId: emailLog?.id
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in send-email:", error);
    return new Response(
      JSON.stringify({ error: error.message || t.unexpectedError }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
