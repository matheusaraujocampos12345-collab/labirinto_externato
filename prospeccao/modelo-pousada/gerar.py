"""Gera a prévia de site de uma pousada ou chalé a partir do Instagram público dela (modelo MACH Estúdio).

Uso, da raiz do repositório:
  python3 prospeccao/modelo-pousada/gerar.py preparar <usuario>   # baixa as fotos e escreve o rascunho previas/<usuario>/cliente.json
  python3 prospeccao/modelo-pousada/gerar.py montar <usuario>     # monta o site em previas/<usuario>/site
  python3 prospeccao/modelo-pousada/gerar.py entregar <usuario>   # telas, apresentação, vídeo, zip e LEIA-ME em previas/<usuario>/entrega
  python3 prospeccao/modelo-pousada/gerar.py tudo <usuario>       # montar + entregar

Entre o "preparar" e o "montar", alguém (o Claude) revisa o cliente.json: escolhe as fotos e os recortes
(sem texto por cima e sem rosto como assunto principal) e copia os textos das legendas. Nunca inventar fato.
Os dados vêm de leads/apify/instagram-perfis.json (já baixado pela Apify, sem gasto novo) e de leads/lista.csv.
"""
import colorsys, csv, hashlib, http.server, json, os, re, shutil, socket, socketserver, subprocess, sys, threading, urllib.request, zipfile
from functools import partial

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..'))
MODELO = os.path.join(AQUI, 'modelo')
FERR = os.path.join(AQUI, 'ferramentas')

PARES = {  # par de fontes: (título, peso, caixa, espaçamento, texto)
    'cormorant': ("'Cormorant Garamond', Georgia, serif", 600, 'none', '-0.01em', "'Manrope', system-ui, sans-serif"),
    'fraunces': ("'Fraunces', Georgia, serif", 500, 'none', '-0.015em', "'Instrument Sans', system-ui, sans-serif"),
    'marcellus': ("'Marcellus', Georgia, serif", 400, 'uppercase', '0.04em', "'Mulish', system-ui, sans-serif"),
    'dmserif': ("'DM Serif Display', Georgia, serif", 400, 'none', '-0.01em', "'DM Sans', system-ui, sans-serif"),
    'playfair': ("'Playfair Display', Georgia, serif", 500, 'none', '-0.01em', "'Karla', system-ui, sans-serif"),
}
HEROIS = ['janela', 'arco', 'cortina']


def pasta(u, *p):
    return os.path.join(RAIZ, 'previas', u, *p)


def escolha(u, lista):  # sempre a mesma escolha para o mesmo cliente
    return lista[int(hashlib.md5(u.encode()).hexdigest(), 16) % len(lista)]


def perfil(u):
    for p in json.load(open(os.path.join(RAIZ, 'leads', 'apify', 'instagram-perfis.json'))):
        if isinstance(p, dict) and p.get('username') == u:
            return p
    raise SystemExit(f'Perfil {u} não está em leads/apify/instagram-perfis.json')


def contato(u):
    arq = os.path.join(RAIZ, 'leads', 'lista.csv')
    if os.path.exists(arq):
        for r in csv.DictReader(open(arq)):
            if r.get('perfil') == u:
                return r.get('whatsapp', ''), r.get('fonte_whatsapp', '')
    return '', ''


