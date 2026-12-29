// Email marketing : aperçu, test et envoi réservés à l'admin ; désabonnement public par lien signé.
const site = "https://melchior-fogue-masterclasses.vercel.app";
const url = Deno.env.get("SUPABASE_URL")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const resendKey = Deno.env.get("RESEND_API_KEY") || "";
const ADMINS = ["melchiorfogue@gmail.com"];
const FROM = "Melchior Fogué <hello@mail.nlacademyci.site>";
const admin = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" };
const COVERS: Record<string, string> = { "generer-argent-avec-ia-de-zero": "/assets/cover-generer-argent-ia.png", "art-vente-closing": "/assets/cover-vente-closing.jpg", "guide-pratique-dv-loterie-usa": "/assets/cover-dv-loterie.jpg" };

function cors(req: Request) {
  const o = req.headers.get("Origin") || "";
  const ok = o === site || /^https:\/\/melchior-fogue-masterclasses-[a-z0-9-]+-nla-cademy\.vercel\.app$/.test(o);
  return { "Access-Control-Allow-Origin": ok ? o : site, "Access-Control-Allow-Headers": "apikey, content-type, authorization", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
}
const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json", "Cache-Control": "no-store" } });
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" } as any)[c]);
const money = (v: number) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function sign(email: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(serviceKey), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode("unsubscribe:" + email)));
}
async function rows(path: string) {
  const all: any[] = [];
  for (let from = 0; from < 20000; from += 1000) {
    const r = await fetch(`${url}/rest/v1/${path}`, { headers: { ...admin, Range: `${from}-${from + 999}` } });
    if (!r.ok) throw new Error(`Database error ${r.status}`);
    const page = await r.json();
    all.push(...page);
    if (page.length < 1000) break;
  }
  return all;
}
// Contacts : clients ayant payé et comptes à l'email confirmé, moins les désabonnés.
async function contacts() {
  const list = new Set<string>();
  for (const o of await rows("orders?select=customer_email&status=eq.paid")) if (o.customer_email) list.add(o.customer_email.toLowerCase());
  for (let page = 1; page <= 20; page++) {
    const r = await fetch(`${url}/auth/v1/admin/users?page=${page}&per_page=200`, { headers: admin });
    if (!r.ok) throw new Error(`Auth error ${r.status}`);
    const users = (await r.json()).users || [];
    for (const u of users) if (u.email && u.email_confirmed_at) list.add(u.email.toLowerCase());
    if (users.length < 200) break;
  }
  for (const u of await rows("marketing_unsubscribes?select=email")) list.delete(u.email);
  return [...list].sort();
}
function card(p: any) {
  const img = p.cover_image_url?.startsWith("https://") ? p.cover_image_url : site + (COVERS[p.slug] || "/assets/cover-default.png");
  const link = `${site}/produit/${encodeURIComponent(p.slug)}`;
  const off = p.original_price_xof > p.price_xof ? Math.round((1 - p.price_xof / p.original_price_xof) * 100) : 0;
  const note = p.slug === "guide-pratique-dv-loterie-usa" ? `<p style="margin:0 0 12px;font-size:12px;color:#8a6200">Guide indépendant. Les inscriptions DV-2027 ne sont pas encore ouvertes ; aucune sélection garantie.</p>` : "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:18px;margin:0 0 16px"><tr><td align="center" style="padding:20px 18px">
<a href="${link}"><img src="${esc(img)}" width="230" alt="${esc(p.title)}" style="width:230px;max-width:100%;height:auto;border-radius:10px;display:block"></a>
<h2 style="margin:14px 0 6px;font-size:19px;color:#10172b">${esc(p.title)}</h2>
<p style="margin:0 0 10px;font-size:14px;color:#4a5270">${esc(p.short_description)}</p>
<p style="margin:0 0 12px"><b style="font-size:22px;color:#10172b">${money(p.price_xof)}</b>${off ? ` <span style="text-decoration:line-through;color:#8a90a6">${money(p.original_price_xof)}</span> <b style="color:#c2185b">-${off}%</b>` : ""}</p>${note}
<a href="${link}" style="display:inline-block;background:#d9360b;background-image:linear-gradient(90deg,#d9360b,#c2185b);color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:14px 30px;border-radius:999px">Acheter maintenant →</a>
</td></tr></table>`;
}
function render(intro: string, products: any[], unsubscribe: string) {
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#f7f5ef;font-family:Arial,Helvetica,sans-serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f5ef"><tr><td align="center" style="padding:16px 10px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td align="center" style="background:#10172b;border-radius:18px;padding:22px"><img src="${site}/assets/logo-mfshop.png" width="84" height="84" alt="MF Shop" style="display:block;margin:0 auto 10px"><div style="color:#f0bd4f;font-size:20px;font-weight:bold">Melchior Fogué</div></td></tr>
<tr><td style="padding:18px 6px;font-size:16px;line-height:1.5;color:#10172b;text-align:center">${esc(intro).replace(/\n/g, "<br>")}</td></tr>
<tr><td>${products.map(card).join("")}</td></tr>
<tr><td align="center" style="padding:4px 0 14px"><a href="${site}/boutique.html" style="color:#10172b;font-weight:bold">Voir toute la boutique</a></td></tr>
<tr><td align="center" style="font-size:12px;color:#6b7188;line-height:1.6">Tu reçois cet email parce que tu as un compte ou un achat sur la boutique Melchior Fogué.<br>WhatsApp : +225 07 77 05 93 01 · <a href="${unsubscribe}" style="color:#6b7188">Me désabonner</a></td></tr>
</table></td></tr></table></body></html>`;
  const text = `${intro}\n\n${products.map((p) => `${p.title} — ${money(p.price_xof)}\n${site}/produit/${p.slug}`).join("\n\n")}\n\nMe désabonner : ${unsubscribe}`;
  return { html, text };
}
async function message(email: string, subject: string, intro: string, products: any[]) {
  const q = `?e=${encodeURIComponent(email)}&t=${await sign(email)}`;
  return {
    from: FROM, to: [email], subject, ...render(intro, products, `${site}/desabonnement.html${q}`),
    headers: { "List-Unsubscribe": `<${url}/functions/v1/marketing${q}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  };
}
async function send(path: string, body: unknown) {
  if (!resendKey) throw new Error("RESEND_API_KEY manquante");
  const r = await fetch(`https://api.resend.com/${path}`, { method: "POST", headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`Resend ${r.status} ${await r.text()}`);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "Method not allowed" }, 405);
  try {
    const q = new URL(req.url).searchParams;
    if (q.has("t")) {
      const email = String(q.get("e") || "").toLowerCase();
      if (!email || q.get("t") !== await sign(email)) return json(req, { error: "Lien invalide." }, 403);
      const r = await fetch(`${url}/rest/v1/marketing_unsubscribes`, { method: "POST", headers: { ...admin, Prefer: "resolution=ignore-duplicates" }, body: JSON.stringify({ email }) });
      if (!r.ok) throw new Error(`unsubscribe ${r.status}`);
      return json(req, { unsubscribed: true });
    }

    const auth = req.headers.get("Authorization") || "";
    const u = await fetch(`${url}/auth/v1/user`, { headers: { apikey: serviceKey, Authorization: auth } });
    const user = u.ok ? await u.json() : null;
    if (!user?.email) return json(req, { error: "Connexion requise." }, 401);
    const me = String(user.email).toLowerCase();
    if (!user.email_confirmed_at || !ADMINS.includes(me)) return json(req, { error: "Accès réservé à l'administrateur." }, 403);

    const body = await req.json().catch(() => ({}));
    const subject = String(body.subject || "").trim().slice(0, 120);
    const intro = String(body.intro || "").trim().slice(0, 600);
    if (!subject || !intro) return json(req, { error: "Remplis l'objet et le message." }, 400);
    const products = await rows("products?select=id,slug,title,short_description,cover_image_url,price_xof,original_price_xof&status=eq.published&order=created_at.desc");
    if (!products.length) return json(req, { error: "Aucun produit publié." }, 400);

    if (body.action === "test") {
      await send("emails", await message(me, "[TEST] " + subject, intro, products));
      return json(req, { to: me });
    }

    // Une même campagne (objet + message + produits) n'est jamais envoyée deux fois à la même adresse.
    const campaign = hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify([subject, intro, products.map((p) => p.id)]))));
    const all = await contacts();
    const done = new Set((await rows(`marketing_sends?select=email&campaign=eq.${campaign}`)).map((x) => x.email));
    const pending = all.filter((e) => !done.has(e));

    if (body.action === "preview") return json(req, { html: render(intro, products, "#").html, total: all.length, pending: pending.length });
    if (body.action !== "send") return json(req, { error: "Action inconnue." }, 400);
    if (body.expected !== pending.length) return json(req, { error: "La liste a changé. Refais un aperçu avant de valider." }, 409);

    // Réservation avant envoi : un double clic ne renvoie rien. 100 emails au maximum par validation.
    const claim = await fetch(`${url}/rest/v1/marketing_sends`, { method: "POST", headers: { ...admin, Prefer: "resolution=ignore-duplicates,return=representation" }, body: JSON.stringify(pending.slice(0, 100).map((email) => ({ campaign, email }))) });
    if (!claim.ok) throw new Error(`claim ${claim.status}`);
    const batch: string[] = (await claim.json()).map((x: any) => x.email);
    if (!batch.length) return json(req, { sent: 0, remaining: 0 });
    try {
      await send("emails/batch", await Promise.all(batch.map((e) => message(e, subject, intro, products))));
    } catch (error) {
      await fetch(`${url}/rest/v1/marketing_sends?campaign=eq.${campaign}&email=in.(${encodeURIComponent(batch.map((e) => `"${e.replace(/"/g, "")}"`).join(","))})`, { method: "DELETE", headers: admin });
      throw error;
    }
    return json(req, { sent: batch.length, remaining: pending.length - batch.length });
  } catch (error) {
    console.error("marketing error:", String(error));
    return json(req, { error: "L'envoi est momentanément indisponible." }, 500);
  }
});
