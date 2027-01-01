"""Génère boutique.html, produit.html, la page partageable du produit et les images."""
import pathlib
from PIL import Image, ImageDraw, ImageFont
R = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://melchior-fogue-masterclasses.vercel.app"
SLUG = "generer-argent-avec-ia-de-zero"

def head(title, desc, url, image):
    return f'''<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#10172b"><title>{title}</title><meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Melchior Fogué"><meta property="og:locale" content="fr_FR">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}{image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/logo-mfshop.png"><link rel="apple-touch-icon" href="/assets/logo-mfshop.png">
<link rel="stylesheet" href="/assets/boutique.css"></head>'''

HEADER = '''<header><div class="wrap bar">
<a class="brand" href="/boutique.html"><img class="logo" src="/assets/logo-mfshop.png" alt="MF Shop" width="46" height="46"><span class="name">Melchior Fogué</span></a>
<nav class="links"><a href="/boutique.html">Accueil</a><a href="/boutique.html#boutique">Boutique</a><a href="/boutique.html#a-propos">À propos</a><a href="#" data-account>Mon espace client</a></nav>
<button class="btn gold" type="button" data-login>Se connecter</button></div>
<nav class="mnav wrap"><a href="/boutique.html">🏠<br>Accueil</a><a href="/boutique.html#boutique">🛍️<br>Boutique</a><a href="/boutique.html#a-propos">👤<br>À propos</a><a href="#" data-account>📚<br>Mes achats</a></nav></header>'''

FOOTER = '''<footer><div class="wrap"><span>© 2026 Melchior Fogué · Boutique digitale</span>
<span><a href="/index.html">Masterclasses</a> · <a href="https://wa.me/2250777059301">WhatsApp : +225 07 77 05 93 01</a> · <a href="mailto:nlacademy.campus@gmail.com">Email</a></span></div></footer>
<script src="/assets/boutique.js"></script></body></html>
'''

