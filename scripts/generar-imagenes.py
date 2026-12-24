"""Genera las imágenes de TallerFlow con Pillow y los glifos de Ionicons (Codex sin cupo)."""
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAIZ = sys.argv[1]
VI = os.path.join(RAIZ, 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons')
MAPA = json.load(open(os.path.join(VI, 'glyphmaps/Ionicons.json'), encoding='utf8'))
TTF = os.path.join(VI, 'Fonts/Ionicons.ttf')
SAL = os.path.join(RAIZ, 'assets/images')

NAR = (249, 115, 22); OXI = (194, 65, 12); CLARO = (253, 186, 116); SUAVE = (255, 237, 213); NOCHE = (67, 20, 7); CREMA = (255, 247, 237)

def degradado(w, h, c1, c2, diag=True):
    im = Image.new('RGBA', (w, h))
    px = im.load()
    for y in range(h):
        for x in range(0, w):
            t = ((x / w) * 0.45 + (y / h) * 0.55) if diag else y / h
            px[x, y] = tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3)) + (255,)
    return im

def degradado_rapido(w, h, c1, c2):
    peq = degradado(64, 64, c1, c2)
    return peq.resize((w, h), Image.BICUBIC)

def glifo(nombre, tam, color, alfa=255):
    f = ImageFont.truetype(TTF, tam)
    ch = chr(MAPA[nombre])
    caja = f.getbbox(ch)
    w, h = caja[2] - caja[0], caja[3] - caja[1]
    im = Image.new('RGBA', (w + 4, h + 4), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((2 - caja[0], 2 - caja[1]), ch, font=f, fill=color + (alfa,))
    return im

def pegar_centro(base, capa, cx, cy):
    base.alpha_composite(capa, (int(cx - capa.width / 2), int(cy - capa.height / 2)))

def sombra(capa, radio=18, alfa=90, desp=(0, 14)):
    s = Image.new('RGBA', (capa.width + radio * 4, capa.height + radio * 4), (0, 0, 0, 0))
    m = capa.split()[3].point(lambda a: a * alfa // 255)
    neg = Image.new('RGBA', capa.size, NOCHE + (255,)); neg.putalpha(m)
    s.alpha_composite(neg, (radio * 2 + desp[0], radio * 2 + desp[1]))
    return s.filter(ImageFilter.GaussianBlur(radio))

def circulo(d, c1, c2):
    g = degradado_rapido(d, d, c1, c2)
    m = Image.new('L', (d, d), 0); ImageDraw.Draw(m).ellipse((0, 0, d - 1, d - 1), fill=255)
    g.putalpha(m)
    return g

def redondeado(w, h, r, c1, c2):
    g = degradado_rapido(w, h, c1, c2)
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=255)
    g.putalpha(m)
    return g

def puntos(base, n, semilla, color, rmin, rmax, alfa=150):
    import random
    r = random.Random(semilla)
    d = ImageDraw.Draw(base)
    W, H = base.size
    for _ in range(n):
        x, y, rr = r.uniform(0.06, 0.94) * W, r.uniform(0.08, 0.92) * H, r.uniform(rmin, rmax)
        d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=color + (alfa,))

