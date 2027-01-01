/* Boutique Melchior Fogué — mêmes appels Supabase / saspay-checkout que la version précédente. */
const SUPABASE_URL = "https://uehbukcyfjacppglekry.supabase.co";
const KEY = "sb_publishable_EPZQvtlclLxOMb-pgSu32A_zFDfmrGL"; // clé publique uniquement
const AUTH = SUPABASE_URL + "/auth/v1";
const REST = SUPABASE_URL + "/rest/v1";
const CHECKOUT = SUPABASE_URL + "/functions/v1/saspay-checkout";
const GUEST = SUPABASE_URL + "/functions/v1/guest-checkout";
const LOGIN_CODE = SUPABASE_URL + "/functions/v1/login-code";
const SESSION = "mf_customer_session";
const PENDING = "mf_pending_product";
const COVERS = { "generer-argent-avec-ia-de-zero": "/assets/offre-ia.jpg", "art-vente-closing": "/assets/cover-vente-closing.jpg", "guide-pratique-dv-loterie-usa": "/assets/cover-dv-loterie.jpg" };
/* Ces couvertures sont déjà des livres complets : affichées telles quelles, sans cadre ni badge. */
const ART = ["art-vente-closing", "guide-pratique-dv-loterie-usa"];
const OFFER = "generer-argent-avec-ia-de-zero"; // vignette photo au format large
const FIELDS = "id,slug,title,short_description,description,category,cover_image_url,price_xof,original_price_xof";
const CATEGORIES = { ebook:"Ebook", formation:"Formation vidéo", template:"Template & outil", masterclass:"Masterclass", pack_ia:"Pack IA", autre:"Ressource numérique" };
const ORDER_STATUS = { pending:"En attente", paid:"Payée", failed:"Échouée", cancelled:"Annulée", refunded:"Remboursée" };
const PAY_STATUS = { pending:"En attente", succeeded:"Confirmé", failed:"Échoué", refunded:"Remboursé" };

const $ = id => document.getElementById(id);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money = v => new Intl.NumberFormat("fr-FR").format(v) + " FCFA";
const day = v => new Date(v).toLocaleDateString("fr-FR");
const coverOf = p => (p.cover_image_url?.startsWith("https://") ? p.cover_image_url : COVERS[p.slug]) || "/assets/cover-default.png";
const discountOf = p => Number(p.original_price_xof) > Number(p.price_xof) ? Math.round((1 - p.price_xof / p.original_price_xof) * 100) : 0;
const priceHtml = p => `<span class="price">${money(p.price_xof)}</span>` + (discountOf(p) ? `<span class="old">${money(p.original_price_xof)}</span><span class="off">-${discountOf(p)}%</span>` : "");

/* ---------- Interface commune : connexion + espace client ---------- */
document.body.insertAdjacentHTML("beforeend", `
<div class="modal" id="authModal" hidden><section class="dialog" role="dialog" aria-modal="true" aria-labelledby="authTitle">
 <button class="close" id="authClose" type="button" aria-label="Fermer">×</button>
 <h2 id="authTitle">Connexion à ton espace client</h2>
 <p id="authHelp">Saisis ton adresse email pour recevoir un code de connexion.</p>
 <form id="emailForm"><input id="customerEmail" type="email" autocomplete="email" required placeholder="nom@exemple.com" aria-label="Adresse email"><button class="btn dark full">Recevoir mon code</button></form>
 <form id="otpForm" hidden><input id="otpCode" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,8}" maxlength="8" required aria-label="Code de connexion" placeholder="••••••"><button class="btn dark full">Valider le code</button>
  <button class="link" id="resend" type="button">Renvoyer le code</button><button class="link" id="changeEmail" type="button">Modifier l’adresse email</button></form>
 <p class="status" id="authStatus" role="status" aria-live="polite"></p>
</section></div>`);
document.body.insertAdjacentHTML("beforeend", `
<div class="modal" id="payModal" hidden><section class="dialog" role="dialog" aria-modal="true" aria-labelledby="payTitle">
 <button class="close" id="payClose" type="button" aria-label="Fermer">×</button>
 <h2 id="payTitle">Où envoyer ton produit ?</h2>
 <p>Aucun compte à créer. Ton produit sera envoyé à cette adresse après le paiement.</p>
 <form id="payForm"><input id="payEmail" type="email" autocomplete="email" required placeholder="Ton adresse email" aria-label="Adresse email">
  <input id="payEmail2" type="email" autocomplete="email" required placeholder="Confirme ton adresse email" aria-label="Confirmation de l’adresse email">
  <button class="btn gold full" id="paySubmit">Continuer vers le paiement</button></form>
 <p class="optin">Nous pourrons t’envoyer les nouveautés de la boutique par email. Désabonnement en un clic.</p>
 <p class="status" id="payError" role="status" aria-live="polite"></p>
</section></div>`);
document.querySelector("header").insertAdjacentHTML("afterend", `
<div class="wrap"><p class="panel status" id="guestStatus" role="status" style="margin-top:20px" hidden></p></div>
<section class="account wrap" id="account" hidden>
 <div class="account-head"><div><h2>Mon espace client</h2><div id="accountEmail"></div></div><div class="cta"><button class="btn ghost" id="accountHide" type="button">Fermer</button><button class="btn dark" id="signOut" type="button">Se déconnecter</button></div></div>
 <p class="status" id="payStatus" role="status"></p>
 <div class="cards" id="accountContent"></div>
</section>`);