home = head("Boutique digitale — Melchior Fogué", "Ebooks, formations et ressources pratiques de Melchior Fogué.", SITE + "/boutique.html", "/assets/og-boutique.png") + '<body>' + HEADER + '''
<section class="hero vivid"><div class="glow g1"></div><div class="glow g2"></div><div class="wrap">
<div class="ring"><img class="avatar" src="/melchior-fogue.webp" alt="Melchior Fogué" width="96" height="96"></div><div class="who">Melchior Fogué</div>
<h1>Transforme tes idées en compétences et tes compétences en <em>opportunités.</em></h1>
<p>Découvre des ebooks, formations et ressources pratiques pour développer tes compétences, utiliser l’intelligence artificielle et créer de nouvelles opportunités.</p>
<div class="cta"><a class="btn gold shine" href="#boutique">Découvrir la boutique</a><a class="btn glass" href="#a-propos">Mon parcours</a></div>
<ul class="domains"><li>🤖 IA</li><li>🎓 EdTech</li><li>💳 FinTech</li><li>🍲 FoodTech</li><li>🚀 SaaS</li></ul>
<a class="hero-book" href="/produit/generer-argent-avec-ia-de-zero"><img src="/assets/offre-ia.jpg" alt="" width="1200" height="750"><span><small>À la une</small><b>Générer de l’argent avec l’IA en partant de zéro</b><i>Voir l’ebook →</i></span></a>
</div></section>
<section class="block wrap" id="nouveautes"><h2>🔥 À découvrir maintenant</h2>
<img class="banner" src="/assets/banner-nouveautes.jpg" alt="Les ebooks L’Art de la vente et du Closing et Guide pratique à la DV Loterie, par Melchior Fogué" width="1536" height="1024">
<div class="promos">
<article class="promo p-sale"><a href="/produit/art-vente-closing"><img src="/assets/cover-vente-closing.jpg" alt="L’Art de la vente et du Closing" width="710" height="952" loading="lazy"></a><div><h3>Arrête de perdre des ventes sur « Je vais réfléchir »</h3><p>Questions, objections, scripts WhatsApp et méthode C.L.O.S.E.R. pour vendre sans forcer.</p><div class="prices"><span class="price">2 000 FCFA</span></div><a class="btn buy full" href="/produit/art-vente-closing">Je veux ce guide →</a></div></article>
<article class="promo p-dv"><a href="/produit/guide-pratique-dv-loterie-usa"><img src="/assets/cover-dv-loterie.jpg" alt="Guide pratique à la DV Loterie de USA" width="734" height="974" loading="lazy"></a><div><h3>Prépare ton dossier DV Loterie avant l’ouverture</h3><p>Conditions, documents, photo et formulaire : sois prêt le jour venu.</p><div class="prices"><span class="price">1 899 FCFA</span><span class="old">10 000 FCFA</span><span class="off">-81%</span></div><a class="btn buy full" href="/produit/guide-pratique-dv-loterie-usa">Je me prépare →</a></div></article>
</div></section>
<section class="block wrap" id="boutique"><h2>Boutique</h2>
<input class="search" id="search" type="search" placeholder="Rechercher un produit…" aria-label="Rechercher un produit">
<div class="filters"><button class="chip on" data-category="all">Tout</button><button class="chip" data-category="ebook">Ebooks</button><button class="chip" data-category="formation">Formations</button><button class="chip" data-category="template">Templates</button><button class="chip" data-category="masterclass">Masterclasses</button><button class="chip" data-category="pack_ia">Packs IA</button></div>
<div class="grid" id="products" aria-live="polite"><div class="empty">Chargement des produits…</div></div></section>
<section class="block wrap"><h2>Comment acheter ?</h2><div class="steps">
<div class="panel"><b>1. Choisis ton produit</b><span>Consulte sa page détaillée.</span></div>
<div class="panel"><b>2. Indique ton email</b><span>Aucun compte à créer avant de payer.</span></div>
<div class="panel"><b>3. Paie en ligne</b><span>Sur la page de paiement sécurisée.</span></div>
<div class="panel"><b>4. Reçois ton accès</b><span>Par email, après confirmation du paiement.</span></div></div></section>
<section class="block wrap" id="a-propos"><div class="panel about">
<div class="about-head"><img src="/melchior-fogue.webp" alt="Melchior Fogué" width="60" height="60"><div><h2>À propos</h2><span>Entrepreneur technologique</span></div></div>
<p>Je suis entrepreneur technologique : EdTech, FinTech, FoodTech, création de solutions numériques et de SaaS, avec une expertise en intelligence artificielle.</p>
<ol class="timeline"><li><b>À 14 ans</b>Je commence mon parcours, puis je crée plusieurs solutions numériques et technologiques.</li><li><b>2021</b>Je crée un robot intelligent à système hydraulique pour le déplacement d’objets.</li><li><b>2023</b>Je lance NLAcademy, l’une des structures EdTech d’Afrique francophone.</li><li><b>2025</b>Je crée NL Agent, un agent IA qui t’aide dans tes tâches quotidiennes. Il te permet d’avoir une équipe d’agents IA qui travaille pour toi ou ton entreprise 24 h/24 et 7 j/7, sans salaire ni plainte. Son utilisation est gratuite au départ.</li><li><b>Aujourd’hui</b>Je travaille sur plusieurs gros projets d’innovation dans la FinTech. Je crée aussi du contenu et je suis présent sur les réseaux.</li></ol>
<p class="highlight">J’ai généré plusieurs millions de FCFA uniquement grâce à l’IA.</p>
<p>Je ne suis pas là juste pour te vendre mon secret, mais pour te donner de la valeur presque gratuitement et t’accompagner. Je réponds personnellement à tout le monde : mon WhatsApp est en pied de page.</p>
<p class="note">Mon parcours ne garantit pas tes résultats : ils dépendent de ton travail et de ton contexte.</p>
</div></section>
''' + FOOTER
(R / "boutique.html").write_text(home, encoding="utf-8")

def banner(cls, kicker, head_, text):
    return f'<div class="pbanner {cls}"><small>{kicker}</small><h2>{head_}</h2><p>{text}</p></div>'

