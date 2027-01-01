"""Vignette de l'offre IA, composée avec la vraie photo de Melchior."""
import base64, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
photo = base64.b64encode((R / "melchior-fogue.webp").read_bytes()).decode()

def page(w, h):
    return f'''<body style="margin:0"><style>
*{{box-sizing:border-box;margin:0;font-family:Poppins,sans-serif}}
.v{{width:{w}px;height:{h}px;position:relative;overflow:hidden;color:#fff;background:radial-gradient(circle at 12% 10%,#2b47c9,#10172b 60%)}}
.ph{{position:absolute;right:0;top:0;width:520px;height:100%;background:url(data:image/webp;base64,{photo}) 50% 8%/cover;-webkit-mask-image:linear-gradient(90deg,transparent,#000 30%)}}
.t{{position:absolute;left:52px;top:0;height:100%;width:660px;display:flex;flex-direction:column;justify-content:center;gap:20px;text-shadow:0 4px 18px #0009}}
.k{{align-self:flex-start;background:#f0bd4f;color:#10172b;font-weight:800;font-size:28px;padding:6px 22px;border-radius:99px;text-shadow:none}}
h1{{font-size:78px;line-height:1.04;font-weight:800}} h1 em{{font-style:normal;color:#ffd45c;display:block}}
.s{{align-self:flex-start;background:linear-gradient(100deg,#d9360b,#c2185b);font-weight:800;font-size:29px;padding:12px 22px;border-radius:14px}}
.by{{position:absolute;right:28px;bottom:26px;background:#10172be6;border:3px solid #f0bd4f;border-radius:18px;padding:10px 22px;text-align:center}}
.by small{{display:block;color:#f0bd4f;font-weight:700;font-size:18px;letter-spacing:3px}} .by b{{font-size:28px}}
</style><div class="v"><div class="ph"></div><div class="t"><span class="k">🚀 EN PARTANT DE ZÉRO</span>
<h1>Génère de l’argent <em>avec l’IA</em></h1><span class="s">Ebook PDF + 3 jours avec moi</span><p style="font-size:27px;font-weight:600">WhatsApp &amp; Zoom · accompagnement individuel</p></div>
<div class="by"><small>AUTEUR</small><b>Melchior Fogué</b></div></div>'''

with sync_playwright() as p:
    b = p.chromium.launch()
    for name, w, h in [("offre-ia.jpg", 1200, 750), ("og-offre-ia.jpg", 1200, 630)]:
        pg = b.new_page(viewport={"width": w, "height": h})
        pg.set_content(page(w, h)); pg.wait_for_timeout(500)
        pg.screenshot(path=str(R / "assets" / name), type="jpeg", quality=86)
    b.close()