let email = "", timer = null, busy = false;
const readSession = () => { try { return JSON.parse(sessionStorage.getItem(SESSION) || "null"); } catch { return null; } };
const writeSession = d => sessionStorage.setItem(SESSION, JSON.stringify({ access_token:d.access_token, refresh_token:d.refresh_token, expires_at:Date.now() + (d.expires_in || 3600) * 1000, user:d.user }));

async function post(url, body, token) {
  const headers = { "Content-Type":"application/json", apikey:KEY };
  if (token) headers.Authorization = "Bearer " + token;
  const res = await fetch(url, { method:"POST", headers, body:JSON.stringify(body) });
  return { res, data: await res.json().catch(() => ({})) };
}
/* Renouvelle la session expirée au lieu d’échouer. */
async function session() {
  const s = readSession();
  if (!s?.access_token) return null;
  if (Date.now() < s.expires_at - 60000) return s;
  try {
    const { res, data } = await post(AUTH + "/token?grant_type=refresh_token", { refresh_token:s.refresh_token });
    if (res.ok && data.access_token) { writeSession(data); return readSession(); }
  } catch {}
  sessionStorage.removeItem(SESSION);
  return null;
}
function status(id, text, error) { const n = $(id); n.textContent = text; n.className = "status " + (error ? "err" : "ok"); }
function openAuth(message) { $("authModal").hidden = false; status("authStatus", message || ""); (email ? $("otpCode") : $("customerEmail")).focus(); }
function closeAuth() { $("authModal").hidden = true; }
function cooldown(seconds) {
  clearInterval(timer);
  const b = $("resend");
  const tick = () => { b.disabled = seconds > 0; b.textContent = seconds > 0 ? `Renvoyer le code (${seconds} s)` : "Renvoyer le code"; if (seconds-- <= 0) clearInterval(timer); };
  tick(); timer = setInterval(tick, 1000);
}
async function sendCode(address) {
  status("authStatus", "Envoi du code…");
  try {
    const { res, data } = await post(LOGIN_CODE, { email:address });
    if (res.status === 429) throw new Error("Trop de demandes. Patiente quelques minutes avant de réessayer.");
    if (!res.ok) throw new Error("L’envoi du code est momentanément indisponible. Contacte-nous sur WhatsApp : +225 07 77 05 93 01.");
    email = address;
    $("emailForm").hidden = true; $("otpForm").hidden = false;
    $("authHelp").textContent = `Saisis le code envoyé à ${address}. Regarde aussi les courriers indésirables.`;
    status("authStatus", "Code demandé."); cooldown(60); $("otpCode").focus();
  } catch (e) { status("authStatus", e.message, true); }
}
$("emailForm").addEventListener("submit", e => { e.preventDefault(); sendCode($("customerEmail").value.trim().toLowerCase()); });
$("resend").addEventListener("click", () => sendCode(email));
$("changeEmail").addEventListener("click", () => {
  email = ""; $("otpCode").value = ""; $("otpForm").hidden = true; $("emailForm").hidden = false;
  $("authHelp").textContent = "Saisis ton adresse email pour recevoir un code de connexion."; status("authStatus", "");
});
$("otpForm").addEventListener("submit", async e => {
  e.preventDefault();
  status("authStatus", "Vérification…");
  try {
    const { res, data } = await post(AUTH + "/verify", { email, token:$("otpCode").value.trim(), type:"email" });
    if (!res.ok || !data.access_token) throw new Error("Code incorrect ou expiré. Vérifie les chiffres ou demande un nouveau code.");
    writeSession(data); closeAuth(); refreshAccountButtons();
    const pending = sessionStorage.getItem(PENDING);
    if (pending) { sessionStorage.removeItem(PENDING); checkout(pending); }
    else if (!(await verifyReturn())) showAccount();
  } catch (err) { status("authStatus", err.message, true); }
});
$("authClose").addEventListener("click", () => { sessionStorage.removeItem(PENDING); closeAuth(); });
$("authModal").addEventListener("click", e => { if (e.target === $("authModal")) $("authClose").click(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("authModal").hidden) $("authClose").click(); });

