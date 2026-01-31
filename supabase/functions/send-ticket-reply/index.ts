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
  ticketNotFound: string;
  replySent: string;
  unexpectedError: string;
  // Email template
  emailHeader: string;
  emailGreeting: (name?: string | null) => string;
  emailReplyInstruction: string;
  emailSignOff: string;
  emailSupportTeam: string;
}

const messages: Record<SupportedLanguage, Messages> = {
  no: {
    emailServiceNotConfigured: "E-posttjenesten er ikke konfigurert.",
    missingAuthorization: "Manglende autorisasjon",
    invalidToken: "Ugyldig token",
    missingRequiredFields: "Manglende påkrevde felt",
    ticketNotFound: "Saken ble ikke funnet",
    replySent: "Svar sendt",
    unexpectedError: "En uventet feil oppstod",
    emailHeader: "Svar på din henvendelse",
    emailGreeting: (name) => name ? `Hei ${escapeHtml(name)},` : "Hei,",
    emailReplyInstruction: "Du kan svare direkte på denne e-posten for å fortsette dialogen.",
    emailSignOff: "Med vennlig hilsen,",
    emailSupportTeam: "Nordiscript Support",
  },
  en: {
    emailServiceNotConfigured: "Email service is not configured.",
    missingAuthorization: "Missing authorization",
    invalidToken: "Invalid token",
    missingRequiredFields: "Missing required fields",
    ticketNotFound: "Ticket not found",
    replySent: "Reply sent",
    unexpectedError: "An unexpected error occurred",
    emailHeader: "Reply to your inquiry",
    emailGreeting: (name) => name ? `Hi ${escapeHtml(name)},` : "Hi,",
    emailReplyInstruction: "You can reply directly to this email to continue the conversation.",
    emailSignOff: "Best regards,",
    emailSupportTeam: "Nordiscript Support",
  },
  sv: {
    emailServiceNotConfigured: "E-posttjänsten är inte konfigurerad.",
    missingAuthorization: "Saknar auktorisering",
    invalidToken: "Ogiltig token",
    missingRequiredFields: "Saknar obligatoriska fält",
    ticketNotFound: "Ärendet hittades inte",
    replySent: "Svar skickat",
    unexpectedError: "Ett oväntat fel uppstod",
    emailHeader: "Svar på din förfrågan",
    emailGreeting: (name) => name ? `Hej ${escapeHtml(name)},` : "Hej,",
    emailReplyInstruction: "Du kan svara direkt på detta e-postmeddelande för att fortsätta dialogen.",
    emailSignOff: "Med vänliga hälsningar,",
    emailSupportTeam: "Nordiscript Support",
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

interface TicketReplyRequest {
  ticketId: string;
  message: string;
}

function buildEmailHtml(
  t: Messages,
  ticketNumber: string,
  senderName: string | null | undefined,
  message: string,
  staffName: string
): string {
  // Escape all user-provided content to prevent XSS
  const safeTicketNumber = escapeHtml(ticketNumber);
  const safeMessage = escapeHtmlWithLineBreaks(message);
  const safeStaffName = escapeHtml(staffName);
  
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
        <p style="color: #94a3b8; margin: 5px 0 0 0; font-size: 14px;">${safeTicketNumber}</p>
      </div>
      
      <div style="background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
        <p style="margin-top: 0;">${t.emailGreeting(senderName)}</p>
        
        <div style="background: #f9fafb; border-left: 4px solid #3b82f6; padding: 15px 20px; margin: 20px 0; border-radius: 0 8px 8px 0;">
          ${safeMessage}
        </div>
        
        <p style="color: #6b7280; font-size: 14px;">
          ${t.emailReplyInstruction}
        </p>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 25px 0;">
        
        <p style="color: #6b7280; font-size: 14px; margin-bottom: 0;">
          ${t.emailSignOff}<br>
          <strong>${safeStaffName}</strong><br>
          ${t.emailSupportTeam}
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

    const { ticketId, message }: TicketReplyRequest = await req.json();

    if (!ticketId || !message) {
      return new Response(
        JSON.stringify({ error: t.missingRequiredFields }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Get ticket details
    const { data: ticket, error: ticketError } = await supabase
      .from("support_tickets")
      .select("id, ticket_number, sender_email, sender_name, subject, organization_id")
      .eq("id", ticketId)
      .single();

    if (ticketError || !ticket) {
      console.error("Ticket not found:", ticketError);
      return new Response(
        JSON.stringify({ error: t.ticketNotFound }),
        { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Get sender profile
    const { data: senderProfile } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .eq("user_id", user.id)
      .single();

    const staffName = senderProfile?.full_name || "Nordiscript Support";
    const staffEmail = senderProfile?.email || "support@nordiscript.no";

    // Build email HTML with i18n and XSS protection
    const emailHtml = buildEmailHtml(t, ticket.ticket_number, ticket.sender_name, message, staffName);
    const emailSubject = `Re: ${escapeHtml(ticket.subject)} [${escapeHtml(ticket.ticket_number)}]`;

    // Create email log entry (pending)
    const { data: emailLog, error: logError } = await supabase
      .from("email_logs")
      .insert({
        direction: "outgoing",
        email_type: "ticket_reply",
        from_email: staffEmail,
        from_name: staffName,
        to_email: ticket.sender_email,
        to_name: ticket.sender_name,
        subject: emailSubject,
        body_preview: message.substring(0, 500),
        status: "pending",
        ticket_id: ticket.id,
        organization_id: ticket.organization_id,
        profile_id: senderProfile?.id,
        metadata: {
          ticket_number: ticket.ticket_number,
          original_subject: ticket.subject,
          language: getLanguageCode(req),
        }
      })
      .select()
      .single();

    if (logError) {
      console.error("Error creating email log:", logError);
    }

    // Send to Make webhook
    const makePayload = {
      type: "ticket_reply",
      to: ticket.sender_email,
      subject: emailSubject,
      html: emailHtml,
      from_name: "Nordiscript Support",
      reply_to: "support@nordiscript.no",
      metadata: {
        ticket_id: ticket.id,
        ticket_number: ticket.ticket_number,
        recipient_email: ticket.sender_email,
        recipient_name: ticket.sender_name,
        sender_id: user.id,
        sender_name: staffName,
        original_subject: ticket.subject,
        language: getLanguageCode(req),
        sent_at: new Date().toISOString()
      }
    };

    const makeResponse = await fetch(makeWebhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(makePayload),
    });

    const makeResponseText = await makeResponse.text();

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

    // Save the message to the database with channel='email'
    const { error: messageError } = await supabase
      .from("ticket_messages")
      .insert({
        ticket_id: ticket.id,
        sender_type: "staff",
        sender_id: senderProfile?.id,
        sender_name: staffName,
        sender_email: senderProfile?.email,
        message: message,
        channel: "email",
        email_log_id: emailLog?.id || null,
      });

    if (messageError) {
      console.error("Error saving message:", messageError);
    }

    // Update ticket status to waiting for customer
    await supabase
      .from("support_tickets")
      .update({ status: "waiting_for_customer" })
      .eq("id", ticket.id);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: t.replySent 
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : t.unexpectedError;
    console.error("Error in send-ticket-reply:", error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
