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
  missingToken: string;
  invalidOrExpiredInvite: string;
  inviteExpired: string;
  alreadyMember: string;
  emailMismatch: string;
  joinedTeam: string;
  unexpectedError: string;
  missingAuthorization: string;
  invalidAuthToken: string;
}

const messages: Record<SupportedLanguage, Messages> = {
  no: {
    missingToken: "Manglende invitasjonstoken",
    invalidOrExpiredInvite: "Ugyldig eller utløpt invitasjon",
    inviteExpired: "Denne invitasjonen har utløpt",
    alreadyMember: "Du er allerede medlem av dette teamet",
    emailMismatch: "Denne invitasjonen ble sendt til en annen e-postadresse",
    joinedTeam: "Du har nå blitt med i teamet!",
    unexpectedError: "En uventet feil oppstod",
    missingAuthorization: "Du må være logget inn for å akseptere invitasjonen",
    invalidAuthToken: "Ugyldig autentiseringstoken",
  },
  en: {
    missingToken: "Missing invitation token",
    invalidOrExpiredInvite: "Invalid or expired invitation",
    inviteExpired: "This invitation has expired",
    alreadyMember: "You are already a member of this team",
    emailMismatch: "This invitation was sent to a different email address",
    joinedTeam: "You have joined the team!",
    unexpectedError: "An unexpected error occurred",
    missingAuthorization: "You must be logged in to accept the invitation",
    invalidAuthToken: "Invalid authentication token",
  },
  sv: {
    missingToken: "Saknar inbjudningstoken",
    invalidOrExpiredInvite: "Ogiltig eller utgången inbjudan",
    inviteExpired: "Denna inbjudan har gått ut",
    alreadyMember: "Du är redan medlem i detta team",
    emailMismatch: "Denna inbjudan skickades till en annan e-postadress",
    joinedTeam: "Du har gått med i teamet!",
    unexpectedError: "Ett oväntat fel uppstod",
    missingAuthorization: "Du måste vara inloggad för att acceptera inbjudan",
    invalidAuthToken: "Ogiltig autentiseringstoken",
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

interface AcceptRequest {
  token: string;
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
    // Verify authentication - user must be logged in
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: t.missingAuthorization }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const authToken = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(authToken);
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: t.invalidAuthToken }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const { token }: AcceptRequest = await req.json();

    if (!token) {
      return new Response(
        JSON.stringify({ error: t.missingToken }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Find the invitation
    const { data: invite, error: inviteError } = await supabase
      .from("student_team_invites")
      .select("*, team:student_teams(id, name)")
      .eq("token", token)
      .single();

    if (inviteError || !invite) {
      return new Response(
        JSON.stringify({ error: t.invalidOrExpiredInvite }),
        { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Check status
    if (invite.status !== 'pending') {
      return new Response(
        JSON.stringify({ error: t.invalidOrExpiredInvite }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Check expiry
    if (new Date(invite.expires_at) < new Date()) {
      await supabase
        .from("student_team_invites")
        .update({ status: "expired" })
        .eq("id", invite.id);

      return new Response(
        JSON.stringify({ error: t.inviteExpired }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Get user's email
    const { data: userProfile } = await supabase
      .from("profiles")
      .select("email")
      .eq("user_id", user.id)
      .single();

    const userEmail = userProfile?.email || user.email;

    // Verify email matches (case-insensitive)
    if (invite.email.toLowerCase() !== userEmail?.toLowerCase()) {
      return new Response(
        JSON.stringify({ error: t.emailMismatch }),
        { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Check if already a member
    const { data: existingMember } = await supabase
      .from("student_team_members")
      .select("id")
      .eq("team_id", invite.team_id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (existingMember) {
      // Mark invite as accepted anyway
      await supabase
        .from("student_team_invites")
        .update({ status: "accepted" })
        .eq("id", invite.id);

      return new Response(
        JSON.stringify({ error: t.alreadyMember }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Add user as team member
    const { error: memberError } = await supabase
      .from("student_team_members")
      .insert({
        team_id: invite.team_id,
        user_id: user.id,
        role: 'member',
      });

    if (memberError) {
      console.error("Error adding team member:", memberError);
      throw memberError;
    }

    // Mark invite as accepted
    await supabase
      .from("student_team_invites")
      .update({ status: "accepted" })
      .eq("id", invite.id);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: t.joinedTeam,
        team: {
          id: invite.team_id,
          name: invite.team?.name || null,
        }
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : t.unexpectedError;
    console.error("Error in team-accept-invite function:", error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
