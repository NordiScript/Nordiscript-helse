import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, accept-language",
};

// Inline i18n for email messages
type SupportedLanguage = 'no' | 'en' | 'sv';

interface Messages {
  // Error messages
  orgFetchError: string;
  profileFetchError: string;
  // Email content
  emailSubject: string;
  emailHeader: string;
  emailGreeting: string;
  emailConfirmation: string;
  invoiceDetailsTitle: string;
  labelCustomer: string;
  labelCustomerNumber: string;
  labelProduct: string;
  productName: string;
  labelActivated: string;
  labelActivatedBy: string;
  labelMonthlyAddition: string;
  billingNotice: string;
  includedTitle: string;
  includedItem1: string;
  includedItem2: string;
  includedItem3: string;
  emailQuestion: string;
  emailSignOff: string;
  bodyPreview: string;
}

const messages: Record<SupportedLanguage, Messages> = {
  no: {
    orgFetchError: "Kunne ikke hente organisasjonsinformasjon",
    profileFetchError: "Kunne ikke hente brukerinformasjon",
    emailSubject: "Bekreftelse: Språkpakke aktivert for {orgName}",
    emailHeader: "🌍 Språkpakke aktivert",
    emailGreeting: "Hei {name},",
    emailConfirmation: "Vi bekrefter herved at språkpakken er aktivert for <strong>{orgName}</strong>.",
    invoiceDetailsTitle: "Fakturadetaljer",
    labelCustomer: "Kunde:",
    labelCustomerNumber: "Kundenummer:",
    labelProduct: "Produkt:",
    productName: "Språkpakke for pasientoppsummeringer",
    labelActivated: "Aktivert:",
    labelActivatedBy: "Aktivert av:",
    labelMonthlyAddition: "Månedlig tillegg:",
    billingNotice: "📋 Fakturering: Beløpet vil bli lagt til på neste ordinære faktura. Språkpakken fornyes automatisk sammen med hovedabonnementet.",
    includedTitle: "Dette er nå inkludert:",
    includedItem1: "✅ Pasientoppsummeringer på 12 språk",
    includedItem2: "✅ Automatisk oversettelse ved konsultasjon",
    includedItem3: "✅ Tilgang for hele organisasjonen",
    emailQuestion: "Har du spørsmål? Kontakt oss på",
    emailSignOff: "Med vennlig hilsen,",
    bodyPreview: "Språkpakke aktivert for {orgName}. Månedlig tillegg: {price} kr/mnd",
  },
  en: {
    orgFetchError: "Could not retrieve organization information",
    profileFetchError: "Could not retrieve user information",
    emailSubject: "Confirmation: Language package activated for {orgName}",
    emailHeader: "🌍 Language Package Activated",
    emailGreeting: "Hi {name},",
    emailConfirmation: "We hereby confirm that the language package has been activated for <strong>{orgName}</strong>.",
    invoiceDetailsTitle: "Invoice Details",
    labelCustomer: "Customer:",
    labelCustomerNumber: "Customer number:",
    labelProduct: "Product:",
    productName: "Language package for patient summaries",
    labelActivated: "Activated:",
    labelActivatedBy: "Activated by:",
    labelMonthlyAddition: "Monthly addition:",
    billingNotice: "📋 Billing: The amount will be added to your next regular invoice. The language package renews automatically with your main subscription.",
    includedTitle: "This is now included:",
    includedItem1: "✅ Patient summaries in 12 languages",
    includedItem2: "✅ Automatic translation during consultations",
    includedItem3: "✅ Access for the entire organization",
    emailQuestion: "Have questions? Contact us at",
    emailSignOff: "Best regards,",
    bodyPreview: "Language package activated for {orgName}. Monthly addition: {price} NOK/month",
  },
  sv: {
    orgFetchError: "Kunde inte hämta organisationsinformation",
    profileFetchError: "Kunde inte hämta användarinformation",
    emailSubject: "Bekräftelse: Språkpaket aktiverat för {orgName}",
    emailHeader: "🌍 Språkpaket aktiverat",
    emailGreeting: "Hej {name},",
    emailConfirmation: "Vi bekräftar härmed att språkpaketet har aktiverats för <strong>{orgName}</strong>.",
    invoiceDetailsTitle: "Fakturadetaljer",
    labelCustomer: "Kund:",
    labelCustomerNumber: "Kundnummer:",
    labelProduct: "Produkt:",
    productName: "Språkpaket för patientsammanfattningar",
    labelActivated: "Aktiverat:",
    labelActivatedBy: "Aktiverat av:",
    labelMonthlyAddition: "Månatligt tillägg:",
    billingNotice: "📋 Fakturering: Beloppet läggs till på nästa ordinarie faktura. Språkpaketet förnyas automatiskt tillsammans med huvudprenumerationen.",
    includedTitle: "Detta ingår nu:",
    includedItem1: "✅ Patientsammanfattningar på 12 språk",
    includedItem2: "✅ Automatisk översättning vid konsultation",
    includedItem3: "✅ Tillgång för hela organisationen",
    emailQuestion: "Har du frågor? Kontakta oss på",
    emailSignOff: "Med vänlig hälsning,",
    bodyPreview: "Språkpaket aktiverat för {orgName}. Månatligt tillägg: {price} kr/mån",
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

function getLocale(langCode: SupportedLanguage): string {
  switch (langCode) {
    case 'en': return 'en-GB';
    case 'sv': return 'sv-SE';
    default: return 'nb-NO';
  }
}

function getCurrencyFormat(langCode: SupportedLanguage, price: number): string {
  switch (langCode) {
    case 'en': return `${price.toLocaleString('en-GB')} NOK/month`;
    case 'sv': return `${price.toLocaleString('sv-SE')} kr/mån`;
    default: return `${price.toLocaleString('nb-NO')} kr/mnd`;
  }
}

interface ConfirmationRequest {
  organizationId: string;
  profileId: string;
  price: number;
}

function buildEmailHtml(
  t: Messages,
  langCode: SupportedLanguage,
  organization: { name: string; customer_number: string | null },
  profile: { full_name: string | null; email: string | null },
  price: number,
  activationDate: string
): string {
  const priceFormatted = getCurrencyFormat(langCode, price);
  const customerName = profile.full_name || (langCode === 'en' ? 'customer' : langCode === 'sv' ? 'kund' : 'kunde');
  
  return `
    <!DOCTYPE html>
    <html lang="${langCode}">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 24px;">${t.emailHeader}</h1>
      </div>
      
      <div style="background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
        <p style="font-size: 16px; margin-bottom: 20px;">
          ${t.emailGreeting.replace('{name}', customerName)}
        </p>
        
        <p style="font-size: 16px; margin-bottom: 20px;">
          ${t.emailConfirmation.replace('{orgName}', organization.name)}
        </p>
        
        <div style="background: white; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 25px 0;">
          <h2 style="font-size: 16px; color: #6366f1; margin: 0 0 15px 0; border-bottom: 1px solid #e5e7eb; padding-bottom: 10px;">
            ${t.invoiceDetailsTitle}
          </h2>
          <table style="width: 100%; font-size: 14px;">
            <tr>
              <td style="padding: 8px 0; color: #666;">${t.labelCustomer}</td>
              <td style="padding: 8px 0; text-align: right; font-weight: 500;">${organization.name}</td>
            </tr>
            ${organization.customer_number ? `
            <tr>
              <td style="padding: 8px 0; color: #666;">${t.labelCustomerNumber}</td>
              <td style="padding: 8px 0; text-align: right; font-weight: 500;">${organization.customer_number}</td>
            </tr>
            ` : ""}
            <tr>
              <td style="padding: 8px 0; color: #666;">${t.labelProduct}</td>
              <td style="padding: 8px 0; text-align: right; font-weight: 500;">${t.productName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666;">${t.labelActivated}</td>
              <td style="padding: 8px 0; text-align: right; font-weight: 500;">${activationDate}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666;">${t.labelActivatedBy}</td>
              <td style="padding: 8px 0; text-align: right; font-weight: 500;">${profile.full_name || profile.email}</td>
            </tr>
            <tr style="border-top: 2px solid #e5e7eb;">
              <td style="padding: 15px 0 8px 0; color: #333; font-weight: 600;">${t.labelMonthlyAddition}</td>
              <td style="padding: 15px 0 8px 0; text-align: right; font-weight: 700; font-size: 18px; color: #6366f1;">
                ${priceFormatted}
              </td>
            </tr>
          </table>
        </div>
        
        <div style="background: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 15px; margin: 25px 0;">
          <p style="margin: 0; font-size: 14px; color: #92400e;">
            <strong>${t.billingNotice}</strong>
          </p>
        </div>
        
        <div style="margin-top: 25px;">
          <h3 style="font-size: 14px; color: #333; margin-bottom: 10px;">${t.includedTitle}</h3>
          <ul style="font-size: 14px; color: #666; padding-left: 20px;">
            <li style="margin-bottom: 8px;">${t.includedItem1}</li>
            <li style="margin-bottom: 8px;">${t.includedItem2}</li>
            <li style="margin-bottom: 8px;">${t.includedItem3}</li>
          </ul>
        </div>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        
        <p style="font-size: 14px; color: #666; margin-bottom: 10px;">
          ${t.emailQuestion} <a href="mailto:support@nordiscript.no" style="color: #6366f1;">support@nordiscript.no</a>
        </p>
        
        <p style="font-size: 14px; color: #666; margin: 0;">
          ${t.emailSignOff}<br>
          <strong>NordiScript</strong>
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
  const langCode = getLanguageCode(req);

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    const makeWebhookUrl = Deno.env.get("MAKE_WEBHOOK_URL");
    if (!makeWebhookUrl) {
      console.log("MAKE_WEBHOOK_URL not configured, skipping email");
      return new Response(
        JSON.stringify({ success: true, skipped: true, message: "Email sending not configured" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const { organizationId, profileId, price }: ConfirmationRequest = await req.json();

    console.log("Sending language package confirmation for:", { organizationId, profileId, price, language: langCode });

    // Fetch organization details
    const { data: organization, error: orgError } = await supabase
      .from("organizations")
      .select("name, invoice_email, billing_address, customer_number")
      .eq("id", organizationId)
      .single();

    if (orgError) {
      console.error("Error fetching organization:", orgError);
      throw new Error(t.orgFetchError);
    }

    // Fetch user profile
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .eq("id", profileId)
      .single();

    if (profileError) {
      console.error("Error fetching profile:", profileError);
      throw new Error(t.profileFetchError);
    }

    const recipientEmail = organization.invoice_email || profile.email;
    if (!recipientEmail) {
      console.log("No email address found for recipient");
      return new Response(
        JSON.stringify({ success: true, skipped: true, message: "No email address found" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const locale = getLocale(langCode);
    const activationDate = new Date().toLocaleDateString(locale, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const emailHtml = buildEmailHtml(t, langCode, organization, profile, price, activationDate);
    const emailSubject = t.emailSubject.replace('{orgName}', organization.name);
    const bodyPreview = t.bodyPreview.replace('{orgName}', organization.name).replace('{price}', price.toString());

    // Create email log entry (pending)
    const { data: emailLog, error: logError } = await supabase
      .from("email_logs")
      .insert({
        direction: "outgoing",
        email_type: "language_package_confirmation",
        from_email: "noreply@nordiscript.no",
        from_name: "NordiScript",
        to_email: recipientEmail,
        to_name: profile.full_name,
        subject: emailSubject,
        body_preview: bodyPreview,
        status: "pending",
        organization_id: organizationId,
        profile_id: profile.id,
        metadata: {
          organization_name: organization.name,
          customer_number: organization.customer_number,
          price: price,
          activation_date: activationDate,
          language: langCode,
        }
      })
      .select()
      .single();

    if (logError) {
      console.error("Error creating email log:", logError);
    }

    // Send to Make webhook
    const makePayload = {
      type: "language_package_confirmation",
      to: recipientEmail,
      subject: emailSubject,
      html: emailHtml,
      from_name: "NordiScript",
      reply_to: "support@nordiscript.no",
      metadata: {
        organization_id: organizationId,
        organization_name: organization.name,
        customer_number: organization.customer_number,
        profile_id: profileId,
        activated_by_name: profile.full_name,
        activated_by_email: profile.email,
        price: price,
        activation_date: activationDate,
        language: langCode,
        sent_at: new Date().toISOString()
      }
    };

    console.log("Sending language package confirmation via Make webhook:", { to: recipientEmail, organization: organization.name, language: langCode });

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
      JSON.stringify({ success: true, message: "Confirmation sent via Make" }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in send-language-package-confirmation:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