# ---------------------------------------------------------------- preparar
def preparar(u):
    from PIL import Image, ImageDraw
    p = perfil(u)
    f = pasta(u, 'fontes')
    os.makedirs(f, exist_ok=True)

    def baixa(url, nome):
        dest = os.path.join(f, nome)
        if os.path.exists(dest) or not url:
            return
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        open(dest, 'wb').write(urllib.request.urlopen(req, timeout=40).read())

    baixa(p.get('profilePicUrlHD') or p.get('profilePicUrl'), 'perfil.jpg')
    posts = []
    for i, x in enumerate(p.get('latestPosts') or [], 1):
        baixa(x.get('displayUrl'), f'post{i:02d}.jpg')
        posts.append({'arquivo': f'post{i:02d}.jpg', 'post': x.get('url') or f"https://www.instagram.com/p/{x.get('shortCode')}/", 'tipo': x.get('type'), 'legenda': (x.get('caption') or '').strip()})
        for k, c in enumerate(x.get('childPosts') or [], 1):
            if c.get('displayUrl'):
                baixa(c['displayUrl'], f'post{i:02d}-{k}.jpg')
    json.dump(posts, open(os.path.join(f, 'legendas.json'), 'w'), ensure_ascii=False, indent=1)

    # folha de contato com grade (10%) para escolher os recortes
    arqs = sorted(x for x in os.listdir(f) if x.endswith('.jpg'))
    W, cols = 300, 6
    rows = (len(arqs) + cols - 1) // cols
    folha = Image.new('RGB', (cols * W, rows * (W + 22)), 'white')
    d = ImageDraw.Draw(folha)
    for i, a in enumerate(arqs):
        im = Image.open(os.path.join(f, a)).convert('RGB')
        tam = im.size
        im.thumbnail((W - 6, W - 6))
        g = ImageDraw.Draw(im)
        for k in range(1, 10):
            g.line([(0, im.height * k / 10), (im.width, im.height * k / 10)], fill=(255, 0, 255))
            g.line([(im.width * k / 10, 0), (im.width * k / 10, im.height)], fill=(0, 220, 220))
        x, y = (i % cols) * W, (i // cols) * (W + 22)
        folha.paste(im, (x, y))
        d.text((x + 4, y + W - 2), f'{a} {tam[0]}x{tam[1]}', fill='black')
    folha.save(os.path.join(f, 'folha.jpg'), quality=82)

    dest = pasta(u, 'cliente.json')
    if os.path.exists(dest):
        print(f'{dest} já existe: não sobrescrevi.')
    else:
        zap, fonte = contato(u)
        nome = re.split(r'\s*[|·]\s*', p.get('fullName') or u)[0].strip()
        bio = p.get('biography') or ''
        serra = re.search(r'serra|montanha|mata|cachoeira|chal[ée]|araucária|frio', bio + ' ' + nome, re.I)
        rascunho = {
            'usuario': u, 'nome': nome, 'nome_curto': nome, 'tipo': 'Pousada' if re.search('pousada', nome + bio, re.I) else 'Chalés',
            'local': '', 'local_curto': '', 'whatsapp': re.sub(r'\D', '', zap), 'whatsapp_texto': '', 'fonte_whatsapp': fonte,
            'instagram': u, 'heroi': escolha(u, HEROIS), 'fontes': escolha(u, list(PARES)), 'atmosfera': 'nevoa' if serra else 'nenhuma', 'pet': False,
            'cores': {}, 'logo': None,
            'textos': {'chamada': '', 'sobre': '', 'frase_heroi': '', 'destaques_titulo': '', 'galeria_titulo': '', 'reserva_titulo': '', 'reserva_sub': '', 'obs_exemplo': ''},
            'numeros': [], 'destaques': [], 'dia': [],
            'fotos': [{'id': os.path.splitext(a)[0], 'arquivo': a, 'recorte': [0, 0, 1, 1], 'papel': [], 'alt': ''} for a in arqs if a != 'perfil.jpg'],
            'vitrine': [], 'mensagens': {'pedido': f'Olá, {nome}! Vi o site e quero consultar datas:', 'duvida': f'Olá, {nome}! Vi o site e queria tirar uma dúvida.'},
            'confirmar': [], 'bio': bio,
        }
        json.dump(rascunho, open(dest, 'w'), ensure_ascii=False, indent=1)
        print(f'Rascunho em {dest}')
    print(f'Fotos: {f} ({len(arqs)} arquivos) · folha de contato: {os.path.join(f, "folha.jpg")} · legendas: {os.path.join(f, "legendas.json")}')


# ---------------------------------------------------------------- cores
def lum(rgb):
    def c(v):
        v /= 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = rgb
    return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b)


def contraste(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)


def hsl(h, s, l):
    r, g, b = colorsys.hls_to_rgb(h, l, s)
    return (round(r * 255), round(g * 255), round(b * 255))


def para_hls(rgb):
    return colorsys.rgb_to_hls(*(v / 255 for v in rgb))


def hexa(rgb):
    return '#%02X%02X%02X' % rgb


