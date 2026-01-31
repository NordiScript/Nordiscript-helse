import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, accept-language",
};

// i18n types and messages
type SupportedLanguage = 'no' | 'en' | 'sv';

interface Messages {
  emailServiceNotConfigured: string;
  missingAuthorization: string;
  invalidToken: string;
  missingRequiredFields: string;
  teamNotFound: string;
  notTeamAdmin: string;
  alreadyMember: string;
  alreadyInvited: string;
  invitationSent: string;
  unexpectedError: string;
  emailSubject: (teamName: string) => string;
  emailGreeting: (email: string) => string;
  emailInvitedBy: (inviterName: string, teamName: string) => string;
  emailDescription: string;
  emailCta: string;
  emailLinkFallback: string;
  emailFooter: string;
  emailBodyPreview: (teamName: string) => string;
}

const messages: Record<SupportedLanguage, Messages> = {
  no: {
    emailServiceNotConfigured: "E-posttjenesten er ikke konfigurert.",
    missingAuthorization: "Manglende autorisasjon",
    invalidToken: "Ugyldig token",
    missingRequiredFields: "Manglende påkrevde felt (team_id, email)",
    teamNotFound: "Team ikke funnet",
    notTeamAdmin: "Du må være admin for å invitere medlemmer",
    alreadyMember: "Denne personen er allerede medlem av teamet",
    alreadyInvited: "En invitasjon er allerede sendt til denne e-postadressen",
    invitationSent: "Invitasjon sendt",
    unexpectedError: "En uventet feil oppstod",
    emailSubject: (teamName) => `Du er invitert til studieteamet "${teamName}"`,
    emailGreeting: (email) => `Hei! 👋`,
    emailInvitedBy: (inviterName, teamName) => `<strong>${inviterName}</strong> har invitert deg til å bli med i studieteamet <strong>"${teamName}"</strong> på Nordiscript.`,
    emailDescription: "I studieteamet kan dere dele notater, chatte sammen, og samarbeide om studiene.",
    emailCta: "Aksepter invitasjon",
    emailLinkFallback: "Hvis knappen ikke fungerer, kan du kopiere og lime inn denne lenken:",
    emailFooter: "Denne e-posten ble sendt fra Nordiscript. Hvis du ikke forventet denne invitasjonen, kan du ignorere den.",
    emailBodyPreview: (teamName) => `Invitasjon til studieteamet "${teamName}"`,
  },
  en: {
    emailServiceNotConfigured: "Email service is not configured.",
    missingAuthorization: "Missing authorization",
    invalidToken: "Invalid token",
    missingRequiredFields: "Missing required fields (team_id, email)",
    teamNotFound: "Team not found",
    notTeamAdmin: "You must be an admin to invite members",
    alreadyMember: "This person is already a member of the team",
    alreadyInvited: "An invitation has already been sent to this email",
    invitationSent: "Invitation sent",
    unexpectedError: "An unexpected error occurred",
    emailSubject: (teamName) => `You're invited to the study team "${teamName}"`,
    emailGreeting: (email) => `Hi! 👋`,
    emailInvitedBy: (inviterName, teamName) => `<strong>${inviterName}</strong> has invited you to join the study team <strong>"${teamName}"</strong> on Nordiscript.`,
    emailDescription: "In the study team, you can share notes, chat together, and collaborate on your studies.",
    emailCta: "Accept invitation",
    emailLinkFallback: "If the button doesn't work, copy and paste this link:",
    emailFooter: "This email was sent from Nordiscript. If you didn't expect this invitation, you can ignore it.",
    emailBodyPreview: (teamName) => `Invitation to the study team "${teamName}"`,
  },
  sv: {
    emailServiceNotConfigured: "E-posttjänsten är inte konfigurerad.",
    missingAuthorization: "Saknar auktorisering",
    invalidToken: "Ogiltig token",
    missingRequiredFields: "Saknar obligatoriska fält (team_id, email)",
    teamNotFound: "Team hittades inte",
    notTeamAdmin: "Du måste vara admin för att bjuda in medlemmar",
    alreadyMember: "Denna person är redan medlem i teamet",
    alreadyInvited: "En inbjudan har redan skickats till denna e-postadress",
    invitationSent: "Inbjudan skickad",
    unexpectedError: "Ett oväntat fel uppstod",
    emailSubject: (teamName) => `Du är inbjuden till studieteamet "${teamName}"`,
    emailGreeting: (email) => `Hej! 👋`,
    emailInvitedBy: (inviterName, teamName) => `<strong>${inviterName}</strong> har bjudit in dig att gå med i studieteamet <strong>"${teamName}"</strong> på Nordiscript.`,
    emailDescription: "I studieteamet kan ni dela anteckningar, chatta tillsammans och samarbeta om studierna.",
    emailCta: "Acceptera inbjudan",
    emailLinkFallback: "Om knappen inte fungerar, kopiera och klistra in denna länk:",
    emailFooter: "Detta e-postmeddelande skickades från Nordiscript. Om du inte förväntade dig denna inbjudan kan du ignorera den.",
    emailBodyPreview: (teamName) => `Inbjudan till studieteamet "${teamName}"`,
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

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

interface InviteRequest {
  team_id: string;
  email: string;
}

function buildEmailHtml(
  t: Messages, 
  inviterName: string, 
  teamName: string, 
  acceptLink: string
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #1a365d 0%, #2d3748 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
        <h1 style="color: #fff; margin: 0; font-size: 24px;">📚 Studieteam</h1>
      </div>
      
      <div style="background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
        <h2 style="color: #1e293b; margin-top: 0;">${t.emailGreeting("")}</h2>
        
        <p>${t.emailInvitedBy(escapeHtml(inviterName), escapeHtml(teamName))}</p>
        
        <p>${t.emailDescription}</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${acceptLink}" style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: #fff; padding: 14px 28px; border-radius: 8px; text-decoration: none; display: inline-block; font-weight: 600; font-size: 16px;">
            ${t.emailCta}
          </a>
        </div>
        
        <p style="color: #6b7280; font-size: 14px;">${t.emailLinkFallback}</p>
        <p style="color: #3b82f6; font-size: 14px; word-break: break-all;">${escapeHtml(acceptLink)}</p>
        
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
        JSON.stringify({ error: t.emailServiceNotConfigured, code: "MAKE_NOT_CONFIGURED" }),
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

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: t.invalidToken }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const { team_id, email }: InviteRequest = await req.json();

    if (!team_id || !email) {
      return new Response(
        JSON.stringify({ error: t.missingRequiredFields }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Verify team exists and user is admin
    const { data: team, error: teamError } = await supabase
      .from("student_teams")
      .select("id, name")
      .eq("id", team_id)
      .single();

    if (teamError || !team) {
      return new Response(
        JSON.stringify({ error: t.teamNotFound }),
        { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Check if user is admin
    const { data: membership } = await supabase
      .from("student_team_members")
      .select("role")
      .eq("team_id", team_id)
      .eq("user_id", user.id)
      .single();

    if (!membership || membership.role !== 'admin') {
      return new Response(
        JSON.stringify({ error: t.notTeamAdmin }),
        { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Check if email is already a member
    const { data: existingUser } = await supabase
      .from("profiles")
      .select("user_id")
      .eq("email", email)
      .maybeSingle();

    if (existingUser?.user_id) {
      const { data: existingMember } = await supabase
        .from("student_team_members")
        .select("id")
        .eq("team_id", team_id)
        .eq("user_id", existingUser.user_id)
        .maybeSingle();

      if (existingMember) {
        return new Response(
          JSON.stringify({ error: t.alreadyMember }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }
    }

    // Check for existing invite (any status)
    const { data: existingInvite } = await supabase
      .from("student_team_invites")
      .select("id, status, token")
      .eq("team_id", team_id)
      .eq("email", email)
      .maybeSingle();

    let invite;

    if (existingInvite) {
      if (existingInvite.status === "pending") {
        return new Response(
          JSON.stringify({ error: t.alreadyInvited }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }
      
      // Reactivate expired/accepted invite with new token and expiry
      const newToken = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);
      
      const { data: updatedInvite, error: updateError } = await supabase
        .from("student_team_invites")
        .update({
          status: "pending",
          token: newToken,
          expires_at: expiresAt.toISOString(),
          invited_by: user.id,
        })
        .eq("id", existingInvite.id)
        .select()
        .single();

      if (updateError) {
        console.error("Error updating invite:", updateError);
        throw updateError;
      }
      invite = updatedInvite;
    } else {
      // Create new invitation
      const { data: newInvite, error: inviteError } = await supabase
        .from("student_team_invites")
        .insert({
          team_id: team_id,
          email: email,
          invited_by: user.id,
        })
        .select()
        .single();

      if (inviteError) {
        console.error("Error creating invite:", inviteError);
        throw inviteError;
      }
      invite = newInvite;
    }

    // Get inviter info
    const { data: inviterProfile } = await supabase
      .from("profiles")
      .select("full_name, email")
      .eq("user_id", user.id)
      .single();

    const inviterName = inviterProfile?.full_name || inviterProfile?.email || "En medstudent";

    // Build accept link
    const appUrl = req.headers.get("origin") || "https://nordiscript.no";
    const acceptLink = `${appUrl}/team-invite?token=${invite.token}`;

    // Build email HTML
    const emailHtml = buildEmailHtml(t, inviterName, team.name, acceptLink);
    const emailSubject = t.emailSubject(team.name);

    // Create email log
    const { data: emailLog } = await supabase
      .from("email_logs")
      .insert({
        direction: "outgoing",
        email_type: "team_invitation",
        from_email: inviterProfile?.email || "noreply@nordiscript.no",
        from_name: inviterName,
        to_email: email,
        subject: emailSubject,
        body_preview: t.emailBodyPreview(team.name),
        status: "pending",
        metadata: {
          team_id: team_id,
          team_name: team.name,
          invite_token: invite.token,
          language: getLanguageCode(req),
        }
      })
      .select()
      .single();

    // Send via Make webhook
    const makePayload = {
      type: "team_invitation",
      to: email,
      subject: emailSubject,
      html: emailHtml,
      from_name: "Nordiscript Studieteam",
      reply_to: inviterProfile?.email || "support@nordiscript.no",
      metadata: {
        team_id: team_id,
        team_name: team.name,
        inviter_name: inviterName,
        invite_token: invite.token,
        accept_link: acceptLink,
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

    // Update email log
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
      // Mark invite as failed but don't delete it
      await supabase
        .from("student_team_invites")
        .update({ status: "expired" })
        .eq("id", invite.id);
      
      throw new Error(`Make webhook failed: ${makeResponseText}`);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: t.invitationSent,
        invite_id: invite.id 
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : t.unexpectedError;
    console.error("Error in team-invite function:", error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