BANNER = {
 "art-vente-closing": banner("p-sale", "Manuel pratique de vente et closing", "Vends sans forcer. Conclus avec confiance.", "Pour entrepreneurs, commerciaux, freelances et créateurs : apprends à écouter, questionner et mener ton prospect à une décision claire."),
 "guide-pratique-dv-loterie-usa": banner("p-dv", "Guide de préparation DV Lottery", "Le jour de l’ouverture, sois prêt.", "La fenêtre d’inscription est courte. Comprends les règles et prépare tes documents à l’avance."),
}
INFO = {
 SLUG: '''<section class="panel" data-only-ai><h2>Ce que tu obtiens</h2><ul><li>L’ebook PDF pour apprendre à démarrer avec l’intelligence artificielle en partant de zéro.</li><li>Un accompagnement humain et individuel, assuré directement par Melchior Fogué pendant 3 jours.</li><li>Des échanges sur WhatsApp et Zoom.</li></ul></section>
<section class="panel" data-only-ai><h2>Au sommaire de l’ebook</h2><ol><li>Comprendre comment l’IA peut aider à gagner de l’argent</li><li>Choisir une méthode adaptée à son niveau</li><li>Sept idées d’activités concrètes</li><li>Les outils et les bons réflexes</li><li>Créer une offre que les clients comprennent</li><li>Trouver ses premiers clients</li><li>Transformer une vente en activité durable</li><li>Plan d’action sur 30 jours</li><li>Prompts prêts à utiliser</li><li>Modèles pratiques et checklist</li></ol></section>
<section class="panel" data-only-ai><h2>L’accompagnement de 3 jours</h2><ol><li>Après ton paiement, tu reçois un email de confirmation.</li><li>Réponds à cet email avec ton numéro WhatsApp et tes disponibilités.</li><li>L’accompagnement s’organise sur WhatsApp et Zoom.</li></ol><p>Il fonctionne par session : les inscriptions ferment tous les 40 jours. Après la clôture, les nouveaux achats rejoignent la session suivante.</p></section>
''',
 "art-vente-closing": '''<section class="panel"><h2>Ce que tu vas apprendre</h2><ul class="checks"><li>Poser les questions qui révèlent le vrai besoin</li><li>Répondre à « C’est trop cher » et « Je vais réfléchir »</li><li>Utiliser le silence après l’annonce du prix</li><li>Conclure avec la méthode C.L.O.S.E.R.</li><li>T’inspirer de scripts prêts pour WhatsApp et la relance</li><li>T’entraîner avec des exercices, 50 questions et une checklist</li></ul></section>
<section class="panel"><h2>Au sommaire</h2><ol><li>La vraie nature de la vente</li><li>La psychologie de la décision</li><li>Influencer sans pression</li><li>Les questions qui font vendre</li><li>Écouter pour mieux vendre</li><li>Transformer une offre en valeur</li><li>Le pouvoir du silence</li><li>Traiter les objections</li><li>Désamorcer le « Je vais réfléchir »</li><li>Le closing naturel</li><li>Faire émerger la décision</li><li>Les erreurs qui tuent une vente</li><li>Les scripts du closer</li><li>Le système C.L.O.S.E.R.</li><li>Exercices pratiques</li><li>Les 50 questions puissantes</li><li>Conclusion</li></ol></section>
''',
 "guide-pratique-dv-loterie-usa": '''<section class="panel warn"><h2>⚠️ À lire avant d’acheter</h2><p>Au 29 décembre 2026, les inscriptions DV-2027 ne sont pas ouvertes et aucune date officielle n’est confirmée. Ce guide sert à te préparer. Il est indépendant du gouvernement américain et ne garantit ni sélection ni visa. La candidature se fait uniquement sur dvprogram.state.gov.</p></section>
<section class="panel"><h2>Ce que contient le guide (12 pages)</h2><ul class="checks"><li>Comprendre la DV Lottery en français simple</li><li>Vérifier les conditions de participation</li><li>Préparer ses documents avec une checklist</li><li>Comprendre les exigences de la photo</li><li>Les 8 étapes de la candidature</li><li>Les erreurs et arnaques à éviter</li><li>Vérifier les résultats et connaître la suite, dont le DS-260</li><li>Les sources officielles et une fiche de suivi</li></ul></section>
''',
}

