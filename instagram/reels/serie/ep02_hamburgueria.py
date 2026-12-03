"""Série "Esse negócio não tinha site. Agora tem." · episódio 02: a hamburgueria (≈29 s, 1080 × 1920, 30 fps, sem som).

Nada de marca real: o nome "Chapa Viva" é inventado, as fotos são do Unsplash, os preços são inventados e não há cidade nem telefone.

Gancho "chuva de perguntas" (regras de gancho de 03/12: imagem em movimento no 1º quadro, uma dor que o dono reconhece,
selo do episódio pequeno no canto):
  1. gancho (3,9 s): "Dono de hamburgueria, quantas vezes por dia você responde isso?" com balões de cliente caindo e empilhando
     (o celular vibra a cada um); os balões estouram e entra "O site responde antes." (o único laranja)
  2. o site (21 s): gravação de instagram/reels/serie/ep02/site, numa janela; na faixa de cima, cada pergunta aparece e é riscada
     quando a parte do site que responde entra na tela (cardápio, preço, entrega, Pix)
  3. fecho (4 s): "Seu negócio é o próximo? Comenta SITE." e @mach.sites

Uso, da raiz do repositório:
  python3 instagram/reels/serie/ep02_preparar_site.py            (só se a pasta do site não existir)
  node instagram/reels/motor/capturar.mjs instagram/reels/serie/ep02/captura.mjs
  python3 instagram/reels/serie/ep02_hamburgueria.py
Saída: instagram/reels/s01-ep02-hamburgueria.mp4 e s01-ep02-capa.jpg. O dono põe a música no app.
"""
import math
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ep01_mach as e1  # noqa: E402

RAIZ = e1.RAIZ
REELS = e1.REELS
TMP = REELS / '.quadros' / 's01-ep02'
QUADROS_SITE = REELS / '.quadros' / 's01-ep02-site'
W, H, FPS = e1.W, e1.H, e1.FPS
prog, sai, clamp = e1.prog, e1.sai, e1.clamp
TINTA = (17, 19, 23)
CINZA_BALAO = (230, 233, 237)

PERGUNTAS = ['manda o cardápio?', 'qual o valor do combo?', 'tem entrega no centro?', 'aceita pix?',
             'que horas abre?', 'manda o cardápio?', 'qual o valor?', 'tem entrega?']
# (início, fim, pergunta, resposta) no tempo da gravação do site (captura.mjs)
RESPOSTAS = [(7.9, 10.1, 'manda o cardápio?', 'tá no site, com foto'),
             (10.1, 12.4, 'qual o valor do combo?', 'R$ 42, embaixo da foto'),
             (13.5, 16.6, 'tem entrega?', 'da chapa até a porta'),
             (16.9, 19.5, 'aceita pix?', 'Pix, cartão ou dinheiro')]


