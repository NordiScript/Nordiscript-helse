import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { escapeHtml } from "../_shared/html-utils.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, accept-language",
};

// Inline i18n to avoid import issues with Deno deploy
type SupportedLanguage = 'no' | 'en' | 'sv';

interface Messages {
  // Error messages
  emailServiceNotConfigured: string;
  missingAuthorization: string;
  invalidToken: string;
  missingRequiredFields: string;
  userAlreadyMember: string;
  invitationSent: string;
  unexpectedError: string;
  // Email template
  emailSubject: (orgName: string) => string;
  emailGreeting: (name: string) => string;
  emailInvitedBy: (inviterName: string, orgName: string) => string;
  emailYourRole: string;
  emailDescription: string;
  emailCta: string;
  emailLinkFallback: string;
  emailFooter: string;
  emailBodyPreview: (orgName: string, role: string) => string;
  roleNotSpecified: string;
}

const messages: Record<SupportedLanguage, Messages> = {
  no: {
    emailServiceNotConfigured: "E-posttjenesten er ikke konfigurert.",
    missingAuthorization: "Manglende autorisasjon",
    invalidToken: "Ugyldig token",
    missingRequiredFields: "Manglende påkrevde felt",
    userAlreadyMember: "Brukeren er allerede medlem av denne organisasjonen",
    invitationSent: "Invitasjon sendt",
    unexpectedError: "En uventet feil oppstod",
    emailSubject: (orgName) => `Du er invitert til ${escapeHtml(orgName)} på Nordiscript`,
    emailGreeting: (name) => `Hei ${escapeHtml(name)}! 👋`,
    emailInvitedBy: (inviterName, orgName) => `Du har blitt invitert av <strong>${escapeHtml(inviterName)}</strong> til å bli med i <strong>${escapeHtml(orgName)}</strong> på Nordiscript.`,
    emailYourRole: "Din rolle:",
    emailDescription: "Nordiscript er en AI-drevet løsning for medisinsk dokumentasjon som hjelper helsepersonell med å automatisere journalføring og pasientdokumentasjon.",
    emailCta: "Aksepter invitasjon",
    emailLinkFallback: "Hvis knappen ikke fungerer, kan du kopiere og lime inn denne lenken i nettleseren din:",
    emailFooter: "Denne e-posten ble sendt fra Nordiscript. Hvis du ikke forventet denne invitasjonen, kan du trygt ignorere den.",
    emailBodyPreview: (orgName, role) => `Invitasjon til ${escapeHtml(orgName)}. Rolle: ${escapeHtml(role)}`,
    roleNotSpecified: "Ikke spesifisert",
  },
  en: {
    emailServiceNotConfigured: "Email service is not configured.",
    missingAuthorization: "Missing authorization",
    invalidToken: "Invalid token",
    missingRequiredFields: "Missing required fields",
    userAlreadyMember: "User is already a member of this organization",
    invitationSent: "Invitation sent",
    unexpectedError: "An unexpected error occurred",
    emailSubject: (orgName) => `You are invited to ${escapeHtml(orgName)} on Nordiscript`,
    emailGreeting: (name) => `Hi ${escapeHtml(name)}! 👋`,
    emailInvitedBy: (inviterName, orgName) => `You have been invited by <strong>${escapeHtml(inviterName)}</strong> to join <strong>${escapeHtml(orgName)}</strong> on Nordiscript.`,
    emailYourRole: "Your role:",
    emailDescription: "Nordiscript is an AI-powered solution for medical documentation that helps healthcare professionals automate clinical notes and patient documentation.",
    emailCta: "Accept invitation",
    emailLinkFallback: "If the button doesn't work, you can copy and paste this link into your browser:",
    emailFooter: "This email was sent from Nordiscript. If you did not expect this invitation, you can safely ignore it.",
    emailBodyPreview: (orgName, role) => `Invitation to ${escapeHtml(orgName)}. Role: ${escapeHtml(role)}`,
    roleNotSpecified: "Not specified",
  },
  sv: {
    emailServiceNotConfigured: "E-posttjänsten är inte konfigurerad.",
    missingAuthorization: "Saknar auktorisering",
    invalidToken: "Ogiltig token",
    missingRequiredFields: "Saknar obligatoriska fält",
    userAlreadyMember: "Användaren är redan medlem i denna organisation",
    invitationSent: "Inbjudan skickad",
    unexpectedError: "Ett oväntat fel uppstod",
    emailSubject: (orgName) => `Du är inbjuden till ${escapeHtml(orgName)} på Nordiscript`,
    emailGreeting: (name) => `Hej ${escapeHtml(name)}! 👋`,
    emailInvitedBy: (inviterName, orgName) => `Du har blivit inbjuden av <strong>${escapeHtml(inviterName)}</strong> att gå med i <strong>${escapeHtml(orgName)}</strong> på Nordiscript.`,
    emailYourRole: "Din roll:",
    emailDescription: "Nordiscript är en AI-driven lösning för medicinsk dokumentation som hjälper vårdpersonal att automatisera journalföring och patientdokumentation.",
    emailCta: "Acceptera inbjudan",
    emailLinkFallback: "Om knappen inte fungerar kan du kopiera och klistra in denna länk i din webbläsare:",
    emailFooter: "Detta e-postmeddelande skickades från Nordiscript. Om du inte förväntade dig denna inbjudan kan du ignorera den.",
    emailBodyPreview: (orgName, role) => `Inbjudan till ${escapeHtml(orgName)}. Roll: ${escapeHtml(role)}`,
    roleNotSpecified: "Ej specificerad",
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

interface InvitationRequest {
  email: string;
  full_name: string;
  organization_id: string;
  organization_name: string;
  inviter_name: string;
  job_title?: string;
}

function buildEmailHtml(t: Messages, full_name: string, inviter_name: string, organization_name: string, job_title: string | undefined, signupLink: string): string {
  // Escape user-provided content (signupLink is already URL-encoded)
  const safeJobTitle = escapeHtml(job_title);
  const safeSignupLink = escapeHtml(signupLink);
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
        <h1 style="color: #fff; margin: 0; font-size: 24px;">Nordiscript</h1>
      </div>
      
      <div style="background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
        <h2 style="color: #1e293b; margin-top: 0;">${t.emailGreeting(full_name)}</h2>
        
        <p>${t.emailInvitedBy(inviter_name, organization_name)}</p>
        
        ${job_title ? `<p>${t.emailYourRole} <strong>${safeJobTitle}</strong></p>` : ''}
        
        <p>${t.emailDescription}</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${signupLink}" style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: #fff; padding: 14px 28px; border-radius: 8px; text-decoration: none; display: inline-block; font-weight: 600; font-size: 16px;">
            ${t.emailCta}
          </a>
        </div>
        
        <p style="color: #6b7280; font-size: 14px;">${t.emailLinkFallback}</p>
        <p style="color: #3b82f6; font-size: 14px; word-break: break-all;">${safeSignupLink}</p>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        
        <p style="color: #6b7280; font-size: 12px; margin-bottom: 0;">
          ${t.emailFooter}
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
        {
          status: 503,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Verify authentication
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: t.missingAuthorization }),
        {
          status: 401,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Verify the user token
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: t.invalidToken }),
        {
          status: 401,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    const { 
      email, 
      full_name, 
      organization_id, 
      organization_name, 
      inviter_name,
      job_title 
    }: InvitationRequest = await req.json();

    // Validate required fields
    if (!email || !full_name || !organization_id || !organization_name) {
      return new Response(
        JSON.stringify({ error: t.missingRequiredFields }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Get inviter profile
    const { data: inviterProfile } = await supabase
      .from("profiles")
      .select("id, email")
      .eq("user_id", user.id)
      .single();

    // Check if user already exists with this email
    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("id, email, organization_id")
      .eq("email", email)
      .maybeSingle();

    if (existingProfile) {
      if (existingProfile.organization_id === organization_id) {
        return new Response(
          JSON.stringify({ error: t.userAlreadyMember }),
          {
            status: 400,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          }
        );
      }
    }

    // Generate a signup link
    const appUrl = req.headers.get("origin") || "https://nordiscript.no";
    const signupLink = `${appUrl}/auth?invite=true&org=${organization_id}&email=${encodeURIComponent(email)}`;

    // Build email HTML with i18n and XSS protection
    const emailHtml = buildEmailHtml(t, full_name, inviter_name, organization_name, job_title, signupLink);
    const emailSubject = t.emailSubject(organization_name);

    // Create email log entry (pending)
    const { data: emailLog, error: logError } = await supabase
      .from("email_logs")
      .insert({
        direction: "outgoing",
        email_type: "invitation",
        from_email: inviterProfile?.email || "noreply@nordiscript.no",
        from_name: inviter_name,
        to_email: email,
        to_name: full_name,
        subject: emailSubject,
        body_preview: t.emailBodyPreview(organization_name, job_title || t.roleNotSpecified),
        status: "pending",
        organization_id: organization_id,
        profile_id: inviterProfile?.id,
        metadata: {
          organization_name: organization_name,
          job_title: job_title || null,
          signup_link: signupLink,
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
      type: "invitation",
      to: email,
      subject: emailSubject,
      html: emailHtml,
      from_name: "Nordiscript",
      reply_to: "support@nordiscript.no",
      metadata: {
        invitee_email: email,
        invitee_name: full_name,
        inviter_name: inviter_name,
        organization_id: organization_id,
        organization_name: organization_name,
        job_title: job_title || null,
        signup_link: signupLink,
        language: getLanguageCode(req),
        sent_at: new Date().toISOString()
      }
    };

    console.log("Sending invitation email via Make webhook:", { to: email, organization: organization_name, language: getLanguageCode(req) });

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

    // Create a pending profile entry for the invited user
    const { error: profileError } = await supabase
      .from("profiles")
      .insert({
        email: email,
        full_name: full_name,
        organization_id: organization_id,
        job_title: job_title || null,
        is_verified: false,
      });

    if (profileError) {
      console.error("Error creating profile:", profileError);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: t.invitationSent,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in send-invitation function:", error);
    return new Response(
      JSON.stringify({ error: error.message || t.unexpectedError }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