def offer_layout(html):
    a = html.index('<div class="p-cover plate">'); b = html.index('<div class="p-info">')
    block = html[a:b]
    top = ('<div class="offer-head"><span class="tag" id="pCategory"></span><h1 id="pTitle">Chargement…</h1></div>\n'
           '<div class="p-cover offer"><img id="pCover" src="/assets/offre-ia.jpg" alt="" width="1200" height="750"></div>\n')
    buy = block[block.index('<aside'):].replace('<span class="tag" id="pCategory"></span><h1 id="pTitle">Chargement…</h1>', '')
    buy = buy.replace('<span>Offre limitée</span><b><span data-stock-percent></span> % restant</b>', '<b><span data-stock-percent></span> % restant</b>')
    buy = buy.replace('<i id="stockFill"></i></div>', '<i id="stockFill"></i></div><p class="urgent">🔥 Offre limitée à 50 places</p>')
    count = ('<div class="countdown" id="countdown" hidden><p class="cd-title">Clôture des inscriptions à la session dans</p><div class="cd-row">'
             + ''.join(f'<span><b id="cd{k}">0</b><small>{n}</small></span>' for k, n in [("d", "Jours"), ("h", "Heures"), ("m", "Minutes"), ("s", "Secondes")])
             + '</div><p class="cd-note">Achète avant le <b data-session-date></b> pour rejoindre cette session d’accompagnement.</p></div>\n')
    buy = buy.replace('<button class="btn gold full" type="button" data-buy=""', count + '<button class="btn gold full" type="button" data-buy=""')
    return (html[:a] + top + buy + html[b:]).replace('class="wrap product" id="product"', 'class="wrap product offer-page" id="product"')

def product(title, desc, url, image, slug=None):
    page = _product(title, desc, url, image, slug)
    return offer_layout(page) if slug == SLUG else page

def _product(title, desc, url, image, slug=None):
    return head(title, desc, url, image) + '<body class="has-buybar">' + HEADER + '''
<div class="wrap"><p class="empty" id="unavailable" style="margin:30px 0" hidden></p></div>
<main class="wrap product" id="product">
''' + BANNER.get(slug, '') + '''
<div class="p-cover plate"><img id="pCover" src="/assets/cover-default.png" alt="" width="750" height="1000"></div>
<aside class="p-buy panel"><span class="tag" id="pCategory"></span><h1 id="pTitle">Chargement…</h1><p id="pSummary" style="margin:0"></p>
<div class="prices" id="pPrices"></div><div class="stock" id="stock" hidden><div class="stock-row"><span>Offre limitée</span><b><span data-stock-percent></span> % restant</b></div><div class="stock-bar"><i id="stockFill"></i></div></div>
<button class="btn gold full" type="button" data-buy="" disabled>Acheter maintenant</button>
<ul class="facts"><li>Paiement en ligne sécurisé</li><li>Accès envoyé par email après confirmation</li><li>Format PDF</li>''' + ('<li>3 jours d’accompagnement par Melchior Fogué</li>' if slug == SLUG else '') + '''</ul></aside>
<div class="p-info">
<section class="panel"><h2>Présentation</h2><p id="pDescription"></p></section>
''' + INFO.get(slug, '') + '''<section class="panel"><h2>Paiement et livraison</h2><p>Le paiement se fait sur une page sécurisée. Ton accès est activé uniquement après confirmation du paiement, puis envoyé à l’adresse email que tu indiques au moment de payer.</p></section>
<section class="panel"><h2>Questions fréquentes</h2>
<details><summary>Faut-il créer un compte pour payer ?</summary><p>Non. Indique simplement ton adresse email : c’est là que tu reçois ton produit.</p></details>
<details><summary>Quand vais-je recevoir mon produit ?</summary><p>Après la confirmation du paiement, par email.</p></details>
<details><summary>Je n’ai pas reçu l’email, que faire ?</summary><p>Vérifie tes courriers indésirables, ne paie pas une deuxième fois, puis contacte-nous sur WhatsApp.</p></details>
''' + ('' if slug != SLUG else '''<details><summary>Des revenus sont-ils garantis ?</summary><p>Non. Aucun résultat ni revenu n’est garanti : cela dépend de ton travail et de ton contexte.</p></details>''') + '''</section>
</div></main>
<div class="buybar"><div><div id="barPrices"></div><small class="bar-stock" id="barStock" hidden>Offre limitée : <span data-stock-percent></span> % restant</small></div><button class="btn gold" type="button" data-buy="" disabled>Acheter maintenant</button></div>
''' + FOOTER

