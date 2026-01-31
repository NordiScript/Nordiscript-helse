import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, accept-language",
};

const MAKE_WEBHOOK_URL = Deno.env.get("MAKE_WEBHOOK_URL") || "https://hook.eu1.make.com/t3ewxe4kqbcoes3xs4zxb7fh324vcjv";

// i18n messages for admin alerts
type SupportedLanguage = "no" | "en" | "sv";

interface AlertMessages {
  unknown: string;
  noSubject: string;
  bounced: string;
  failed: string;
  subject: (count: number, hours: number) => string;
  bodyPreview: (count: number) => string;
  emailTitle: string;
  summaryText: (count: number, hours: number) => string;
  tableHeaders: {
    type: string;
    recipient: string;
    subject: string;
    status: string;
    error: string;
    organization: string;
  };
  overviewTitle: string;
  moreEmails: (remaining: number) => string;
  viewAllLogs: string;
  autoSentNotice: string;
}

function getMessages(lang: SupportedLanguage): AlertMessages {
  const messages: Record<SupportedLanguage, AlertMessages> = {
    no: {
      unknown: "Ukjent",
      noSubject: "(Uten emne)",
      bounced: "Returnert",
      failed: "Feilet",
      subject: (count, hours) => `⚠️ E-postvarsel: ${count} feilede e-poster siste ${hours} timer`,
      bodyPreview: (count) => `Varslet om ${count} feilede e-poster`,
      emailTitle: "E-postvarsel",
      summaryText: (count, hours) => `${count} e-poster har feilet de siste ${hours} timene`,
      tableHeaders: {
        type: "Type",
        recipient: "Mottaker",
        subject: "Emne",
        status: "Status",
        error: "Feilmelding",
        organization: "Organisasjon",
      },
      overviewTitle: "Oversikt over feilede e-poster:",
      moreEmails: (remaining) => `... og ${remaining} flere feilede e-poster`,
      viewAllLogs: "Se alle e-postlogger →",
      autoSentNotice: "Dette varselet ble sendt automatisk fra NordiScript-systemet.",
    },
    en: {
      unknown: "Unknown",
      noSubject: "(No subject)",
      bounced: "Bounced",
      failed: "Failed",
      subject: (count, hours) => `⚠️ Email Alert: ${count} failed emails in the last ${hours} hours`,
      bodyPreview: (count) => `Alerted about ${count} failed emails`,
      emailTitle: "Email Alert",
      summaryText: (count, hours) => `${count} emails have failed in the last ${hours} hours`,
      tableHeaders: {
        type: "Type",
        recipient: "Recipient",
        subject: "Subject",
        status: "Status",
        error: "Error Message",
        organization: "Organization",
      },
      overviewTitle: "Overview of failed emails:",
      moreEmails: (remaining) => `... and ${remaining} more failed emails`,
      viewAllLogs: "View all email logs →",
      autoSentNotice: "This alert was sent automatically from the NordiScript system.",
    },
    sv: {
      unknown: "Okänd",
      noSubject: "(Inget ämne)",
      bounced: "Returnerad",
      failed: "Misslyckades",
      subject: (count, hours) => `⚠️ E-postvarning: ${count} misslyckade e-postmeddelanden senaste ${hours} timmarna`,
      bodyPreview: (count) => `Varnade om ${count} misslyckade e-postmeddelanden`,
      emailTitle: "E-postvarning",
      summaryText: (count, hours) => `${count} e-postmeddelanden har misslyckats de senaste ${hours} timmarna`,
      tableHeaders: {
        type: "Typ",
        recipient: "Mottagare",
        subject: "Ämne",
        status: "Status",
        error: "Felmeddelande",
        organization: "Organisation",
      },
      overviewTitle: "Översikt över misslyckade e-postmeddelanden:",
      moreEmails: (remaining) => `... och ${remaining} fler misslyckade e-postmeddelanden`,
      viewAllLogs: "Visa alla e-postloggar →",
      autoSentNotice: "Denna varning skickades automatiskt från NordiScript-systemet.",
    },
  };
  return messages[lang] || messages.no;
}

function detectLanguage(req: Request): SupportedLanguage {
  const acceptLang = req.headers.get("accept-language") || "";
  if (acceptLang.includes("sv")) return "sv";
  if (acceptLang.includes("en")) return "en";
  return "no";
}