async function showAccount() {
  const s = await session();
  if (!s) return openAuth();
  $("account").hidden = false;
  $("account").scrollIntoView();
  $("accountEmail").textContent = s.user?.email || "";
  $("accountContent").innerHTML = '<div class="empty">Chargement de tes achats…</div>';
  try {
    const headers = { apikey:KEY, Authorization:"Bearer " + s.access_token };
    const get = async path => { const r = await fetch(REST + path, { headers }); if (!r.ok) throw new Error("Impossible de charger les données du compte."); return r.json(); };
    /* Les liens ne sont fournis que par le serveur, pour les accès actifs de ce client. */
    const links = post(CHECKOUT, { action:"downloads" }, s.access_token).then(r => r.data.downloads || []).catch(() => []);
    const [orders, access] = await Promise.all([
      get("/orders?select=id,status,total_xof,created_at,order_items(product_title),payments(status)&order=created_at.desc"),
      get("/entitlements?select=id,product_id,status,granted_at,products(title)&order=granted_at.desc")
    ]);
    const urls = new Map((await links).map(l => [l.product_id, l.url]));
    const products = access.map(a => `<article class="panel"><span class="tag">Produit acheté</span><h3>${esc(a.products?.title || "Ressource numérique")}</h3><p>Accès ${a.status === "active" ? "actif" : "désactivé"} depuis le ${day(a.granted_at)}</p>${a.status === "active" && urls.get(a.product_id)?.startsWith("https://") ? `<a class="btn gold full" href="${esc(urls.get(a.product_id))}" target="_blank" rel="noopener">Télécharger mon produit</a>` : "<p>Ton lien de téléchargement est envoyé à ton adresse email.</p>"}</article>`);
    const history = orders.map(o => {
      const pay = Array.isArray(o.payments) ? o.payments[0] : o.payments;
      return `<article class="panel"><span class="tag">Commande ${esc(o.id.slice(0, 8).toUpperCase())}</span><h3>${esc(o.order_items?.map(i => i.product_title).join(", ") || "Commande")}</h3><p><b>${money(o.total_xof)}</b> · ${day(o.created_at)}</p><p>Commande : ${esc(ORDER_STATUS[o.status] || o.status)}</p><p>Paiement : ${esc(PAY_STATUS[pay?.status] || "—")}</p></article>`;
    });
    $("accountContent").innerHTML = products.concat(history).join("") || '<div class="empty">Aucun achat pour le moment.</div>';
  } catch (e) { $("accountContent").innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}
function refreshAccountButtons() { const on = !!readSession(); document.querySelectorAll("[data-login]").forEach(b => b.textContent = on ? "Mes achats" : "Se connecter"); }
document.querySelectorAll("[data-login],[data-account]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); showAccount(); }));
$("accountHide").addEventListener("click", () => { $("account").hidden = true; });
$("signOut").addEventListener("click", async () => {
  const s = readSession();
  try { await post(AUTH + "/logout", {}, s?.access_token); } catch {}
  sessionStorage.removeItem(SESSION); $("account").hidden = true; refreshAccountButtons();
});

/* ---------- Paiement ---------- */
let guestProduct = null;
async function checkout(productId) {
  if (busy) return;
  const s = await session();
  if (!s) { guestProduct = productId; $("payModal").hidden = false; status("payError", ""); $("payEmail").focus(); return; }
  pay(CHECKOUT, { action:"create", product_ids:[productId], request_id:crypto.randomUUID() }, s.access_token, alert);
}
async function pay(endpoint, body, token, fail) {
  busy = true;
  const buttons = [...document.querySelectorAll("[data-buy], #paySubmit")];
  const labels = buttons.map(b => b.textContent);
  buttons.forEach(b => { b.disabled = true; b.textContent = "Préparation du paiement…"; });
  const reset = () => { busy = false; buttons.forEach((b, i) => { b.disabled = false; b.textContent = labels[i]; }); };
  try {
    const { res, data } = await post(endpoint, body, token);
    if (!res.ok || !data.checkout_url) throw new Error(data.error || "Impossible de créer le paiement.");
    location.assign(data.checkout_url);
  } catch (e) { reset(); fail(e.message); }
}
$("payForm").addEventListener("submit", e => {
  e.preventDefault();
  if (busy) return;
  const address = $("payEmail").value.trim().toLowerCase();
  if (address !== $("payEmail2").value.trim().toLowerCase()) return status("payError", "Les deux adresses email ne sont pas identiques.", true);
  status("payError", "");
  pay(GUEST, { action:"create", email:address, product_ids:[guestProduct] }, null, m => status("payError", m, true));
});
$("payClose").addEventListener("click", () => { $("payModal").hidden = true; });
$("payModal").addEventListener("click", e => { if (e.target === $("payModal")) $("payModal").hidden = true; });
window.addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
/* Le retour de la page de paiement ne prouve rien : seul le serveur confirme. */
async function verifyReturn() {
  const params = new URLSearchParams(location.search);
  const order = params.get("order");
  if (params.get("payment") !== "returned" || !order) return false;
  const s = await session();
  if (!s) {
    const box = $("guestStatus");
    box.hidden = false; box.textContent = "Vérification du paiement…";
    try {
      const { res, data } = await post(GUEST, { action:"verify", order_id:order });
      if (!res.ok) throw new Error();
      box.textContent = data.status === "paid"
        ? "Paiement confirmé. Ton produit est envoyé à l’adresse email indiquée. Pense à vérifier tes courriers indésirables."
        : "Paiement pas encore confirmé. Ne paie pas une deuxième fois : recharge cette page dans quelques instants.";
      box.className = "panel status " + (data.status === "paid" ? "ok" : "err");
      if (data.status === "paid") history.replaceState({}, "", location.pathname);
    } catch { box.textContent = "Vérification impossible pour le moment. Ne paie pas une deuxième fois."; box.className = "panel status err"; }
    return true;
  }
  await showAccount();
  status("payStatus", "Vérification du paiement…");
  try {
    const { res, data } = await post(CHECKOUT, { action:"verify", order_id:order }, s.access_token);
    if (!res.ok) throw new Error(data.error || "Vérification impossible pour le moment.");
    await showAccount();
    if (data.status === "paid") status("payStatus", data.message || "Paiement confirmé.");
    else status("payStatus", "Paiement pas encore confirmé. Ne paie pas une deuxième fois : recharge cette page dans quelques instants.", true);
    if (data.status === "paid") history.replaceState({}, "", location.pathname);
  } catch (e) { status("payStatus", e.message + " Ne paie pas une deuxième fois.", true); }
  return true;
}
document.addEventListener("click", e => { const b = e.target.closest("[data-buy]"); if (b) checkout(b.dataset.buy); });

async function fetchProducts(filter = "") {
  const r = await fetch(`${REST}/products?select=${FIELDS}&status=eq.published&order=created_at.desc${filter}`, { headers:{ apikey:KEY } });
  if (!r.ok) throw new Error("Catalogue indisponible (" + r.status + ")");
  return r.json();
}

/* ---------- Accueil / catalogue ---------- */
if ($("products")) {
  let all = [], category = "all";
  const render = () => {
    const q = $("search").value.trim().toLocaleLowerCase("fr");
    const list = all.filter(p => (category === "all" || p.category === category) && (!q || [p.title, p.short_description, p.description].join(" ").toLocaleLowerCase("fr").includes(q)));
    $("products").innerHTML = list.map(p => `<a class="card" href="/produit/${encodeURIComponent(p.slug)}">
      <div class="cover ${p.slug === OFFER ? "wide" : ART.includes(p.slug) ? "art" : "plate"}"><img src="${esc(coverOf(p))}" alt="Couverture : ${esc(p.title)}" loading="lazy">${discountOf(p) && !ART.includes(p.slug) && p.slug !== OFFER ? `<span class="badge">-${discountOf(p)}%</span>` : ""}</div>
      <div class="body"><span class="tag">${esc(CATEGORIES[p.category] || "Ressource")}</span><h3>${esc(p.title)}</h3><p>${esc(p.short_description)}</p><div class="prices">${priceHtml(p)}</div><span class="btn buy full">Découvrir le produit</span></div></a>`).join("")
      || `<div class="empty">${all.length ? "Aucun produit ne correspond à ta recherche." : "Les premiers produits arrivent bientôt."}</div>`;
  };
  fetchProducts().then(d => { all = d; render(); }).catch(() => { $("products").innerHTML = '<div class="empty">Impossible de charger le catalogue. Réessaie dans un instant.</div>'; });
  $("search").addEventListener("input", render);
  document.querySelectorAll(".chip").forEach(c => c.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === c));
    category = c.dataset.category; render();
  }));
}