def de_hex(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def ajusta(cor, contra, minimo, escurecer=True):
    """Escurece (ou clareia) a cor mantendo o tom até atingir o contraste mínimo."""
    h, l, s = para_hls(cor)
    for _ in range(100):
        if contraste(hsl(h, s, l), contra) >= minimo:
            break
        l = max(0, l - 0.01) if escurecer else min(1, l + 0.01)
    return hsl(h, s, l)


def paleta(imagens, forcadas):
    import numpy as np
    from PIL import Image
    px = []
    for arq in imagens:
        im = Image.open(arq).convert('RGB').resize((90, 90))
        px.append(np.asarray(im, dtype=np.float32).reshape(-1, 3))
    X = np.concatenate(px)
    rng = np.random.default_rng(7)
    C = X[rng.choice(len(X), 8, replace=False)]
    for _ in range(15):
        d = ((X[:, None, :] - C[None, :, :]) ** 2).sum(-1)
        k = d.argmin(1)
        C = np.array([X[k == i].mean(0) if np.any(k == i) else C[i] for i in range(len(C))])
    pesos = np.bincount(k, minlength=len(C)) / len(X)
    grupos = [(tuple(int(v) for v in c), float(w)) for c, w in zip(C, pesos) if w > 0.02]
    info = [(c, w) + para_hls(c) for c, w in grupos]  # (rgb, peso, h, l, s)
    # tom de base (média circular ponderada), para o creme do fundo
    import math
    sx = sum(w * math.cos(h * 2 * math.pi) * max(s, .05) for c, w, h, l, s in info)
    sy = sum(w * math.sin(h * 2 * math.pi) * max(s, .05) for c, w, h, l, s in info)
    hb = (math.atan2(sy, sx) / (2 * math.pi)) % 1
    fundo = hsl(hb, 0.30, 0.955)
    fundo2 = hsl(hb, 0.26, 0.915)
    escura = min(info, key=lambda t: t[3])
    ht = escura[2]
    tinta = hsl(ht, min(escura[4], 0.3), 0.13)
    tinta2 = hsl(ht, 0.12, 0.36)
    escuro = hsl(ht, min(escura[4], 0.32), 0.105)
    madeiras = [t for t in info if 0.03 < t[2] < 0.12 and t[4] > 0.25]
    madeira = hsl(madeiras[0][2] if madeiras else ht, 0.38, 0.22)
    # acento: a cor mais viva e com luz média das fotos
    nota = lambda t: t[4] * (1 - abs(t[3] - 0.45) * 1.4) * (t[1] ** 0.35)
    viva = max(info, key=nota)
    acento = de_hex(forcadas['acento']) if forcadas.get('acento') else hsl(viva[2], min(0.72, max(viva[4], 0.45)), 0.42)
    acento = ajusta(acento, fundo, 4.6)
    sobre_acento = (255, 255, 255) if contraste((255, 255, 255), acento) >= 4.5 else tinta
    # destaque: segunda cor, quente e clara (sol, rótulos no escuro)
    ha = para_hls(acento)[0]
    outras = [t for t in info if min(abs(t[2] - ha), 1 - abs(t[2] - ha)) > 0.1 and t[4] > 0.3]
    destaque = de_hex(forcadas['destaque']) if forcadas.get('destaque') else (hsl(max(outras, key=nota)[2], 0.7, 0.62) if outras else hsl(0.11, 0.75, 0.62))
    destaque_texto = ajusta(destaque, escuro, 4.6, escurecer=False)
    sobre_escuro = fundo if contraste(fundo, escuro) >= 7 else (250, 247, 242)
    cores = {'fundo': fundo, 'fundo-2': fundo2, 'tinta': tinta, 'tinta-2': ajusta(tinta2, fundo, 5.5), 'acento': acento, 'acento-texto': ajusta(acento, fundo, 4.6),
             'sobre-acento': sobre_acento, 'destaque': destaque, 'destaque-texto': destaque_texto, 'escuro': escuro, 'sobre-escuro': sobre_escuro, 'madeira': madeira}
    checagens = {'tinta/fundo': contraste(tinta, fundo), 'tinta-2/fundo': contraste(cores['tinta-2'], fundo), 'acento/fundo': contraste(acento, fundo),
                 'sobre-acento/acento': contraste(sobre_acento, acento), 'destaque-texto/escuro': contraste(destaque_texto, escuro), 'sobre-escuro/escuro': contraste(sobre_escuro, escuro)}
    return {k: hexa(v) for k, v in cores.items()}, {k: round(v, 2) for k, v in checagens.items()}


# ---------------------------------------------------------------- montar
def recorta(arq, rec, largura, destino, quadrado=False):
    from PIL import Image, ImageEnhance
    im = Image.open(arq).convert('RGB')
    x0, y0, x1, y1 = rec
    im = im.crop((round(x0 * im.width), round(y0 * im.height), round(x1 * im.width), round(y1 * im.height)))
    if quadrado:
        s = min(im.size)
        im = im.crop(((im.width - s) // 2, (im.height - s) // 2, (im.width - s) // 2 + s, (im.height - s) // 2 + s))
    if im.width > largura:
        im = im.resize((largura, round(im.height * largura / im.width)), Image.LANCZOS)
    im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.04)).enhance(1.03)
    im.save(destino, 'WEBP', quality=80, method=6)
    return im.size


def montar(u):
    c = json.load(open(pasta(u, 'cliente.json')))
    site = pasta(u, 'site')
    if os.path.exists(site):
        shutil.rmtree(site)
    shutil.copytree(MODELO, site, ignore=shutil.ignore_patterns('fontes'))
    # fontes: só o par escolhido
    par = c.get('fontes') or escolha(u, list(PARES))
    shutil.copytree(os.path.join(MODELO, 'fontes', par), os.path.join(site, 'fontes'))
    img = os.path.join(site, 'img')
    os.makedirs(img, exist_ok=True)
    F = {f['id']: f for f in c['fotos']}
    fontes = pasta(u, 'fontes')

    def foto(fid, largura, quadrado=False, sufixo=''):
        f = F[fid]
        nome = f'{fid}{sufixo}.webp'
        w, h = recorta(os.path.join(fontes, f['arquivo']), f.get('recorte') or [0, 0, 1, 1], largura, os.path.join(img, nome), quadrado)
        return f'img/{nome}', w, h

    papel = lambda p: [f['id'] for f in c['fotos'] if p in (f.get('papel') or [])]
    heroi = [foto(i, 1800)[0] for i in papel('heroi')]
    galeria = []
    for i in papel('galeria'):
        s, w, h = foto(i, 900)
        galeria.append({'src': s, 'alt': F[i].get('alt', ''), 'legenda': F[i].get('legenda', ''), 'w': w, 'h': h})
    reserva = foto(papel('reserva')[0], 1600)[0] if papel('reserva') else None
    dia = []
    for d in c.get('dia') or []:
        dia.append({**d, 'foto': foto(d['foto'], 1400)[0], 'alt': F[d['foto']].get('alt', '')})
    vitrine = [{'foto': foto(v['foto'], 600, quadrado=True, sufixo='-q')[0], 'post': v['post'], 'alt': F[v['foto']].get('alt', '')} for v in c.get('vitrine') or []]
    logo = None
    if c.get('logo'):
        recorta(os.path.join(fontes, c['logo']['arquivo']), c['logo'].get('recorte') or [0, 0, 1, 1], 600, os.path.join(img, 'logo.webp'))
        logo = 'img/logo.webp'
    # cores a partir das fotos (ou forçadas no cliente.json)
    base = [os.path.join(fontes, F[i]['arquivo']) for i in (papel('heroi') + papel('galeria'))[:8]]
    cores, checagens = paleta(base, c.get('cores') or {})
    tit, peso, caixa, espaco, texto = PARES[par]
    tema = ':root {\n' + ''.join(f'  --{k}: {v};\n' for k, v in cores.items()) + f'  --titulo: {tit};\n  --titulo-peso: {peso};\n  --titulo-caixa: {caixa};\n  --titulo-espaco: {espaco};\n  --texto: {texto};\n}}\n'
    open(os.path.join(site, 'css', 'tema.css'), 'w').write(tema)
    dados = {k: c.get(k) for k in ('nome', 'nome_curto', 'tipo', 'local', 'local_curto', 'whatsapp', 'whatsapp_texto', 'instagram', 'heroi', 'atmosfera', 'pet', 'textos', 'numeros', 'destaques', 'mensagens')}
    dados.update({'logo': logo, 'dia': dia, 'vitrine': vitrine, 'fotos': {'heroi': heroi, 'galeria': galeria, 'reserva': reserva}})
    open(os.path.join(site, 'js', 'cliente.js'), 'w').write('/* Dados da prévia (gerado pelo gerar.py a partir de cliente.json). */\nwindow.CLIENTE = ' + json.dumps(dados, ensure_ascii=False, indent=1) + ';\n')
    json.dump({'cores': cores, 'contraste': checagens, 'fontes': par}, open(pasta(u, 'tema.json'), 'w'), indent=1)
    print(f'Site montado em {site} · fontes {par} · abertura {c.get("heroi")}')
    for k, v in checagens.items():
        print(f'  contraste {k:22} {v:5.2f}' + ('' if v >= 4.5 else '  << BAIXO'))


# ---------------------------------------------------------------- entregar
class Servidor:
    def __init__(self, raiz):
        class Quieto(http.server.SimpleHTTPRequestHandler):
            def log_message(self, *a):
                pass
        handler = partial(Quieto, directory=raiz)
        socketserver.TCPServer.allow_reuse_address = True
        self.srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), handler)
        self.porta = self.srv.server_address[1]
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()

    def fecha(self):
        self.srv.shutdown()