def volta(x):  # ease-out com passada (o balão quica ao cair)
    c1, c3 = 1.4, 2.4
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def balao(txt, cor=(255, 255, 255), riscar=0.0, tam=54):
    """balão de conversa genérico (sem logo de app): texto, horário e rabinho"""
    f, fh = e1.TEXTO(tam), e1.MONO(int(tam * 0.5))
    lt = f.getlength(txt)
    u = tam / 42
    w, h = int(lt + 150 * u), int(96 * u)
    im = Image.new('RGBA', (w + 20, h + int(26 * u)), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([10, 0, 10 + w, h], radius=int(30 * u), fill=cor + (255,))
    d.polygon([(int(22 * u), h - int(26 * u)), (8, h + int(14 * u)), (int(52 * u), h - int(4 * u))], fill=cor + (255,))
    d.text((int(40 * u), int(20 * u)), txt, font=f, fill=TINTA)
    d.text((w - int(70 * u), int(58 * u)), '19:42', font=fh, fill=(132, 138, 146))
    if riscar > 0:
        d.line([(int(36 * u), int(50 * u)), (int(36 * u) + (lt + 8) * riscar, int(50 * u))], fill=(60, 64, 70), width=max(5, int(5 * u)))
    return im


def com_sombra(img):
    s = Image.new('RGBA', (img.width + 40, img.height + 40), (0, 0, 0, 0))
    m = Image.new('RGBA', img.size, (0, 0, 0, 120))
    s.paste(m, (20, 30), img.split()[3])
    s = s.filter(ImageFilter.GaussianBlur(12))
    s.alpha_composite(img, (20, 20))
    return s


def girar(img, ang, esc=1.0):
    if esc != 1.0:
        img = img.resize((max(1, int(img.width * esc)), max(1, int(img.height * esc))), Image.LANCZOS)
    return img.rotate(ang, expand=True, resample=Image.BICUBIC)


BALOES = None


def preparar_baloes():
    out = []
    for i, txt in enumerate(PERGUNTAS):
        b = com_sombra(balao(txt, (255, 255, 255) if i % 2 == 0 else CINZA_BALAO))
        esquerda = i % 2 == 0
        x = 40 + (i * 37) % 60 if esquerda else W - b.width - 30 - (i * 53) % 70
        y = 1330 - i * 92
        ang = [-5, 4, -3, 6, -6, 3, -4, 5][i]
        out.append({'img': b, 'x': x, 'y': y, 'ang': ang, 'nasce': 0.05 + i * 0.16, 'estoura': 2.45 + (len(PERGUNTAS) - 1 - i) * 0.055})
    return out


def tremor(t):
    """o celular vibra um pouquinho cada vez que um balão cai"""
    dx = 0.0
    for b in BALOES:
        dt = t - (b['nasce'] + 0.42)
        if 0 <= dt < 0.2:
            dx += 9 * math.sin(2 * math.pi * 38 * dt) * math.exp(-dt / 0.05)
    return int(dx)


def quadro_gancho(t):
    im = e1.BASE.copy().convert('RGBA')
    d = ImageDraw.Draw(im)
    d.text((90, 150), 'SÉRIE · EP. 02', font=e1.MONO(26), fill=e1.NEVOA)
    sai_txt = 1 - prog(t, 2.4, 2.65)
    if sai_txt > 0:
        camada = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        e1.texto_sobe(camada, (84, 200), 'Dono de', e1.TITULO(104), e1.ALUMINIO, prog(t, 0.0, 0.22))
        e1.texto_sobe(camada, (84, 318), 'hamburgueria,', e1.TITULO(104), e1.ALUMINIO, prog(t, 0.08, 0.3))
        e1.texto_sobe(camada, (90, 478), 'quantas vezes por dia', e1.TITULO(62), e1.ALUMINIO, prog(t, 1.15, 1.45))
        e1.texto_sobe(camada, (90, 556), 'você responde isso?', e1.TITULO(62), e1.ALUMINIO, prog(t, 1.3, 1.6))
        if sai_txt < 1:
            camada.putalpha(camada.split()[3].point(lambda v: int(v * sai_txt)))
        im.alpha_composite(camada)
    dx = tremor(t)
    for b in BALOES:
        k = prog(t, b['nasce'], b['nasce'] + 0.42)
        if k <= 0:
            continue
        p = prog(t, b['estoura'], b['estoura'] + 0.14)
        if p >= 1:
            # restos do balão: três diamantes que voam e somem
            q = prog(t, b['estoura'] + 0.14, b['estoura'] + 0.4)
            if q < 1:
                cx, cy = b['x'] + b['img'].width // 2, b['y'] + b['img'].height // 2
                for j, a in enumerate((-0.6, 0.0, 0.6)):
                    r = 40 + 110 * sai(q)
                    px, py = cx + r * math.sin(a + j * 2.1), cy - r * math.cos(a + j * 2.1)
                    al = int(255 * (1 - q))
                    d.polygon([(px, py - 12), (px + 9, py), (px, py + 12), (px - 9, py)], fill=e1.ALUMINIO + (al,))
            continue
        y = -260 + (b['y'] + 260) * volta(k)
        img = girar(b['img'], b['ang'] * (1 - 0.4 * k), 1 + 0.16 * sai(p))
        if p > 0:
            img.putalpha(img.split()[3].point(lambda v: int(v * (1 - p))))
        im.alpha_composite(img, (int(b['x'] + dx - (img.width - b['img'].width) / 2), int(y - (img.height - b['img'].height) / 2)))
    e1.texto_sobe(im, (84, 800), 'O site', e1.TITULO(118), e1.ALUMINIO, prog(t, 2.85, 3.15))
    e1.texto_sobe(im, (84, 940), 'responde antes.', e1.TITULO(118), e1.LARANJA, prog(t, 3.0, 3.3))
    return im


def check(d, x, y, cor):
    d.line([(x, y + 12), (x + 9, y + 21), (x + 26, y)], fill=cor, width=5, joint='curve')


def faixa(im, ts):
    """faixa de cima, acima da janela do site: a pergunta do cliente e a resposta que o site dá"""
    d = ImageDraw.Draw(im)
    ativa = [r for r in RESPOSTAS if r[0] <= ts < r[1]]
    if not ativa:
        a = 1 - min(prog(ts, RESPOSTAS[0][0] - 0.3, RESPOSTAS[0][0]), 1)
        d.text((90, 236), 'CHAPA VIVA · HAMBURGUERIA', font=e1.MONO(32), fill=e1.ALUMINIO)
        d.text((90, 284), 'nome e fotos ilustrativos', font=e1.MONO(24), fill=e1.NEVOA)
        return
    ini, fim, perg, resp = ativa[0]
    k = prog(ts, ini, ini + 0.3)
    saindo = prog(ts, fim - 0.25, fim)
    camada = Image.new('RGBA', (W, 400), (0, 0, 0, 0))
    b = balao(perg, riscar=sai(prog(ts, ini + 0.45, ini + 0.8)), tam=48)
    camada.alpha_composite(b, (60, 150 + int(30 * (1 - sai(k)))))
    r = prog(ts, ini + 0.7, ini + 0.95)
    if r > 0:
        dc = ImageDraw.Draw(camada)
        f = e1.TEXTO(38)
        x0, y0 = 110, 296
        w = int(f.getlength(resp) + 110)
        dc.rounded_rectangle([x0, y0, x0 + w, y0 + 64], radius=32, fill=(10, 12, 15, int(255 * r)), outline=e1.ALUMINIO + (int(160 * r),), width=2)
        check(dc, x0 + 26, y0 + 20, e1.ALUMINIO + (int(255 * r),))
        dc.text((x0 + 70, y0 + 12), resp, font=f, fill=e1.ALUMINIO + (int(255 * r),))
    a = k * (1 - saindo)
    if a < 1:
        camada.putalpha(camada.split()[3].point(lambda v: int(v * a)))
    im.alpha_composite(camada, (0, 0))


JANELA = (int(W * 0.78), int(H * 0.78))  # 842 × 1497
JX, JY = (W - JANELA[0]) // 2, H - JANELA[1] - 28
MASCARA = None


def quadro_site(f, n):
    ts = f / FPS
    im = e1.BASE.copy().convert('RGBA')
    q = Image.open(QUADROS_SITE / f'q_{f:05d}.png').convert('RGB').resize(JANELA, Image.BILINEAR)
    sombra = Image.new('RGBA', (JANELA[0] + 80, JANELA[1] + 80), (0, 0, 0, 0))
    ImageDraw.Draw(sombra).rounded_rectangle([40, 50, JANELA[0] + 40, JANELA[1] + 40], radius=44, fill=(0, 0, 0, 150))
    im.alpha_composite(sombra.filter(ImageFilter.GaussianBlur(20)), (JX - 40, JY - 40))
    im.paste(q, (JX, JY), MASCARA)
    ImageDraw.Draw(im).rounded_rectangle([JX, JY, JX + JANELA[0], JY + JANELA[1]], radius=44, outline=(223, 227, 231, 60), width=2)
    faixa(im, ts)
    # entra e sai suave
    a = min(prog(ts, 0, 0.25), 1 - prog(ts, n / FPS - 0.25, n / FPS))
    if a < 1:
        im = Image.blend(e1.BASE.convert('RGBA'), im, a)
    return im


def quadro_fecho(t):
    im = e1.quadro_fecho(t)
    e1.texto_sobe(im, (90, 1480), 'nome e fotos ilustrativos', e1.MONO(24), e1.NEVOA, prog(t, 2.2, 2.6))
    return im


def gravar_site(n):
    pasta = TMP / 'site'
    pasta.mkdir(parents=True, exist_ok=True)
    for f in range(n):
        quadro_site(f, n).convert('RGB').save(pasta / f'q_{f:05d}.png', compress_level=1)
    saida = TMP / 'site.mp4'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', str(pasta / 'q_%05d.png'),
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', str(FPS), str(saida)], check=True)
    return saida


def main():
    global BALOES, MASCARA
    e1.TMP = TMP
    shutil.rmtree(TMP, ignore_errors=True)
    TMP.mkdir(parents=True)
    e1.BASE = e1.fundo_base()
    BALOES = preparar_baloes()
    MASCARA = Image.new('L', JANELA, 0)
    ImageDraw.Draw(MASCARA).rounded_rectangle([0, 0, JANELA[0] - 1, JANELA[1] - 1], radius=44, fill=255)
    n = len(list(QUADROS_SITE.glob('q_*.png')))
    assert n > 0, 'grave o site antes: node instagram/reels/motor/capturar.mjs instagram/reels/serie/ep02/captura.mjs'
    partes = [e1.gravar('gancho', int(3.9 * FPS), quadro_gancho), gravar_site(n), e1.gravar('fecho', int(4.0 * FPS), quadro_fecho)]
    lista = TMP / 'lista.txt'
    lista.write_text(''.join(f"file '{p}'\n" for p in partes))
    final = REELS / 's01-ep02-hamburgueria.mp4'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(lista), '-c', 'copy', '-movflags', '+faststart', str(final)], check=True)
    quadro_gancho(2.2).convert('RGB').save(REELS / 's01-ep02-capa.jpg', quality=90)
    d = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(final)], capture_output=True, text=True).stdout.strip()
    print(f'{final.relative_to(RAIZ)} · {float(d):.1f} s')


if __name__ == '__main__':
    main()