/* Offre limitée : pourcentage calculé par le serveur à partir des ventes payées. Rien n'est affiché s'il est indisponible. */
async function showStock(productId) {
  try {
    const r = await fetch(GUEST + "?product_id=" + encodeURIComponent(productId));
    const d = await r.json();
    if (!r.ok || d.product_id !== productId || !Number.isFinite(d.remaining_percent)) return;
    document.querySelectorAll("[data-stock-percent]").forEach(n => n.textContent = d.remaining_percent);
    $("stock").hidden = false; $("barStock").hidden = false;
    requestAnimationFrame(() => { $("stockFill").style.width = d.remaining_percent + "%"; });
    if (d.sold_out) document.querySelectorAll("[data-buy]").forEach(b => { b.disabled = true; b.textContent = "Offre terminée"; });
  } catch {}
}

/* Sessions d’accompagnement : clôture le 31 janvier 2027 à minuit (Abidjan), puis tous les 40 jours. Le prix ne change pas. */
if ($("countdown")) {
  const FIRST = Date.UTC(2027, 0, 31, 23, 59, 59), CYCLE = 40 * 86400000;
  const tick = () => {
    const now = Date.now(), end = FIRST + Math.max(0, Math.ceil((now - FIRST) / CYCLE)) * CYCLE;
    let s = Math.max(0, Math.floor((end - now) / 1000));
    for (const [id, unit] of [["cdd", 86400], ["cdh", 3600], ["cdm", 60], ["cds", 1]]) { $(id).textContent = String(Math.floor(s / unit)).padStart(2, "0"); s %= unit; }
    document.querySelector("[data-session-date]").textContent = new Date(end).toLocaleDateString("fr-FR", { day:"numeric", month:"long", year:"numeric", timeZone:"Africa/Abidjan" });
    $("countdown").hidden = false;
  };
  tick(); setInterval(tick, 1000);
}

