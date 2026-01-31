import type { Messages } from "./i18n.ts";

export type MakeOk = { ok: true; status: 200; body: Record<string, unknown> };
export type MakeErr = { ok: false; status: number; body: { error: string; details?: string } };
export type MakeResult = (MakeOk | MakeErr) & { requestId?: string };

export function createMakeClient(webhookUrl: string, msg: Messages) {
  return async function makeRequest(
    payload: Record<string, unknown>,
    timeoutMs = 15000
  ): Promise<MakeResult> {
    const requestId = crypto.randomUUID();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      const payloadWithMeta = { ...payload, request_id: requestId };

      const makeResponse = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadWithMeta),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const responseText = await makeResponse.text();

      // Since Make.com may write asynchronously, don't fail on Make.com errors.
      if (!makeResponse.ok) {
        console.warn(
          "Make.com returned error, but transcription may still arrive via Realtime:",
          responseText,
          "request_id:",
          requestId
        );
        return {
          ok: true,
          status: 200,
          body: { pending: true, message: msg.audioProcessing, requestId },
          requestId,
        };
      }

      // If response is empty or just "Accepted", return acknowledgment
      if (!responseText || responseText === "Accepted") {
        return {
          ok: true,
          status: 200,
          body: { pending: true, message: msg.requestAccepted, requestId },
          requestId,
        };
      }

      // Try to parse as JSON
      try {
        const json = JSON.parse(responseText);
        return { ok: true, status: 200, body: { ...json, requestId }, requestId };
      } catch {
        // Even if we can't parse the response, don't fail - transcription can arrive via Realtime
        console.warn(
          "Could not parse Make.com response, continuing anyway",
          "request_id:",
          requestId
        );
        return {
          ok: true,
          status: 200,
          body: { pending: true, message: msg.audioProcessing, requestId },
          requestId,
        };
      }
    } catch (error) {
      console.error("Make.com request failed:", error, "request_id:", requestId);
      // Don't fail the request - transcription may arrive later via other path
      return {
        ok: true,
        status: 200,
        body: { pending: true, message: msg.audioProcessing, requestId },
        requestId,
      };
    }
  };
}