(R / "produit.html").write_text(product("Produit — Boutique Melchior Fogué", "Ressources numériques de Melchior Fogué.", SITE + "/boutique.html", "/assets/og-boutique.png"), encoding="utf-8")
(R / "p" / f"{SLUG}.html").write_text(product("Générer de l’argent avec l’IA en partant de zéro", "Ebook PDF + 3 jours d’accompagnement individuel sur WhatsApp et Zoom avec Melchior Fogué.", f"{SITE}/produit/{SLUG}", "/assets/og-offre-ia.jpg", SLUG), encoding="utf-8")
for _slug, _title, _desc, _og in [
    ("art-vente-closing", "L’Art de la vente et du Closing", "Vends sans forcer : questions, objections, scripts et méthode C.L.O.S.E.R. Ebook PDF par Melchior Fogué.", "/assets/og-vente-closing.jpg"),
    ("guide-pratique-dv-loterie-usa", "Guide pratique à la DV Loterie de USA", "Guide indépendant pour préparer ton dossier DV Lottery. Aucune sélection garantie.", "/assets/og-dv-loterie.jpg")]:
    (R / "p" / f"{_slug}.html").write_text(product(_title, _desc, f"{SITE}/produit/{_slug}", _og, _slug), encoding="utf-8")

# Images (typographiques, palette de la marque)
NAVY, GOLD, WHITE = "#10172b", "#f0bd4f", "#ffffff"
F = "/usr/share/fonts/truetype/google-fonts/Poppins-"
def font(w, s): return ImageFont.truetype(F + w + ".ttf", s)
def art(name, size, lines, big, sub):
    im = Image.new("RGB", size, NAVY); d = ImageDraw.Draw(im); W, H = size
    d.ellipse((W - 420, -300, W + 220, 340), outline=GOLD, width=3)
    d.rounded_rectangle((80, 70, 170, 160), 24, fill=GOLD)
    d.text((125, 115), "MF", font=font("Bold", 38), fill=NAVY, anchor="mm")
    d.text((195, 115), "MELCHIOR FOGUÉ", font=font("Bold", 30), fill=WHITE, anchor="lm")
    y = H - 150 - len(lines) * big * 1.2
    for i, line in enumerate(lines):
        d.text((80, y + i * big * 1.2), line, font=font("Bold", big), fill=GOLD if i == len(lines) - 1 else WHITE)
    d.text((80, H - 100), sub, font=font("Regular", 30), fill="#c8cede")
    im.save(R / "assets" / name, optimize=True)
title = ["Générer de l’argent", "avec l’IA", "en partant de zéro"]
og = Image.new("RGB", (1200, 630), NAVY); d = ImageDraw.Draw(og)
book = Image.open(R / "assets" / "cover-generer-argent-ia.png").resize((405, 540), Image.LANCZOS); og.paste(book, (90, 45))
for i, t in enumerate(["Générer de", "l’argent avec", "l’IA en partant", "de zéro"]): d.text((560, 110 + i * 82), t, font=font("Bold", 62), fill=GOLD if i > 1 else WHITE)
d.text((560, 480), "Ebook PDF + accompagnement 3 jours", font=font("Regular", 28), fill="#c8cede")
og.save(R / "assets" / "og-generer-argent-ia.png", optimize=True)
art("og-boutique.png", (1200, 630), ["Boutique digitale", "Melchior Fogué"], 86, "Ebooks, formations et ressources pratiques")
art("cover-default.png", (1200, 900), ["Ressource", "numérique"], 92, "Boutique Melchior Fogué")