/* ---------- Page produit ---------- */
if ($("product")) {
  const slug = decodeURIComponent(location.pathname.split("/").filter(Boolean).pop() || "").replace(/\.html$/, "");
  const unavailable = text => { $("product").hidden = true; $("unavailable").hidden = false; $("unavailable").textContent = text; };
  fetchProducts("&slug=eq." + encodeURIComponent(slug)).then(([p]) => {
    if (!p) return unavailable("Ce produit n’est pas disponible pour le moment.");
    document.title = p.title + " — Melchior Fogué";
    $("pTitle").textContent = p.title;
    $("pCategory").textContent = CATEGORIES[p.category] || "Ressource numérique";
    $("pSummary").textContent = p.short_description || "";
    /* Aucun compteur de places : le stock restant n’est pas calculé par le serveur. */
    $("pDescription").textContent = ((ART.includes(p.slug) ? p.short_description : p.description) || p.short_description || "").replace(/[^.]*\b\d+\s+places[^.]*\.?/gi, "").trim();
    if (ART.includes(p.slug)) $("pCover").parentElement.className = "p-cover art";
    $("pCover").src = coverOf(p); $("pCover").alt = "Couverture : " + p.title;
    $("pPrices").innerHTML = priceHtml(p);
    $("barPrices").innerHTML = `<span class="price">${money(p.price_xof)}</span>` + (discountOf(p) ? `<span class="old">${money(p.original_price_xof)}</span>` : "");
    document.querySelectorAll("[data-buy]").forEach(b => { b.dataset.buy = p.id; b.disabled = false; });
    showStock(p.id);
    /* Contenu propre à l’ebook IA : masqué pour les autres produits. */
    if (slug !== "generer-argent-avec-ia-de-zero") document.querySelectorAll("[data-only-ai]").forEach(n => n.remove());
  }).catch(() => unavailable("Impossible de charger ce produit. Réessaie dans un instant."));
}