def rodar(cmd, **kw):
    print('  $', ' '.join(cmd) if isinstance(cmd, list) else cmd)
    subprocess.run(cmd, check=True, **kw)


def entregar(u, sem_video=False):
    c = json.load(open(pasta(u, 'cliente.json')))
    ent = pasta(u, 'entrega')
    os.makedirs(ent, exist_ok=True)
    srv = Servidor(pasta(u))
    base = f'http://127.0.0.1:{srv.porta}'
    try:
        medidas = pasta(u, '.medidas.json')
        rodar(['node', os.path.join(FERR, 'telas.mjs'), f'{base}/site/index.html', ent, medidas])
        open(pasta(u, '.apresentacao.html'), 'w').write(apresentacao_html(c))
        rodar(['node', os.path.join(FERR, 'apresentacao.mjs'), f'{base}/.apresentacao.html', os.path.join(ent, 'apresentacao.jpg')])
    finally:
        srv.fecha()
    if not sem_video:
        cfg = pasta(u, '.captura.mjs')
        open(cfg, 'w').write(config_video(u, json.load(open(medidas))))
        quadros = pasta(u, '.quadros', 'demo')
        shutil.rmtree(quadros, ignore_errors=True)
        rodar(['node', os.path.join(RAIZ, 'instagram', 'reels', 'motor', 'capturar.mjs'), cfg], cwd=RAIZ)
        mp4 = os.path.join(ent, f'demo-{u}.mp4')
        rodar(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', os.path.join(quadros, 'q_%05d.png'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4])
        rodar(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp4, '-vf', 'scale=720:1280', '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', os.path.join(ent, f'demo-{u}-whatsapp.mp4')])
    leia = leiame(c)
    open(pasta(u, 'LEIA-ME.md'), 'w').write(leia)
    z = os.path.join(ent, f'{u}-previa-site.zip')
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
        for r, _, arqs in os.walk(pasta(u, 'site')):
            for a in arqs:
                zf.write(os.path.join(r, a), os.path.join(f'{u}-previa-site', os.path.relpath(os.path.join(r, a), pasta(u, 'site'))))
        zf.writestr(f'{u}-previa-site/LEIA-ME.md', leia)
    print(f'Entrega pronta em {ent}')


