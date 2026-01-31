import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ParsedEvent {
  uid: string;
  title: string;
  description: string | null;
  startTime: Date;
  endTime: Date | null;
  isAllDay: boolean;
}

interface ExistingEvent {
  id: string;
  external_uid: string;
}

interface Subscription {
  id: string;
  user_id: string;
  ical_url: string;
  is_active: boolean;
}

// Simple iCal parser
function parseICalEvents(icalData: string): ParsedEvent[] {
  const events: ParsedEvent[] = [];

  // Split into VEVENT blocks
  const eventBlocks = icalData.split("BEGIN:VEVENT");
  
  for (let i = 1; i < eventBlocks.length; i++) {
    const block = eventBlocks[i].split("END:VEVENT")[0];
    const lines = block.split(/\r?\n/);
    
    let uid = "";
    let title = "";
    let description: string | null = null;
    let startTime: Date | null = null;
    let endTime: Date | null = null;
    let isAllDay = false;
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      if (trimmedLine.startsWith("UID:")) {
        uid = trimmedLine.substring(4).trim();
      } else if (trimmedLine.startsWith("SUMMARY:") || trimmedLine.startsWith("SUMMARY;")) {
        const colonIndex = trimmedLine.indexOf(":");
        title = trimmedLine.substring(colonIndex + 1).trim();
      } else if (trimmedLine.startsWith("DESCRIPTION:") || trimmedLine.startsWith("DESCRIPTION;")) {
        const colonIndex = trimmedLine.indexOf(":");
        description = trimmedLine.substring(colonIndex + 1).trim();
        description = description
          .replace(/\\n/g, "\n")
          .replace(/\\,/g, ",")
          .replace(/\\\\/g, "\\");
      } else if (trimmedLine.startsWith("DTSTART")) {
        const colonIndex = trimmedLine.indexOf(":");
        const value = trimmedLine.substring(colonIndex + 1).trim();
        
        if (trimmedLine.includes("VALUE=DATE") || value.length === 8) {
          isAllDay = true;
          const year = parseInt(value.substring(0, 4));
          const month = parseInt(value.substring(4, 6)) - 1;
          const day = parseInt(value.substring(6, 8));
          startTime = new Date(year, month, day);
        } else {
          startTime = parseICalDateTime(value);
        }
      } else if (trimmedLine.startsWith("DTEND")) {
        const colonIndex = trimmedLine.indexOf(":");
        const value = trimmedLine.substring(colonIndex + 1).trim();
        
        if (trimmedLine.includes("VALUE=DATE") || value.length === 8) {
          const year = parseInt(value.substring(0, 4));
          const month = parseInt(value.substring(4, 6)) - 1;
          const day = parseInt(value.substring(6, 8));
          endTime = new Date(year, month, day);
        } else {
          endTime = parseICalDateTime(value);
        }
      }
    }
    
    if (uid && title && startTime) {
      events.push({
        uid,
        title,
        description,
        startTime,
        endTime,
        isAllDay,
      });
    }
  }
  
  return events;
}

function parseICalDateTime(value: string): Date {
  const year = parseInt(value.substring(0, 4));
  const month = parseInt(value.substring(4, 6)) - 1;
  const day = parseInt(value.substring(6, 8));
  const hour = parseInt(value.substring(9, 11)) || 0;
  const minute = parseInt(value.substring(11, 13)) || 0;
  const second = parseInt(value.substring(13, 15)) || 0;
  
  if (value.endsWith("Z")) {
    return new Date(Date.UTC(year, month, day, hour, minute, second));
  }
  
  return new Date(year, month, day, hour, minute, second);
}