interface FailedEmail {
  id: string;
  to_email: string;
  to_name: string | null;
  from_email: string;
  subject: string | null;
  email_type: string;
  status: string;
  error_message: string | null;
  created_at: string;
  organization_id: string | null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const lang = detectLanguage(req);
  const msg = getMessages(lang);

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get parameters from request or use defaults
    const body = await req.json().catch(() => ({}));
    const hoursToCheck = body.hours || 24;
    const threshold = body.threshold || 3;

    // Calculate the time range
    const fromDate = new Date();
    fromDate.setHours(fromDate.getHours() - hoursToCheck);

    console.log(`Checking for failed emails since ${fromDate.toISOString()}`);

    // Fetch failed/bounced emails
    const { data: failedEmails, error: fetchError } = await supabase
      .from("email_logs")
      .select(`
        id,
        to_email,
        to_name,
        from_email,
        subject,
        email_type,
        status,
        error_message,
        created_at,
        organization_id
      `)
      .in("status", ["failed", "bounced"])
      .gte("created_at", fromDate.toISOString())
      .order("created_at", { ascending: false });

    if (fetchError) {
      throw new Error(`Failed to fetch emails: ${fetchError.message}`);
    }

    const failedCount = failedEmails?.length || 0;
    console.log(`Found ${failedCount} failed emails in the last ${hoursToCheck} hours`);

    // Only send alert if threshold is exceeded
    if (failedCount >= threshold) {
      console.log(`Threshold (${threshold}) exceeded, sending alert to Make webhook`);

      // Fetch organization names for context
      const orgIds = [...new Set(failedEmails?.filter(e => e.organization_id).map(e => e.organization_id))];
      let orgNames: Record<string, string> = {};
      
      if (orgIds.length > 0) {
        const { data: orgs } = await supabase
          .from("organizations")
          .select("id, name")
          .in("id", orgIds);
        
        if (orgs) {
          orgNames = Object.fromEntries(orgs.map(o => [o.id, o.name]));
        }
      }

      // Prepare the alert payload for Make
      const alertPayload = {
        type: "admin_alert_failed_emails",
        data: {
          alert_level: failedCount >= 10 ? "critical" : failedCount >= 5 ? "warning" : "info",
          summary: {
            total_failed: failedCount,
            hours_checked: hoursToCheck,
            threshold: threshold,
            checked_at: new Date().toISOString(),
          },
          failed_emails: failedEmails?.slice(0, 10).map((email: FailedEmail) => ({
            id: email.id,
            to_email: email.to_email,
            to_name: email.to_name,
            from_email: email.from_email,
            subject: email.subject,
            email_type: email.email_type,
            status: email.status,
            error_message: email.error_message,
            created_at: email.created_at,
            organization_name: email.organization_id ? orgNames[email.organization_id] || msg.unknown : null,
          })),
          by_type: Object.entries(
            (failedEmails || []).reduce((acc: Record<string, number>, email: FailedEmail) => {
              acc[email.email_type] = (acc[email.email_type] || 0) + 1;
              return acc;
            }, {})
          ).map(([type, count]) => ({ type, count })),
          by_status: {
            failed: failedEmails?.filter((e: FailedEmail) => e.status === "failed").length || 0,
            bounced: failedEmails?.filter((e: FailedEmail) => e.status === "bounced").length || 0,
          },
        },
        to: "admin@nordiscript.no",
        subject: msg.subject(failedCount, hoursToCheck),
        html: generateAlertHtml(failedCount, hoursToCheck, failedEmails || [], orgNames, msg),
      };

      console.log("Sending alert payload to Make:", JSON.stringify(alertPayload, null, 2));

      // Send to Make webhook
      const webhookResponse = await fetch(MAKE_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(alertPayload),
      });

      const webhookResponseText = await webhookResponse.text();
      console.log("Make webhook response status:", webhookResponse.status);
      console.log("Make webhook response:", webhookResponseText);