def config_video(u, m):
    """Roteiro de rolagem e toques do vídeo de demonstração, a partir das posições medidas (tela 432 × 768)."""
    vh = m['vh']
    fimHeroi = m['heroi'] + m['heroiAltura'] - vh
    pts = [[0, 0], [2.4, 0], [6.2, fimHeroi], [7.2, fimHeroi], [8.6, m['sobre'] - 10], [10.2, m['sobre'] + 220]]
    t = 10.2
    if m.get('destaques') is not None:
        pts += [[t + 1.2, m['destaques'] - 20], [t + 4.0, m['destaques'] + m['destaquesAltura'] - vh]]
        t += 4.0
    if m.get('dia') is not None:
        pts += [[t + 1.2, m['dia']], [t + 7.2, m['dia'] + m['diaAltura'] - vh], [t + 7.8, m['dia'] + m['diaAltura'] - vh]]
        t += 7.8
    if m.get('galeria') is not None:
        pts += [[t + 1.0, m['galeria'] + 40], [t + 3.6, m['galeria'] + m['galeriaAltura'] - vh]]
        t += 3.6
    pts += [[t + 1.3, m['ficha'] - 90]]
    t += 1.3
    acoes = {'mais': t + 0.6, 'nome': [t + 1.3, t + 1.45, t + 1.6], 'obs': t + 2.0}
    pts += [[t + 2.4, m['ficha'] - 90], [t + 3.8, m['balao'] - 160]]
    t += 3.8
    acoes['enviar'] = t + 0.9
    dur = round(t + 2.0, 1)
    return f"""// Gerado pelo gerar.py: vídeo de demonstração da prévia {u} (celular, 1080 × 1920, 30 fps).
const suave = (x) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));
const PTS = {json.dumps([[round(a, 2), round(b)] for a, b in pts])};
function rolagem(t) {{
  if (t <= PTS[0][0]) return PTS[0][1];
  for (let i = 1; i < PTS.length; i++) {{ const [t0, y0] = PTS[i - 1], [t1, y1] = PTS[i]; if (t <= t1) return y0 + (y1 - y0) * suave((t - t0) / (t1 - t0)); }}
  return PTS[PTS.length - 1][1];
}}
const A = {json.dumps(acoes)};
const q = (s) => Math.round(s * 30);
async function toque(page, sel) {{
  await page.evaluate((s) => {{ const el = document.querySelector(s); if (!el) return; const r = el.getBoundingClientRect(); const d = document.createElement('div'); d.className = 'toque'; d.style.left = `${{r.left + r.width / 2}}px`; d.style.top = `${{r.top + r.height / 2}}px`; document.body.append(d); setTimeout(() => d.remove(), 700); }}, sel);
}}
const escrever = (page, sel, txt) => page.evaluate(([s, v]) => {{ const el = document.querySelector(s); el.value = v; el.dispatchEvent(new Event('input', {{ bubbles: true }})); }}, [sel, txt]);
export default {{
  pasta: 'previas/{u}/site', largura: 432, altura: 768, escala: 2.5, fps: 30, duracao: {dur}, aquecer: 60, argsNavegador: ['--lang=pt-BR'],
  saida: 'previas/{u}/.quadros/demo',
  css: `.toque {{ position: fixed; z-index: 99; width: 46px; height: 46px; margin: -23px 0 0 -23px; border-radius: 50%; background: rgba(255,255,255,.18); box-shadow: 0 0 0 2px rgba(255,255,255,.95), 0 6px 16px rgba(0,0,0,.35); pointer-events: none; animation: toque .65s ease-out forwards; }}
    @keyframes toque {{ 0% {{ transform: scale(.4); opacity: 0; }} 25% {{ transform: scale(1); opacity: 1; }} 100% {{ transform: scale(1.45); opacity: 0; }} }}`,
  rolagem,
  async acao({{ page, f }}) {{
    if (f === q(A.mais) - 5) await toque(page, '[data-contador="criancas"] [data-mais]');
    if (f === q(A.mais)) await page.evaluate(() => document.querySelector('[data-contador="criancas"] [data-mais]').click());
    for (let i = 0; i < A.nome.length; i++) if (f === q(A.nome[i])) await escrever(page, 'input[name="nome"]', 'Ana'.slice(0, i + 1));
    if (f === q(A.obs)) await escrever(page, 'input[name="obs"]', 'Chegamos depois das 18h');
    if (f === q(A.enviar)) await toque(page, '[data-enviar]');
  }},
}};
"""