// deno-lint-ignore no-explicit-any
async function syncSubscription(
  supabase: SupabaseClient<any>,
  subscriptionId: string | null,
  userId: string,
  icalUrl: string
): Promise<{ imported: number; updated: number; deleted: number }> {
  const response = await fetch(icalUrl, {
    headers: {
      "User-Agent": "NordiScript Calendar Sync/1.0",
      "Accept": "text/calendar, application/ics, */*",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch iCal: ${response.status} ${response.statusText}`);
  }

  const icalData = await response.text();

  const parsedEvents = parseICalEvents(icalData);

  if (parsedEvents.length === 0) {
    if (subscriptionId) {
      await supabase
        .from("calendar_subscriptions")
        .update({ 
          last_synced_at: new Date().toISOString(),
          sync_error: null
        })
        .eq("id", subscriptionId);
    }
    
    return { imported: 0, updated: 0, deleted: 0 };
  }

  // Get existing events for this subscription
  let existingQuery = supabase
    .from("student_calendar_events")
    .select("id, external_uid")
    .eq("user_id", userId)
    .not("external_uid", "is", null);

  if (subscriptionId) {
    existingQuery = existingQuery.eq("subscription_id", subscriptionId);
  }

  const { data: existingEvents } = await existingQuery;
  
  const existingMap = new Map<string, string>(
    ((existingEvents as ExistingEvent[] | null) || []).map((e) => [e.external_uid, e.id])
  );

  let imported = 0;
  let updated = 0;

  for (const event of parsedEvents) {
    const eventData = {
      user_id: userId,
      subscription_id: subscriptionId,
      external_uid: event.uid,
      title: event.title.substring(0, 255),
      description: event.description?.substring(0, 2000) || null,
      start_time: event.startTime.toISOString(),
      end_time: event.endTime?.toISOString() || event.startTime.toISOString(),
      is_all_day: event.isAllDay,
      is_recommendation: false,
      is_completed: false,
      is_important: false,
    };

    const existingId = existingMap.get(event.uid);

    if (existingId) {
      const { error } = await supabase
        .from("student_calendar_events")
        .update({
          title: eventData.title,
          description: eventData.description,
          start_time: eventData.start_time,
          end_time: eventData.end_time,
          is_all_day: eventData.is_all_day,
        })
        .eq("id", existingId);

      if (!error) {
        updated++;
        existingMap.delete(event.uid);
      }
    } else {
      const { error } = await supabase
        .from("student_calendar_events")
        .insert(eventData);

      if (!error) {
        imported++;
      } else {
        console.error("Error inserting event:", error);
      }
    }
  }

  // Delete events that no longer exist in the iCal feed
  const deletedIds = Array.from(existingMap.values());
  let deleted = 0;
  
  if (deletedIds.length > 0 && subscriptionId) {
    const { error } = await supabase
      .from("student_calendar_events")
      .delete()
      .in("id", deletedIds);

    if (!error) {
      deleted = deletedIds.length;
    }
  }

  // Update subscription sync status
  if (subscriptionId) {
    await supabase
      .from("calendar_subscriptions")
      .update({ 
        last_synced_at: new Date().toISOString(),
        sync_error: null
      })
      .eq("id", subscriptionId);
  }

  return { imported, updated, deleted };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    // deno-lint-ignore no-explicit-any
    const supabase: SupabaseClient<any> = createClient(supabaseUrl, supabaseServiceKey);

    const { subscriptionId, userId, icalUrl, syncAll } = await req.json();

    // If syncAll is true, sync all active subscriptions (for cron)
    if (syncAll) {
      const { data: subscriptions, error: fetchError } = await supabase
        .from("calendar_subscriptions")
        .select("*")
        .eq("is_active", true);

      if (fetchError) {
        console.error("Error fetching subscriptions:", fetchError);
        throw fetchError;
      }

      const subs = subscriptions as Subscription[] | null;

      const results = [];
      for (const sub of subs || []) {
        try {
          const result = await syncSubscription(supabase, sub.id, sub.user_id, sub.ical_url);
          results.push({ subscriptionId: sub.id, success: true, eventsImported: result.imported });
        } catch (err) {
          console.error(`Error syncing subscription ${sub.id}:`, err);
          results.push({ subscriptionId: sub.id, success: false, error: String(err) });
          
          await supabase
            .from("calendar_subscriptions")
            .update({ sync_error: String(err) })
            .eq("id", sub.id);
        }
      }

      return new Response(JSON.stringify({ success: true, results }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Single subscription sync
    if (!subscriptionId && !icalUrl) {
      throw new Error("subscriptionId or icalUrl is required");
    }

    let targetUserId = userId;
    let targetUrl = icalUrl;
    let targetSubId = subscriptionId;

    if (subscriptionId) {
      const { data: subscription, error: subError } = await supabase
        .from("calendar_subscriptions")
        .select("*")
        .eq("id", subscriptionId)
        .single();

      if (subError || !subscription) {
        throw new Error("Subscription not found");
      }

      const sub = subscription as Subscription;
      targetUserId = sub.user_id;
      targetUrl = sub.ical_url;
    }

    if (!targetUserId || !targetUrl) {
      throw new Error("userId and icalUrl are required");
    }

    const result = await syncSubscription(supabase, targetSubId, targetUserId, targetUrl);

    return new Response(JSON.stringify({ success: true, ...result }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error in sync-ical:", error);
    return new Response(
      JSON.stringify({ success: false, error: String(error) }),
      { 
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
