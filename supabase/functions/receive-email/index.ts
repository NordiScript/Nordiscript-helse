import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, accept-language",
};

// Inline i18n for auto-reply messages
type SupportedLanguage = 'no' | 'en' | 'sv';

interface Messages {
  // Auto-reply email content
  autoReplySubjectPrefix: string;
  autoReplyTitle: string;
  autoReplyIntro: string;
  autoReplyReferenceLabel: string;
  autoReplyInstruction: string;
  autoReplyProcessing: string;
  autoReplySignOff: string;
  autoReplyTeam: string;
  autoReplyPreview: string;
  // Error/status messages
  ticketNotFound: string;
  noSubject: string;
  unknownError: string;
}

const messages: Record<SupportedLanguage, Messages> = {
  no: {
    autoReplySubjectPrefix: "Re:",
    autoReplyTitle: "Takk for din henvendelse!",
    autoReplyIntro: "Vi har mottatt din melding og opprettet en sak med følgende referansenummer:",
    autoReplyReferenceLabel: "Referansenummer",
    autoReplyInstruction: "Bruk dette referansenummeret for videre dialog. Du kan svare direkte på denne e-posten, så vil svaret bli koblet til din sak.",
    autoReplyProcessing: "Vi vil behandle din henvendelse så raskt som mulig.",
    autoReplySignOff: "Med vennlig hilsen,",
    autoReplyTeam: "NordiScript Support",
    autoReplyPreview: "Takk for din henvendelse! Referansenummer: {ticketNumber}",
    ticketNotFound: "Sak ikke funnet",
    noSubject: "Ingen emne",
    unknownError: "Ukjent feil",
  },
  en: {
    autoReplySubjectPrefix: "Re:",
    autoReplyTitle: "Thank you for your inquiry!",
    autoReplyIntro: "We have received your message and created a case with the following reference number:",
    autoReplyReferenceLabel: "Reference number",
    autoReplyInstruction: "Use this reference number for further communication. You can reply directly to this email, and your response will be linked to your case.",
    autoReplyProcessing: "We will process your inquiry as soon as possible.",
    autoReplySignOff: "Best regards,",
    autoReplyTeam: "NordiScript Support",
    autoReplyPreview: "Thank you for your inquiry! Reference number: {ticketNumber}",
    ticketNotFound: "Ticket not found",
    noSubject: "No subject",
    unknownError: "Unknown error",
  },
  sv: {
    autoReplySubjectPrefix: "Re:",
    autoReplyTitle: "Tack för din förfrågan!",
    autoReplyIntro: "Vi har mottagit ditt meddelande och skapat ett ärende med följande referensnummer:",
    autoReplyReferenceLabel: "Referensnummer",
    autoReplyInstruction: "Använd detta referensnummer för vidare dialog. Du kan svara direkt på detta e-postmeddelande, så kopplas svaret till ditt ärende.",
    autoReplyProcessing: "Vi kommer att behandla din förfrågan så snart som möjligt.",
    autoReplySignOff: "Med vänlig hälsning,",
    autoReplyTeam: "NordiScript Support",
    autoReplyPreview: "Tack för din förfrågan! Referensnummer: {ticketNumber}",
    ticketNotFound: "Ärende hittades inte",
    noSubject: "Inget ämne",
    unknownError: "Okänt fel",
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

function buildAutoReplyHtml(t: Messages, langCode: SupportedLanguage, ticketNumber: string): string {
  return `
    <!DOCTYPE html>
    <html lang="${langCode}">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 20px 30px; border-radius: 12px 12px 0 0;">
        <h1 style="color: #fff; margin: 0; font-size: 20px;">${t.autoReplyTitle}</h1>
      </div>
      
      <div style="background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
        <p style="font-size: 16px; margin-bottom: 20px;">
          ${t.autoReplyIntro}
        </p>
        
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center; margin: 24px 0;">
          <p style="margin: 0 0 8px 0; font-size: 12px; color: #6b7280; text-transform: uppercase;">${t.autoReplyReferenceLabel}</p>
          <strong style="font-size: 28px; color: #1f2937; letter-spacing: 1px;">${ticketNumber}</strong>
        </div>
        
        <p style="font-size: 15px; margin-bottom: 16px;">
          ${t.autoReplyInstruction}
        </p>
        
        <p style="font-size: 15px; margin-bottom: 24px;">
          ${t.autoReplyProcessing}
        </p>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
        
        <p style="color: #6b7280; font-size: 14px; margin: 0;">
          ${t.autoReplySignOff}<br/>
          <strong>${t.autoReplyTeam}</strong>
        </p>
      </div>
    </body>
    </html>
  `;
}

interface InboundEmail {
  from: string;
  to: string;
  subject: string;
  text: string;
  html?: string;
  headers?: Record<string, string>;
}

const handler = async (req: Request): Promise<Response> => {
  console.log("Received email webhook request");

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const t = getMessages(req);
  const langCode = getLanguageCode(req);

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const makeWebhookUrl = Deno.env.get("MAKE_WEBHOOK_URL");
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    // Parse the incoming email from Resend webhook
    const emailData: InboundEmail = await req.json();
    console.log("Email received from:", emailData.from, "language:", langCode);
    console.log("Subject:", emailData.subject);

    // Extract sender email from "Name <email@domain.com>" format
    const emailMatch = emailData.from.match(/<(.+)>/) || [null, emailData.from];
    const senderEmail = emailMatch[1]?.trim().toLowerCase() || emailData.from.toLowerCase();
    
    // Extract sender name
    const nameMatch = emailData.from.match(/^(.+?)\s*</);
    const senderName = nameMatch?.[1]?.trim() || null;

    // Extract recipient email
    const toMatch = emailData.to.match(/<(.+)>/) || [null, emailData.to];
    const toEmail = toMatch[1]?.trim().toLowerCase() || emailData.to.toLowerCase();

    // Try to find the sender's profile and organization
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, organization_id, full_name, preferred_language")
      .eq("email", senderEmail)
      .single();

    // Use profile's preferred language if available
    const userLang = (profile?.preferred_language as SupportedLanguage) || langCode;
    const userMessages = messages[userLang] || t;

    // Check if this is a reply to an existing ticket (look for TKT-XXXX in subject)
    const ticketMatch = emailData.subject.match(/TKT-(\d+)/i);
    
    if (ticketMatch) {
      // This is a reply to an existing ticket
      const ticketNumber = `TKT-${ticketMatch[1]}`;
      console.log("Reply to existing ticket:", ticketNumber);

      // Find the ticket
      const { data: ticket, error: ticketError } = await supabase
        .from("support_tickets")
        .select("id, status, organization_id")
        .eq("ticket_number", ticketNumber)
        .single();

      if (ticketError || !ticket) {
        console.error("Ticket not found:", ticketNumber);
        return new Response(
          JSON.stringify({ error: t.ticketNotFound }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Log incoming email
      await supabase
        .from("email_logs")
        .insert({
          direction: "incoming",
          email_type: "ticket_reply",
          from_email: senderEmail,
          from_name: senderName,
          to_email: toEmail,
          subject: emailData.subject,
          body_preview: (emailData.text || emailData.html || "").substring(0, 500),
          status: "received",
          ticket_id: ticket.id,
          organization_id: ticket.organization_id,
          profile_id: profile?.id,
          metadata: {
            ticket_number: ticketNumber,
            language: userLang,
          }
        });

      // Add the reply as a message with channel='email'
      const { data: emailLogData } = await supabase
        .from("email_logs")
        .select("id")
        .eq("ticket_id", ticket.id)
        .eq("direction", "incoming")
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      const { error: messageError } = await supabase
        .from("ticket_messages")
        .insert({
          ticket_id: ticket.id,
          sender_type: "customer",
          sender_email: senderEmail,
          sender_name: senderName,
          message: emailData.text || emailData.html || "",
          channel: "email",
          email_log_id: emailLogData?.id || null,
        });

      if (messageError) {
        console.error("Error adding message:", messageError);
        throw messageError;
      }

      // Update ticket status if it was waiting for customer
      if (ticket.status === "waiting_for_customer" || ticket.status === "resolved") {
        await supabase
          .from("support_tickets")
          .update({ status: "open" })
          .eq("id", ticket.id);
      }

      console.log("Reply added to ticket:", ticketNumber);

      return new Response(
        JSON.stringify({ success: true, action: "reply_added", ticket_number: ticketNumber }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // This is a new ticket
    console.log("Creating new ticket");

    // Create the ticket with content
    const { data: newTicket, error: ticketCreateError } = await supabase
      .from("support_tickets")
      .insert({
        sender_email: senderEmail,
        sender_name: senderName || profile?.full_name,
        subject: emailData.subject || userMessages.noSubject,
        content: emailData.text || emailData.html || "",
        profile_id: profile?.id || null,
        organization_id: profile?.organization_id || null,
      })
      .select()
      .single();

    if (ticketCreateError) {
      console.error("Error creating ticket:", ticketCreateError);
      throw ticketCreateError;
    }

    console.log("Ticket created:", newTicket.ticket_number);

    // Log incoming email (new ticket)
    await supabase
      .from("email_logs")
      .insert({
        direction: "incoming",
        email_type: "new_ticket",
        from_email: senderEmail,
        from_name: senderName,
        to_email: toEmail,
        subject: emailData.subject,
        body_preview: (emailData.text || emailData.html || "").substring(0, 500),
        status: "received",
        ticket_id: newTicket.id,
        organization_id: profile?.organization_id,
        profile_id: profile?.id,
        metadata: {
          ticket_number: newTicket.ticket_number,
          language: userLang,
        }
      });

    // Get the email log id we just created
    const { data: newEmailLogData } = await supabase
      .from("email_logs")
      .select("id")
      .eq("ticket_id", newTicket.id)
      .eq("direction", "incoming")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    // Add the email content as the first message with channel='email'
    const { error: messageError } = await supabase
      .from("ticket_messages")
      .insert({
        ticket_id: newTicket.id,
        sender_type: "customer",
        sender_email: senderEmail,
        sender_name: senderName,
        message: emailData.text || emailData.html || "",
        channel: "email",
        email_log_id: newEmailLogData?.id || null,
      });

    if (messageError) {
      console.error("Error adding initial message:", messageError);
    }

    // Send auto-reply via Make webhook
    if (makeWebhookUrl) {
      try {
        const autoReplyHtml = buildAutoReplyHtml(userMessages, userLang, newTicket.ticket_number);
        const autoReplySubject = `${userMessages.autoReplySubjectPrefix} ${emailData.subject} [${newTicket.ticket_number}]`;
        const bodyPreview = userMessages.autoReplyPreview.replace('{ticketNumber}', newTicket.ticket_number);

        // Log outgoing auto-reply (pending)
        const { data: autoReplyLog } = await supabase
          .from("email_logs")
          .insert({
            direction: "outgoing",
            email_type: "ticket_auto_reply",
            from_email: "support@nordiscript.no",
            from_name: userMessages.autoReplyTeam,
            to_email: senderEmail,
            to_name: senderName,
            subject: autoReplySubject,
            body_preview: bodyPreview,
            status: "pending",
            ticket_id: newTicket.id,
            organization_id: profile?.organization_id,
            metadata: {
              ticket_number: newTicket.ticket_number,
              original_subject: emailData.subject,
              language: userLang,
            }
          })
          .select()
          .single();

        const makePayload = {
          type: "ticket_auto_reply",
          to: senderEmail,
          subject: autoReplySubject,
          html: autoReplyHtml,
          from_name: userMessages.autoReplyTeam,
          reply_to: "support@nordiscript.no",
          metadata: {
            ticket_id: newTicket.id,
            ticket_number: newTicket.ticket_number,
            sender_email: senderEmail,
            sender_name: senderName,
            original_subject: emailData.subject,
            language: userLang,
            sent_at: new Date().toISOString()
          }
        };

        console.log("Sending auto-reply via Make webhook:", { to: senderEmail, ticket: newTicket.ticket_number, language: userLang });

        const makeResponse = await fetch(makeWebhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(makePayload),
        });

        const makeResponseText = await makeResponse.text();
        console.log("Make webhook response:", makeResponse.status, makeResponseText);

        // Update auto-reply log with result
        if (autoReplyLog) {
          await supabase
            .from("email_logs")
            .update({
              status: makeResponse.ok ? "sent" : "failed",
              error_message: makeResponse.ok ? null : makeResponseText,
              webhook_response: { status: makeResponse.status, body: makeResponseText }
            })
            .eq("id", autoReplyLog.id);
        }

        if (!makeResponse.ok) {
          console.error("Make webhook failed:", makeResponseText);
        } else {
          console.log("Auto-reply sent successfully via Make");
        }
      } catch (emailError) {
        console.error("Failed to send auto-reply:", emailError);
        // Don't fail the whole request if email fails
      }
    } else {
      console.log("MAKE_WEBHOOK_URL not configured, skipping auto-reply");
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        action: "ticket_created", 
        ticket_number: newTicket.ticket_number 
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: unknown) {
    console.error("Error processing email:", error);
    const errorMessage = error instanceof Error ? error.message : t.unknownError;
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
