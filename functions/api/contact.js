/**
 * POST /api/contact
 *
 * Receives the website inquiry form and emails it through Cloudflare
 * Email Service. No third-party service is involved.
 *
 * Required variables — Pages project > Settings > Variables and secrets:
 *   CF_ACCOUNT_ID    plaintext   your Cloudflare account ID
 *   CF_EMAIL_TOKEN   secret      API token with the Email Sending permission
 *
 * Optional:
 *   INQUIRY_TO       plaintext   where inquiries arrive
 *                                (default contact@famoraorganics.com)
 *   INQUIRY_FROM     plaintext   sender address, must be on a domain onboarded
 *                                to Email Sending
 *                                (default website@famoraorganics.com)
 *
 * Until the variables are set this returns 503 and the website quietly falls
 * back to opening the visitor's email app.
 */

const ENDPOINT = (accountId) =>
  `https://api.cloudflare.com/client/v4/accounts/${accountId}/email/sending/send`;

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });

/* strip CR/LF so form input can never forge mail headers */
const clean = (v) => String(v ?? "").replace(/[\r\n]+/g, " ").trim();

export async function onRequestPost({ request, env }) {
  const TO = env.INQUIRY_TO || "contact@famoraorganics.com";
  const FROM = env.INQUIRY_FROM || "website@famoraorganics.com";

  if (!env.CF_ACCOUNT_ID || !env.CF_EMAIL_TOKEN) {
    return json(503, { ok: false, error: "not_configured" });
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return json(400, { ok: false, error: "bad_request" });
  }

  const name = clean(form.get("name"));
  const email = clean(form.get("email"));
  const phone = clean(form.get("phone"));
  const type = clean(form.get("type"));
  const message = String(form.get("message") ?? "").trim();

  if (!name || !message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return json(422, { ok: false, error: "invalid" });
  }
  if (message.length > 5000 || name.length > 200) {
    return json(413, { ok: false, error: "too_long" });
  }

  const subject = `Catering inquiry${type ? " - " + type : ""} - ${name}`;
  const text =
    `Name: ${name}\n` +
    `Email: ${email}\n` +
    `Phone: ${phone || "-"}\n` +
    `Inquiry type: ${type || "Not specified"}\n\n` +
    `${message}\n\n` +
    `--\nSent from the inquiry form on famoraorganics.com.\n` +
    `Reply to ${email}.\n`;

  let res;
  try {
    res = await fetch(ENDPOINT(env.CF_ACCOUNT_ID), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.CF_EMAIL_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: FROM, to: TO, subject, text }),
    });
  } catch (err) {
    console.log("email request failed:", err && err.message);
    return json(502, { ok: false, error: "send_failed" });
  }

  if (!res.ok) {
    console.log("email send rejected:", res.status, await res.text());
    return json(502, { ok: false, error: "send_failed" });
  }

  return json(200, { ok: true });
}