def apresentacao_html(c):
    nome, local = c['nome'], c.get('local_curto') or c.get('local', '')
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<link rel="stylesheet" href="site/fontes/fontes.css"><link rel="stylesheet" href="site/css/tema.css">
<style>
 * {{ box-sizing: border-box; margin: 0; }}
 body {{ width: 1080px; height: 1350px; overflow: hidden; font-family: var(--texto); color: var(--tinta); background: radial-gradient(60% 40% at 85% 15%, color-mix(in srgb, var(--destaque) 30%, transparent), transparent 70%), var(--fundo); }}
 header {{ text-align: center; padding-top: 70px; display: grid; justify-items: center; gap: 14px; }}
 .r {{ font: 600 17px/1 var(--texto); letter-spacing: .34em; text-transform: uppercase; color: var(--acento-texto); }}
 h1 {{ font: var(--titulo-peso) 96px/1 var(--titulo); text-transform: var(--titulo-caixa); letter-spacing: var(--titulo-espaco); }}
 .l {{ font-size: 24px; color: var(--tinta-2); }}
 .cel {{ position: absolute; top: 330px; width: 300px; border-radius: 44px; padding: 10px; background: var(--escuro); box-shadow: 0 40px 70px -24px rgba(0,0,0,.5); }}
 .cel img {{ width: 100%; border-radius: 34px; display: block; }}
 .a {{ left: 64px; transform: rotate(-6deg); top: 380px; }} .c {{ right: 64px; transform: rotate(6deg); top: 380px; }} .b {{ left: 50%; width: 336px; transform: translateX(-50%); z-index: 2; }}
 ul {{ position: absolute; left: 0; right: 0; top: 1130px; list-style: none; padding: 0; display: flex; justify-content: center; gap: 22px; }}
 li {{ width: 300px; text-align: center; font-size: 21px; line-height: 1.35; color: var(--tinta-2); }}
 li b {{ display: block; font: var(--titulo-peso) 30px/1.1 var(--titulo); color: var(--tinta); text-transform: var(--titulo-caixa); margin-bottom: 6px; }}
 footer {{ position: absolute; bottom: 28px; left: 0; right: 0; text-align: center; font-size: 15px; letter-spacing: .16em; text-transform: uppercase; color: var(--tinta-2); opacity: .7; }}
