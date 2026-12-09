import { SITE } from "../config";

export type EmailResult = { ok: true } | { ok: false; mailto: string };

/**
 * Sends a form to the business inbox through FormSubmit.co (no backend needed).
 * If that fails (offline, not yet activated), returns a mailto link so the
 * customer can send the same details from their own email app.
 */
export async function sendEmail(subject: string, fields: Record<string, string>, replyTo?: string): Promise<EmailResult> {
  const body = Object.entries(fields)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
  const mailto = `mailto:${SITE.orderEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  try {
    const res = await fetch(`https://formsubmit.co/ajax/${SITE.orderEmail}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ _subject: subject, _template: "table", _captcha: "false", ...(replyTo ? { _replyto: replyTo } : {}), ...fields }),
    });
    const data = (await res.json().catch(() => ({}))) as { success?: string | boolean };
    if (res.ok && String(data.success) === "true") return { ok: true };
    return { ok: false, mailto };
  } catch {
    return { ok: false, mailto };
  }
}

export const makeRef = (prefix: string) =>
  `${prefix}-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
