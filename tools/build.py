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
<link rel="stylesheet" href="/assets/boutique.css"></head>'''

HEADER = '''<header><div class="wrap bar">
<a class="brand" href="/boutique.html"><span class="logo">MF</span><span class="name">Melchior Fogué</span></a>
<nav class="links"><a href="/boutique.html">Accueil</a><a href="/boutique.html#boutique">Boutique</a><a href="/boutique.html#a-propos">À propos</a><a href="#" data-account>Mon espace client</a></nav>
<button class="btn gold" type="button" data-login>Se connecter</button></div></header>'''

FOOTER = '''<footer><div class="wrap"><span>© 2026 Melchior Fogué · Boutique digitale</span>
<span><a href="/index.html">Masterclasses</a> · <a href="https://wa.me/22577059301">WhatsApp : +225 77 05 93 01</a> · <a href="mailto:nlacademy.campus@gmail.com">Email</a></span></div></footer>
<script src="/assets/boutique.js"></script></body></html>
'''

home = head("Boutique digitale — Melchior Fogué", "Ebooks, formations et ressources pratiques de Melchior Fogué.", SITE + "/boutique.html", "/assets/og-boutique.png") + '<body>' + HEADER + '''
<section class="hero vivid"><div class="glow g1"></div><div class="glow g2"></div><div class="wrap">
<div class="ring"><img class="avatar" src="/melchior-fogue.webp" alt="Melchior Fogué" width="96" height="96"></div><div class="who">Melchior Fogué</div>
<h1>Transforme tes idées en compétences et tes compétences en <em>opportunités.</em></h1>
<p>Découvre des ebooks, formations et ressources pratiques pour développer tes compétences, utiliser l’intelligence artificielle et créer de nouvelles opportunités.</p>
<div class="cta"><a class="btn gold shine" href="#boutique">Découvrir la boutique</a><a class="btn glass" href="#a-propos">Mon parcours</a></div>
<ul class="domains"><li>🤖 IA</li><li>🎓 EdTech</li><li>💳 FinTech</li><li>🍲 FoodTech</li><li>🚀 SaaS</li></ul>
<a class="hero-book" href="/produit/generer-argent-avec-ia-de-zero"><img src="/assets/cover-generer-argent-ia.png" alt="" width="750" height="1000"><span><small>À la une</small><b>Générer de l’argent avec l’IA en partant de zéro</b><i>Voir l’ebook →</i></span></a>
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

def product(title, desc, url, image):
    return head(title, desc, url, image) + '<body class="has-buybar">' + HEADER + '''
<div class="wrap"><p class="empty" id="unavailable" style="margin:30px 0" hidden></p></div>
<main class="wrap product" id="product">
<div class="p-cover plate"><img id="pCover" src="/assets/cover-default.png" alt="" width="750" height="1000"></div>
<aside class="p-buy panel"><span class="tag" id="pCategory"></span><h1 id="pTitle">Chargement…</h1><p id="pSummary" style="margin:0"></p>
<div class="prices" id="pPrices"></div><div class="stock" id="stock" hidden><div class="stock-row"><span>Offre limitée</span><b><span data-stock-percent></span> % restant</b></div><div class="stock-bar"><i id="stockFill"></i></div></div>
<button class="btn gold full" type="button" data-buy="" disabled>Acheter maintenant</button>
<ul class="facts"><li>Paiement en ligne sécurisé</li><li>Accès envoyé par email après confirmation</li><li data-only-ai>Format PDF</li><li data-only-ai>3 jours d’accompagnement par Melchior Fogué</li></ul></aside>
<div class="p-info">
<section class="panel"><h2>Présentation</h2><p id="pDescription"></p></section>
<section class="panel" data-only-ai><h2>Ce que tu obtiens</h2><ul><li>L’ebook PDF pour apprendre à démarrer avec l’intelligence artificielle en partant de zéro.</li><li>Un accompagnement humain et individuel, assuré directement par Melchior Fogué pendant 3 jours.</li><li>Des échanges sur WhatsApp et Zoom.</li></ul></section>
<section class="panel" data-only-ai><h2>Au sommaire de l’ebook</h2><ol><li>Comprendre comment l’IA peut aider à gagner de l’argent</li><li>Choisir une méthode adaptée à son niveau</li><li>Sept idées d’activités concrètes</li><li>Les outils et les bons réflexes</li><li>Créer une offre que les clients comprennent</li><li>Trouver ses premiers clients</li><li>Transformer une vente en activité durable</li><li>Plan d’action sur 30 jours</li><li>Prompts prêts à utiliser</li><li>Modèles pratiques et checklist</li></ol></section>
<section class="panel" data-only-ai><h2>L’accompagnement de 3 jours</h2><ol><li>Après ton paiement, tu reçois un email de confirmation.</li><li>Réponds à cet email avec ton numéro WhatsApp et tes disponibilités.</li><li>L’accompagnement s’organise sur WhatsApp et Zoom.</li></ol></section>
<section class="panel"><h2>Paiement et livraison</h2><p>Le paiement se fait sur une page sécurisée. Ton accès est activé uniquement après confirmation du paiement, puis envoyé à l’adresse email que tu indiques au moment de payer.</p></section>
<section class="panel"><h2>Questions fréquentes</h2>
<details><summary>Faut-il créer un compte pour payer ?</summary><p>Non. Indique simplement ton adresse email : c’est là que tu reçois ton produit.</p></details>
<details><summary>Quand vais-je recevoir mon produit ?</summary><p>Après la confirmation du paiement, par email.</p></details>
<details><summary>Je n’ai pas reçu l’email, que faire ?</summary><p>Vérifie tes courriers indésirables, ne paie pas une deuxième fois, puis contacte-nous sur WhatsApp.</p></details>
<details data-only-ai><summary>Des revenus sont-ils garantis ?</summary><p>Non. Aucun résultat ni revenu n’est garanti : cela dépend de ton travail et de ton contexte.</p></details></section>
</div></main>
<div class="buybar"><div><div id="barPrices"></div><small class="bar-stock" id="barStock" hidden>Offre limitée : <span data-stock-percent></span> % restant</small></div><button class="btn gold" type="button" data-buy="" disabled>Acheter maintenant</button></div>
''' + FOOTER

(R / "produit.html").write_text(product("Produit — Boutique Melchior Fogué", "Ressources numériques de Melchior Fogué.", SITE + "/boutique.html", "/assets/og-boutique.png"), encoding="utf-8")
(R / "p" / f"{SLUG}.html").write_text(product("Générer de l’argent avec l’IA en partant de zéro", "Ebook PDF + 3 jours d’accompagnement individuel sur WhatsApp et Zoom avec Melchior Fogué.", f"{SITE}/produit/{SLUG}", "/assets/og-generer-argent-ia.png"), encoding="utf-8")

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