</style></head><body>
<header><p class="r">Prévia do site</p><h1>{nome}</h1><p class="l">{local}</p></header>
<div class="cel a"><img src="entrega/tela-2-sobre.png"></div><div class="cel b"><img src="entrega/tela-1-abertura.png"></div><div class="cel c"><img src="entrega/tela-6-reserva.png"></div>
<ul><li><b>Abertura</b>a janela se abre para a paisagem enquanto a pessoa rola.</li><li><b>Fotos de vocês</b>as cores do site saem das próprias fotos.</li><li><b>Reserva</b>datas e hóspedes chegam prontos no WhatsApp.</li></ul>
<footer>MACH Estúdio · @mach.sites</footer></body></html>"""


def leiame(c):
    conf = '\n'.join(f'{i}. {t}' for i, t in enumerate(c.get('confirmar') or [], 1)) or '1. Nada além das fotos e dos textos tirados do Instagram.'
    return f"""# Prévia do site · {c['nome']}

Site de uma página feito pela MACH Estúdio a partir do Instagram público **@{c['instagram']}**. As fotos e os textos saíram das legendas e da bio. As cores foram tiradas das próprias fotos.

## Como abrir

Descompacte o zip e abra o `index.html` no navegador. Funciona até sem internet, porque as fontes e as fotos vão juntas.

Para mostrar no celular, mande o vídeo (`demo-{c['instagram']}-whatsapp.mp4`) ou as imagens (`apresentacao.jpg` e `tela-*.png`).

## O que tem no site

- **Abertura:** {'uma janela de venezianas que se abre para a paisagem com a rolagem.' if c.get('heroi') == 'janela' else 'as fotos de vocês se alternando devagar.'}
- **Sobre:** o lugar contado com as palavras das legendas.
- **Destaques:** o que a hospedagem oferece, como aparece no Instagram.
- **Um dia por aqui:** o céu muda da manhã à noite enquanto a pessoa rola.
- **Galeria:** fotos com movimento suave.
- **Reserva:** a pessoa escolhe a chegada, a saída e os hóspedes, e a mensagem chega pronta no WhatsApp {c.get('whatsapp_texto', '')}.
- **Instagram:** cada foto abre o post original.

## Confirmar antes de publicar

{conf}

## Cuidados

- As fotos e os textos são de {c['nome']}.
- A prévia fica fora do repositório público (a pasta `previas/` não vai para o GitHub).
- Não publique a prévia na internet sem autorização.
"""


if __name__ == '__main__':
    if len(sys.argv) < 3 or sys.argv[1] not in ('preparar', 'montar', 'entregar', 'tudo'):
        print(__doc__)
        sys.exit(1)
    acao, usuario = sys.argv[1], sys.argv[2]
    if acao == 'preparar':
        preparar(usuario)
    if acao in ('montar', 'tudo'):
        montar(usuario)
    if acao in ('entregar', 'tudo'):
        entregar(usuario, sem_video='--sem-video' in sys.argv)