      // Log this alert in email_logs for tracking
      await supabase.from("email_logs").insert({
        direction: "outgoing",
        email_type: "admin_alert",
        from_email: "system@nordiscript.no",
        to_email: "admin@nordiscript.no",
        subject: alertPayload.subject,
        body_preview: msg.bodyPreview(failedCount),
        status: webhookResponse.ok ? "sent" : "failed",
        error_message: webhookResponse.ok ? null : webhookResponseText,
        webhook_response: { status: webhookResponse.status, body: webhookResponseText },
        metadata: {
          failed_count: failedCount,
          hours_checked: hoursToCheck,
          alert_level: alertPayload.data.alert_level,
          language: lang,
        },
      });

      return new Response(
        JSON.stringify({
          success: true,
          alert_sent: true,
          failed_count: failedCount,
          threshold: threshold,
          webhook_status: webhookResponse.status,
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // No alert needed
    return new Response(
      JSON.stringify({
        success: true,
        alert_sent: false,
        failed_count: failedCount,
        threshold: threshold,
        message: `Found ${failedCount} failed emails, below threshold of ${threshold}`,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error checking failed emails:", error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
});

function generateAlertHtml(
  failedCount: number,
  hoursChecked: number,
  failedEmails: FailedEmail[],
  orgNames: Record<string, string>,
  msg: AlertMessages
): string {
  const emailRows = failedEmails.slice(0, 10).map((email) => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #eee;">${email.email_type}</td>
      <td style="padding: 8px; border-bottom: 1px solid #eee;">${email.to_email}</td>
      <td style="padding: 8px; border-bottom: 1px solid #eee;">${email.subject || msg.noSubject}</td>
      <td style="padding: 8px; border-bottom: 1px solid #eee;">
        <span style="color: ${email.status === 'bounced' ? '#f59e0b' : '#ef4444'}; font-weight: 500;">
          ${email.status === 'bounced' ? msg.bounced : msg.failed}
        </span>
      </td>
      <td style="padding: 8px; border-bottom: 1px solid #eee; font-size: 12px; color: #666;">
        ${email.error_message || "-"}
      </td>
      <td style="padding: 8px; border-bottom: 1px solid #eee; font-size: 12px;">
        ${email.organization_id ? orgNames[email.organization_id] || msg.unknown : "-"}
      </td>
    </tr>
  `).join("");

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${msg.emailTitle}</title>
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 20px; background-color: #f9fafb;">
      <div style="max-width: 800px; margin: 0 auto; background: white; border-radius: 8px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
        <h1 style="color: #ef4444; margin-top: 0;">⚠️ ${msg.emailTitle}</h1>
        
        <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 16px; margin-bottom: 20px;">
          <p style="margin: 0; font-size: 18px; font-weight: 600; color: #991b1b;">
            ${msg.summaryText(failedCount, hoursChecked)}
          </p>
        </div>

        <h2 style="font-size: 16px; color: #374151; margin-bottom: 12px;">${msg.overviewTitle}</h2>
        
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <thead>
            <tr style="background: #f3f4f6;">
              <th style="padding: 10px; text-align: left; border-bottom: 2px solid #e5e7eb;">${msg.tableHeaders.type}</th>
              <th style="padding: 10px; text-align: left; border-bottom: 2px solid #e5e7eb;">${msg.tableHeaders.recipient}</th>
              <th style="padding: 10px; text-align: left; border-bottom: 2px solid #e5e7eb;">${msg.tableHeaders.subject}</th>
              <th style="padding: 10px; text-align: left; border-bottom: 2px solid #e5e7eb;">${msg.tableHeaders.status}</th>
              <th style="padding: 10px; text-align: left; border-bottom: 2px solid #e5e7eb;">${msg.tableHeaders.error}</th>
              <th style="padding: 10px; text-align: left; border-bottom: 2px solid #e5e7eb;">${msg.tableHeaders.organization}</th>
            </tr>
          </thead>
          <tbody>
            ${emailRows}
          </tbody>
        </table>

        ${failedCount > 10 ? `<p style="margin-top: 12px; color: #6b7280; font-size: 14px;">${msg.moreEmails(failedCount - 10)}</p>` : ""}

        <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e5e7eb;">
          <a href="https://nordiscript.lovable.app/superadmin/email-logs" 
             style="display: inline-block; background: #3b82f6; color: white; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: 500;">
            ${msg.viewAllLogs}
          </a>
        </div>

        <p style="margin-top: 24px; color: #9ca3af; font-size: 12px;">
          ${msg.autoSentNotice}
        </p>
      </div>
    </body>
    </html>
  `;
}