def insignia(w, h, principal, extras, semilla, escala=1.0):
    """Ilustración: halo suave, disco naranja con el glifo blanco y medallas con glifos secundarios."""
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    m = min(w, h)
    halo = circulo(int(m * 0.86 * escala), SUAVE, (254, 215, 170)); halo.putalpha(halo.split()[3].point(lambda a: a * 200 // 255))
    pegar_centro(im, halo, w / 2, h / 2)
    puntos(im, 7, semilla, CLARO, m * 0.008, m * 0.02, 200)
    d = int(m * 0.52 * escala)
    disco = circulo(d, (251, 146, 60), OXI)
    pegar_centro(im, sombra(disco, int(m * 0.02), 70), w / 2, h / 2)
    pegar_centro(im, disco, w / 2, h / 2)
    g = glifo(principal, int(d * 0.52), (255, 255, 255))
    pegar_centro(im, g, w / 2, h / 2)
    pos = [(0.73, 0.30), (0.27, 0.72), (0.75, 0.74)]
    for i, e in enumerate(extras[:3]):
        md = int(m * 0.2 * escala)
        x, y = w / 2 + (pos[i][0] - 0.5) * m * escala, h / 2 + (pos[i][1] - 0.5) * m * escala
        med = circulo(md, (255, 255, 255), CREMA)
        pegar_centro(im, sombra(med, int(m * 0.012), 60, (0, 6)), x, y)
        pegar_centro(im, med, x, y)
        pegar_centro(im, glifo(e, int(md * 0.55), OXI if i != 1 else NAR), x, y)
    return im

def guardar(im, ruta, opaco=False):
    p = os.path.join(SAL, ruta)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    if opaco: im = im.convert('RGB')
    im.save(p, optimize=True)
    print(ruta, im.size, os.path.getsize(p) // 1024, 'KB')

def patron(im, glifos, alfa, tam, semilla):
    import random
    r = random.Random(semilla)
    W, H = im.size
    for i in range(14):
        g = glifo(glifos[i % len(glifos)], int(tam * r.uniform(0.7, 1.2)), (255, 255, 255), alfa)
        g = g.rotate(r.uniform(-25, 25), expand=True, resample=Image.BICUBIC)
        im.alpha_composite(g, (int(r.uniform(-0.05, 0.95) * W), int(r.uniform(-0.1, 0.9) * H)))

def ola(im, alto, color, fase=0.0, amp=0.06):
    W, H = im.size
    d = ImageDraw.Draw(im)
    pts = [(x, H - alto + math.sin(x / W * math.pi * 2 + fase) * H * amp) for x in range(0, W + 8, 8)]
    d.polygon(pts + [(W, H), (0, H)], fill=color)

def marca():
    S = 1024
    ic = degradado_rapido(S, S, (251, 146, 60), OXI)
    d = ImageDraw.Draw(ic)
    d.pieslice((-S * 0.3, S * 0.62, S * 1.3, S * 1.9), 180, 360, fill=NOCHE + (255,))
    tab = redondeado(int(S * 0.56), int(S * 0.62), 70, (255, 255, 255), CREMA)
    pegar_centro(ic, sombra(tab, 26, 110), S / 2, S * 0.47)
    pegar_centro(ic, tab, S / 2, S * 0.47)
    pegar_centro(ic, glifo('construct', int(S * 0.34), OXI), S / 2, S * 0.43)
    ch = circulo(int(S * 0.2), (34, 197, 94), (21, 128, 61))
    pegar_centro(ic, ch, S * 0.7, S * 0.7)
    pegar_centro(ic, glifo('checkmark', int(S * 0.13), (255, 255, 255)), S * 0.7, S * 0.7)
    guardar(ic, 'marca/icon.png', True)
    ic.convert('RGB').resize((48, 48), Image.LANCZOS).save(os.path.join(SAL, 'marca/favicon.png'), optimize=True)
    ad = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    tab2 = redondeado(int(S * 0.4), int(S * 0.44), 52, (255, 255, 255), CREMA)
    pegar_centro(ad, tab2, S / 2, S / 2)
    pegar_centro(ad, glifo('construct', int(S * 0.24), OXI), S / 2, S * 0.48)
    guardar(ad, 'marca/adaptive-icon.png')
    sp = degradado_rapido(1284, 2778, (251, 146, 60), OXI)
    ola(sp, 520, NOCHE + (255,), 0.6, 0.02)
    peq = ic.resize((420, 420), Image.LANCZOS)
    m = Image.new('L', (420, 420), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, 419, 419), 96, fill=255); peq.putalpha(m)
    pegar_centro(sp, sombra(peq, 30, 120), 642, 1300)
    pegar_centro(sp, peq, 642, 1300)
    guardar(sp, 'marca/splash.png', True)
    pdf = Image.new('RGBA', (1200, 300), (0, 0, 0, 0))
    banda = redondeado(1200, 300, 60, NAR, OXI)
    pdf.alpha_composite(banda)
    patron(pdf, ['construct', 'settings', 'car-sport', 'speedometer', 'build'], 40, 110, 4)
    peq2 = ic.resize((200, 200), Image.LANCZOS); m2 = Image.new('L', (200, 200), 0); ImageDraw.Draw(m2).rounded_rectangle((0, 0, 199, 199), 46, fill=255); peq2.putalpha(m2)
    pegar_centro(pdf, peq2, 150, 150)
    pdf.putalpha(Image.composite(banda.split()[3], Image.new('L', pdf.size, 0), banda.split()[3]))
    guardar(pdf, 'marca/pdf-marca.png')

def cabeceras():
    for nombre, (w, h), grande in [('cabecera-login', (1536, 977), 'car-sport'), ('cabecera-inicio', (1536, 685), 'construct')]:
        im = degradado_rapido(w, h, (251, 146, 60), OXI)
        patron(im, ['settings', 'construct', 'build', 'speedometer', 'hammer', 'car'], 34, int(h * 0.16), len(nombre))
        g = glifo(grande, int(h * 0.62), (255, 255, 255), 235)
        pegar_centro(im, sombra(g, 24, 90), w * 0.74, h * 0.5)
        pegar_centro(im, g, w * 0.74, h * 0.5)
        ola(im, int(h * 0.16), NOCHE + (255,), 1.2, 0.03)
        guardar(im, f'cabeceras/{nombre}.png', True)
    w, h = 1536, 466
    im = Image.new('RGBA', (w, h), (248, 250, 252, 255))
    capa = degradado_rapido(w, h, (154, 52, 18), NOCHE)
    patron(capa, ['build', 'construct', 'settings', 'hammer', 'car'], 46, int(h * 0.26), 9)
    m = Image.new('L', (w, h), 0)
    ImageDraw.Draw(m).polygon([(x, h * 0.38 + math.sin(x / w * math.pi * 2 + 0.8) * h * 0.08) for x in range(0, w + 8, 8)] + [(w, h), (0, h)], fill=255)
    im.paste(capa, (0, 0), m)
    guardar(im, 'cabeceras/pie-login.png', True)
    cur = Image.new('RGBA', (1000, 400), (0, 0, 0, 0))
    d = ImageDraw.Draw(cur)
    d.ellipse((520, -260, 1360, 420), fill=CLARO + (90,))
    d.ellipse((700, -120, 1240, 300), fill=NAR + (70,))
    guardar(cur, 'decor/card-curve.png')

ILU = {
    'ilustraciones/bienvenida-taller': ('construct', ['car-sport', 'settings', 'checkmark']),
    'ilustraciones/aprobacion': ('checkmark-done', ['document-text', 'create', 'thumbs-up']),
    'ilustraciones/aviso-cliente': ('chatbubbles', ['car-sport', 'notifications', 'checkmark']),
    'ilustraciones/respaldo': ('cloud-upload', ['folder', 'shield-checkmark', 'sync']),
    'ilustraciones/pdf-comprobante': ('receipt', ['cash', 'document-text', 'checkmark']),
    'ilustraciones/fotos-ingreso': ('camera', ['car-sport', 'images', 'search']),
}
VAC = {'ordenes': 'clipboard', 'clientes': 'people', 'vehiculos': 'car-sport', 'catalogo': 'pricetags', 'busqueda': 'search', 'pagos': 'wallet',
       'fotos': 'images', 'proximos': 'calendar', 'historial': 'time', 'usuarios': 'person-add', 'reporte': 'stats-chart', 'avisos': 'notifications',
       'favoritos': 'star', 'ayuda': 'help-buoy'}
CAT = {'motor': 'cog', 'frenos': 'disc', 'suspension': 'swap-vertical', 'electrico': 'flash', 'lubricantes': 'water', 'llantas': 'aperture', 'carroceria': 'car', 'otros': 'construct'}
TIP = {'auto': 'car-sport', 'camioneta': 'bus', 'moto': 'bicycle', 'equipo': 'build'}
BIE = {'recibe': ('car-sport', ['clipboard', 'camera', 'speedometer']), 'repara': ('construct', ['settings', 'pricetags', 'checkmark']), 'entrega': ('key', ['checkmark-done', 'chatbubbles', 'cash'])}

if len(sys.argv) > 2:
    cabeceras(); sys.exit()
marca(); cabeceras()
for i, (r, (p, e)) in enumerate(ILU.items()): guardar(insignia(800, 500, p, e, i), r + '.png')
for i, (n, g) in enumerate(VAC.items()): guardar(insignia(600, 600, g, [], 20 + i, 0.92), f'vacios/vacio-{n}.png')
def rubro(g, s):
    im = Image.new('RGBA', (400, 400), (0, 0, 0, 0))
    t = redondeado(330, 330, 84, (255, 255, 255), SUAVE)
    pegar_centro(im, sombra(t, 12, 60, (0, 8)), 200, 200); pegar_centro(im, t, 200, 200)
    pegar_centro(im, glifo(g, 170, OXI), 200, 200)
    return im
for i, (n, g) in enumerate(CAT.items()): guardar(rubro(g, i), f'categorias/{n}.png')
for i, (n, g) in enumerate(TIP.items()): guardar(rubro(g, i), f'tipos/{n}.png')
for i, (n, (p, e)) in enumerate(BIE.items()): guardar(insignia(800, 800, p, e, 40 + i), f'bienvenida/bienvenida-{n}.png')
