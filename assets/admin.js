/* Tableau de bord : l'accès est contrôlé par le serveur (admin-dashboard), jamais par cette page. */
const BASE = "https://uehbukcyfjacppglekry.supabase.co";
const KEY = "sb_publishable_EPZQvtlclLxOMb-pgSu32A_zFDfmrGL"; // clé publique uniquement
const STORE = "mf_admin_token";
const LABEL = { paid:"Payée", pending:"En attente", failed:"Échouée", cancelled:"Annulée", refunded:"Remboursée" };
const $ = id => document.getElementById(id);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money = v => new Intl.NumberFormat("fr-FR").format(v) + " FCFA";
const when = v => new Date(v).toLocaleString("fr-FR", { dateStyle:"short", timeStyle:"short" });
let data = null, filter = "all";

async function api(body) {
  const res = await fetch(BASE + "/functions/v1/admin-dashboard", { method:"POST", headers:{ "Content-Type":"application/json", apikey:KEY, Authorization:"Bearer " + sessionStorage.getItem(STORE) }, body:JSON.stringify(body) });
  const out = await res.json().catch(() => ({}));
  if (res.status === 401 || res.status === 403) { logout(); throw new Error(res.status === 403 ? "Ce compte n’est pas administrateur." : "Session expirée, reconnecte-toi."); }
  if (!res.ok) throw new Error(out.error || "Chargement impossible.");
  return out;
}
function logout() { sessionStorage.removeItem(STORE); data = null; $("dash").hidden = true; $("tools").hidden = true; $("login").hidden = false; }
async function load() {
  $("msg").textContent = "";
  try { data = await api({ action:"stats" }); render(); $("login").hidden = true; $("dash").hidden = false; $("tools").hidden = false; }
  catch (e) { $("msg").textContent = e.message; }
}
function render() {
  const t = data.totals;
  $("kpis").innerHTML = [["Revenus encaissés", money(t.revenue), "#f0bd4f"], ["Ventes payées", t.sales, "#2bbfb3"], ["Clients", t.customers, "#7c4dff"], ["En attente", t.pending, "#ff8a65"], ["Taux de paiement", (t.orders ? Math.round(t.sales * 100 / t.orders) : 0) + " %", "#5b9dff"]]
    .map(([label, value, color]) => `<div class="kpi" style="--c:${color}"><span>${label}</span><b>${esc(value)}</b></div>`).join("");
  const days = [...Array(14)].map((_, i) => new Date(Date.now() - (13 - i) * 86400000).toISOString().slice(0, 10));
  const sums = days.map(d => data.paid.filter(p => new Date(p.at).toISOString().slice(0, 10) === d).reduce((s, p) => s + p.total, 0));
  const max = Math.max(...sums, 1);
  $("chart").innerHTML = days.map((d, i) => `<div title="${d} : ${money(sums[i])}"><i style="height:${sums[i] / max * 85}%"></i><small>${d.slice(8)}</small></div>`).join("");
  $("products").innerHTML = data.products.map(p => `<div class="item"><div style="flex:1"><b>${esc(p.title)}</b><small>${money(p.price_xof)} · ${p.sold} vente(s)${p.stock_limit ? ` · ${Math.max(0, p.stock_limit - p.sold)} place(s) restante(s) sur ${p.stock_limit}` : ""}</small>${p.stock_limit ? `<div class="bar"><i style="width:${Math.min(100, p.sold * 100 / p.stock_limit)}%"></i></div>` : ""}</div></div>`).join("");
  renderOrders();
}
function visible() {
  const q = $("search").value.trim().toLowerCase();
  return data.orders.filter(o => (filter === "all" || o.status === filter) && o.email.toLowerCase().includes(q));
}
function renderOrders() {
  $("orders").innerHTML = visible().map(o => `<div class="item"><div><b>${esc(o.email)}</b><small>${esc(o.product)}</small><small>${when(o.at)}${o.mail ? " · Email : " + (o.mail === "sent" ? "envoyé" : o.mail === "failed" ? "échec" : "en cours") : ""}</small></div>
    <div class="right"><b>${money(o.total)}</b><br><span class="tag ${esc(o.status)}">${esc(LABEL[o.status] || o.status)}</span>${o.status === "pending" || (o.status === "paid" && o.mail !== "sent") ? `<br><button type="button" data-check="${esc(o.id)}">Vérifier</button>` : ""}</div></div>`).join("") || "<small>Aucune commande.</small>";
}
/* Connexion par code : 1) envoi par email, 2) vérification par Supabase Auth. */
$("login").addEventListener("submit", async e => {
  e.preventDefault();
  const first = $("code").hidden, email = $("email").value.trim().toLowerCase();
  const post = (path, body) => fetch(BASE + path, { method:"POST", headers:{ "Content-Type":"application/json", apikey:KEY }, body:JSON.stringify(body) });
  $("msg").textContent = first ? "Envoi du code…" : "Vérification…"; $("go").disabled = true;
  try {
    if (first) {
      const res = await post("/functions/v1/login-code", { email });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || "Envoi impossible.");
      $("code").hidden = false; $("code").required = true; $("go").textContent = "Valider le code"; $("code").focus();
      $("msg").textContent = "Code envoyé. Regarde aussi les spams.";
    } else {
      const res = await post("/auth/v1/verify", { type:"email", email, token:$("code").value.trim() });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.access_token) throw new Error("Code incorrect ou expiré.");
      sessionStorage.setItem(STORE, out.access_token); resetLogin(); load();
    }
  } catch (err) { $("msg").textContent = err.message; }
  $("go").disabled = false;
});
function resetLogin() { $("code").value = ""; $("code").hidden = true; $("code").required = false; $("go").textContent = "Recevoir mon code"; }
$("email").addEventListener("input", resetLogin);
$("orders").addEventListener("click", async e => {
  const b = e.target.closest("[data-check]"); if (!b) return;
  b.disabled = true; b.textContent = "…";
  try { const r = await api({ action:"check", order_id:b.dataset.check }); await load(); $("msg").textContent = r.status === "paid" ? "Paiement confirmé par SasPay." : "Paiement non confirmé par SasPay."; }
  catch (err) { $("msg").textContent = err.message; b.disabled = false; b.textContent = "Vérifier"; }
});
$("chips").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (!b) return; filter = b.dataset.f; [...$("chips").children].forEach(x => x.classList.toggle("on", x === b)); renderOrders(); });
$("search").addEventListener("input", renderOrders);
$("refresh").addEventListener("click", load);
$("logout").addEventListener("click", logout);
$("csv").addEventListener("click", () => {
  /* Les valeurs commençant par = + - @ sont neutralisées pour les tableurs. */
  const cell = v => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const lines = [["Date","Email","Produit","Montant FCFA","Statut"], ...visible().map(o => [when(o.at), o.email, o.product, o.total, LABEL[o.status] || o.status])];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + lines.map(l => l.map(cell).join(";")).join("\n")], { type:"text/csv" }));
  a.download = "commandes.csv"; a.click(); URL.revokeObjectURL(a.href);
});
/* Email marketing : rien ne part sans aperçu puis confirmation explicite. */
let preview = null;
async function mail(body) {
  const res = await fetch(BASE + "/functions/v1/marketing", { method:"POST", headers:{ "Content-Type":"application/json", apikey:KEY, Authorization:"Bearer " + sessionStorage.getItem(STORE) }, body:JSON.stringify({ subject:$("mkSubject").value.trim(), intro:$("mkIntro").value.trim(), ...body }) });
  const out = await res.json().catch(() => ({}));
  if (res.status === 401) { logout(); throw new Error("Session expirée, reconnecte-toi."); }
  if (!res.ok) throw new Error(out.error || "Action impossible pour le moment.");
  return out;
}
function mkRun(button, fn) {
  $(button).addEventListener("click", async () => {
    const all = ["mkPreview", "mkTest", "mkSend"].map($); all.forEach(b => b.disabled = true);
    try { await fn(); } catch (e) { $("mkMsg").textContent = e.message; }
    all.forEach(b => b.disabled = false); $("mkSend").disabled = !preview?.pending;
  });
}
mkRun("mkPreview", async () => {
  preview = await mail({ action:"preview" });
  $("mkFrame").srcdoc = preview.html; $("mkFrame").hidden = false;
  $("mkMsg").textContent = `${preview.pending} destinataire(s) à contacter (${preview.total} contact(s), ${preview.total - preview.pending} déjà servi(s) pour ce message).`;
});
mkRun("mkTest", async () => { const r = await mail({ action:"test" }); $("mkMsg").textContent = "Test envoyé à " + r.to + "."; });
mkRun("mkSend", async () => {
  if (!preview || !confirm(`Envoyer cet email à ${preview.pending} destinataire(s) ?`)) return;
  const r = await mail({ action:"send", expected:preview.pending });
  preview = null; $("mkMsg").textContent = `${r.sent} email(s) transmis à Resend.` + (r.remaining ? ` Il en reste ${r.remaining} : refais un aperçu pour continuer.` : "");
});
["mkSubject", "mkIntro"].forEach(id => $(id).addEventListener("input", () => { preview = null; $("mkSend").disabled = true; }));
if (sessionStorage.getItem(STORE)) load();