refreshAccountButtons();
verifyReturn();

/* ---------- Aide : chat automatique sur le fonctionnement de la boutique (réponses préparées, sans service externe) ---------- */
const WA = ["Écrire à Melchior sur WhatsApp", "https://wa.me/2250777059301"];
const FAQ = [
  { id:"acheter", label:"Comment acheter ?", keys:["acheter","achat","commander","commande","comment ca marche","fonctionne"], text:"1. Choisis un produit dans la boutique.\n2. Touche « Acheter maintenant ».\n3. Indique ton adresse email deux fois.\n4. Paie sur la page de paiement.\n5. Après confirmation du paiement, tu reçois ton accès par email.", link:["Voir la boutique", "/boutique.html#boutique"] },
  { id:"paiement", label:"Paiement", keys:["paiement","payer","paye","mobile money","wave","orange","mtn","moov","carte","saspay","securise"], text:"Le paiement se fait en ligne sur la page SasPay, qui affiche les moyens de paiement disponibles.\nSi ton paiement reste « en attente », ne paie pas une deuxième fois : contacte-nous.", link:WA },
  { id:"compte", label:"Faut-il un compte ?", keys:["compte","inscription","inscrire","sans connexion"], text:"Non. Tu peux payer sans te connecter : ton adresse email suffit au moment de payer." },
  { id:"livraison", label:"Livraison", keys:["livraison","recevoir","recu","recois","quand","delai","telecharger","telechargement","pdf"], text:"Ton produit (PDF) est envoyé à l’adresse email indiquée, après confirmation du paiement.\nTu le retrouves aussi dans « Mon espace client » en te connectant avec la même adresse." },
  { id:"email", label:"Email non reçu", keys:["pas recu","rien recu","non recu","spam","indesirable","pas arrive","introuvable","probleme"], text:"Regarde dans les courriers indésirables et vérifie l’adresse saisie. Ne paie pas une deuxième fois.\nSi tu ne trouves rien, envoie-nous ton adresse email et l’heure du paiement.", link:WA },
  { id:"espace", label:"Mon espace client", keys:["espace","connexion","connecter","code","mot de passe","mes achats"], text:"Touche « Mes achats » ou « Se connecter », saisis ton email, puis le code reçu. Il n’y a pas de mot de passe.", link:["Ouvrir mon espace", "#mon-espace"] },
  { id:"prix", label:"Produits et prix", keys:["prix","combien","cout","tarif","produit","ebook","livre","promo","reduction","place","stock"] },
  { id:"accompagnement", label:"Accompagnement", keys:["accompagnement","coaching","zoom","3 jours"], text:"L’accompagnement de 3 jours est inclus uniquement avec l’ebook « Générer de l’argent avec l’IA en partant de zéro ». Après ton paiement, réponds à l’email de confirmation avec ton numéro WhatsApp et tes disponibilités.\nLes inscriptions à chaque session ferment tous les 40 jours ; après la clôture, tu rejoins la session suivante." },
  { id:"dv", label:"DV Loterie", keys:["dv","loterie","visa","green card","usa","americain"], text:"Le guide sert à préparer ton dossier. Au 29 décembre 2026, les inscriptions DV-2027 ne sont pas ouvertes. Le guide est indépendant du gouvernement américain et ne garantit ni sélection ni visa.", link:["Voir le guide", "/produit/guide-pratique-dv-loterie-usa"] },
  { id:"remboursement", label:"Remboursement", keys:["rembourse","remboursement","annuler","retour"], text:"Pour une demande de remboursement ou une erreur de paiement, parle directement à Melchior.", link:WA },
  { id:"revenus", label:"Résultats", keys:["garanti","garantie","gagner","revenu","resultat","arnaque","fiable"], text:"Aucun résultat ni revenu n’est garanti : cela dépend de ton travail et de ton contexte.", link:["Découvrir le parcours de Melchior", "/boutique.html#a-propos"] },
  { id:"contact", label:"Contacter Melchior", keys:["contact","whatsapp","numero","appeler","joindre","melchior","humain"], text:"WhatsApp : +225 07 77 05 93 01\nEmail : nlacademy.campus@gmail.com", link:WA }
];
const QUICK = ["acheter","prix","livraison","email","paiement","contact"];
const plain = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’'?!.,;:-]/g, " ").replace(/\s+/g, " ");
document.body.insertAdjacentHTML("beforeend", `
<button class="help-btn" id="helpBtn" type="button" aria-expanded="false" aria-controls="helpPanel">💬 Besoin d’aide ?</button>
<section class="help" id="helpPanel" role="dialog" aria-label="Aide de la boutique" hidden>
 <div class="help-head"><span><img src="/assets/logo-mfshop.png" alt=""><b>Aide MF Shop · réponses automatiques</b></span><button id="helpClose" type="button" aria-label="Fermer">×</button></div>
 <div class="chat-log" id="chatLog" aria-live="polite"></div>
 <div class="chat-quick" id="chatQuick">${QUICK.map(id => `<button type="button" data-q="${id}">${esc(FAQ.find(f => f.id === id).label)}</button>`).join("")}</div>
 <form class="chat-form" id="chatForm"><input id="chatInput" maxlength="200" placeholder="Écris ta question…" aria-label="Ta question"><button>Envoyer</button></form>
</section>`);
function say(text, who, link) {
  const n = document.createElement("div"); n.className = "msg " + who; n.textContent = text;
  if (link) { const a = document.createElement("a"); a.textContent = link[0] + " →"; a.href = link[1]; if (link[1].startsWith("https://")) { a.target = "_blank"; a.rel = "noopener"; } n.append(a); }
  $("chatLog").append(n); $("chatLog").scrollTop = n.offsetTop - $("chatLog").offsetTop - 10;
}
async function reply(entry) {
  if (!entry) return say("Je n’ai pas la réponse à cette question. Choisis un sujet ci-dessous ou écris à Melchior.", "bot", WA);
  if (entry.id !== "prix") return say(entry.text, "bot", entry.link);
  /* Prix lus en direct dans le catalogue pour rester exacts. */
  try {
    const list = await fetchProducts();
    say(list.map(p => `• ${p.title} : ${money(p.price_xof)}`).join("\n") || "Aucun produit disponible pour le moment.", "bot", ["Voir la boutique", "/boutique.html#boutique"]);
  } catch { say("Je n’arrive pas à lire les prix pour le moment.", "bot", ["Voir la boutique", "/boutique.html#boutique"]); }
}
function find(question) {
  const q = " " + plain(question) + " ";
  let best = null, score = 0;
  FAQ.forEach(f => { const s = f.keys.reduce((n, k) => n + (q.includes(" " + k) ? k.length : 0), 0); if (s > score) { best = f; score = s; } });
  return best;
}
function toggleHelp(open) {
  $("helpPanel").hidden = !open; $("helpBtn").setAttribute("aria-expanded", open);
  if (open && !$("chatLog").children.length) say("Bonjour 👋 Pose-moi ta question sur la boutique : achat, paiement, livraison, espace client…", "bot");
}
$("helpBtn").addEventListener("click", () => toggleHelp($("helpPanel").hidden));
$("helpClose").addEventListener("click", () => toggleHelp(false));
$("chatQuick").addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (!b) return; say(b.textContent, "me"); reply(FAQ.find(f => f.id === b.dataset.q)); });
$("chatForm").addEventListener("submit", e => { e.preventDefault(); const v = $("chatInput").value.trim(); if (!v) return; $("chatInput").value = ""; say(v, "me"); reply(find(v)); });
$("chatLog").addEventListener("click", e => { if (e.target.getAttribute("href") === "#mon-espace") { e.preventDefault(); toggleHelp(false); showAccount(); } });
