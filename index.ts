// Edge Function: emails you (and the applicant) when a partner application arrives.
// Called by a Supabase Database Webhook on INSERT into public.partner_applications.
// Secrets: RESEND_API_KEY, FROM_EMAIL (e.g. "HIRIKETIYO <hello@yourdomain.com>"), OWNER_EMAIL, WEBHOOK_SECRET
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const FROM = Deno.env.get("FROM_EMAIL") ?? "";
const OWNER = Deno.env.get("OWNER_EMAIL") ?? "";
const SECRET = Deno.env.get("WEBHOOK_SECRET") ?? "";

const TYPES: Record<string, string> = {
  surf: "Surf school", stay: "Stay", food: "Food", transport: "Transport",
  experience: "Experience", shop_vendor: "Shop / products",
};
const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

async function send(to: string, subject: string, html: string, replyTo?: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
}

Deno.serve(async (req) => {
  if (!SECRET || req.headers.get("x-webhook-secret") !== SECRET) return new Response("Unauthorized", { status: 401 });
  let body: { type?: string; record?: Record<string, string> };
  try { body = await req.json(); } catch { return new Response("Bad request", { status: 400 }); }
  const a = body.record;
  if (body.type !== "INSERT" || !a) return new Response("ignored");

  const type = TYPES[a.service_type] ?? a.service_type;
  try {
    if (OWNER) {
      await send(
        OWNER,
        `New partner application: ${a.business_name} (${type})`,
        `<p><b>New partner application</b></p>
         <p>Business: ${esc(a.business_name)}<br>Type: ${esc(type)}<br>Email: ${esc(a.email)}<br>Phone: ${esc(a.phone || "not given")}</p>
         <p>Review it in Admin Studio &gt; Applications.</p>`,
        a.email,
      );
    }
    await send(
      a.email,
      "We received your HIRIKETIYO partner application",
      `<p>Hello,</p>
       <p>Thank you for applying to become a HIRIKETIYO partner with <b>${esc(a.business_name)}</b> (${esc(type)}).
       We review every application ourselves and will contact you after review.</p>
       <p>If any detail is wrong, simply reply to this email.</p>
       <p>HIRIKETIYO</p>`,
      OWNER || undefined,
    );
  } catch (e) {
    console.error(e);
    return new Response("Email failed", { status: 502 });
  }
  return new Response("ok");
});
