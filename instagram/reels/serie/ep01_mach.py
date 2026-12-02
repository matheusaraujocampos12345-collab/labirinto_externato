"""Série "Esse negócio não tinha site. Agora tem." · episódio 01: o site da própria MACH (≈29 s, 1080 × 1920, 30 fps, sem som).

Estrutura da série (rotina v4, 02/12):
  1. gancho (0–3,2 s): "Esse negócio não tinha site." e "Agora tem." (o único laranja da tela)
  2. a virada (3,2–5,6 s): os posts do Instagram caem um sobre o outro e viram o site
  3. o site pronto: trechos da gravação do site (i24)
  4. fecho (4 s): "Seu negócio é o próximo? Comenta SITE." e @mach.sites

Uso, da raiz do repositório:
  python3 instagram/reels/serie/ep01_mach.py
Saída: instagram/reels/s01-ep01-site-mach.mp4 e s01-ep01-capa.jpg. O dono põe a música no app.
"""
import math
import shutil
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAIZ = Path(__file__).resolve().parents[3]
REELS = RAIZ / 'instagram' / 'reels'
FONTES = REELS / 'motor' / 'fontes'
TMP = REELS / '.quadros' / 's01-ep01'
W, H, FPS = 1080, 1920, 30

FUNDO = (10, 12, 15)
ALUMINIO = (223, 227, 231)
NEVOA = (138, 146, 156)
LARANJA = (255, 107, 26)

SITE = REELS / 'i24-site-mach-apresentacao.mp4'
# trechos do i24 (início, fim em s): abertura com o Λ, trabalhos, a luz do "incluso", cartão de embarque e o jatinho
TRECHOS = [(0.4, 7.4), (12.0, 15.2), (22.4, 25.9), (35.4, 41.6)]
POSTS = [RAIZ / 'instagram/posts/manifesto/slide-01.jpg', RAIZ / 'instagram/posts/raio-x-primeira-tela/slide-01.jpg',
         RAIZ / 'instagram/posts/checklist-contratar-site/slide-01.jpg']


def fonte(nome, tam):
    return ImageFont.truetype(str(FONTES / nome), tam)


TITULO = lambda t: fonte('Saira-300-normal.ttf', t)
EXPANDIDA = lambda t: fonte('Saira-500-expanded.ttf', t)
MONO = lambda t: fonte('JetBrainsMono-Medium.ttf', t)
TEXTO = lambda t: fonte('HankenGrotesk-400.ttf', t)


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def prog(t, a, b):
    return clamp((t - a) / (b - a))


def sai(x):  # ease-out cúbico
    return 1 - (1 - x) ** 3


def fundo_base():
    im = Image.new('RGB', (W, H), FUNDO)
    d = ImageDraw.Draw(im)
    for x in range(0, W, 90):  # grade bem discreta
        d.line([(x, 0), (x, H)], fill=(18, 21, 26), width=1)
    for y in range(0, H, 90):
        d.line([(0, y), (W, y)], fill=(18, 21, 26), width=1)
    return im


BASE = None


def texto_sobe(im, xy, txt, fnt, cor, k):
    """texto que sobe 40 px e aparece (k de 0 a 1)"""
    if k <= 0:
        return
    camada = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(camada).text((xy[0], xy[1] + 40 * (1 - sai(k))), txt, font=fnt, fill=cor + (int(255 * sai(k)),))
    im.alpha_composite(camada)


def diamantes(im, cx, y, k, cor=ALUMINIO):
    d = ImageDraw.Draw(im)
    for i in range(3):
        a = int(255 * clamp(k * 3 - i))
        if a <= 0:
            continue
        x = cx + (i - 1) * 34
        d.polygon([(x, y - 10), (x + 8, y), (x, y + 10), (x - 8, y)], fill=cor + (a,))


def quadro_gancho(t):
    im = BASE.copy().convert('RGBA')
    texto_sobe(im, (90, 640), 'SÉRIE · EP. 01', MONO(34), NEVOA, prog(t, 0.05, 0.45))
    texto_sobe(im, (84, 720), 'Esse negócio', TITULO(118), ALUMINIO, prog(t, 0.2, 0.65))
    texto_sobe(im, (84, 860), 'não tinha site.', TITULO(118), ALUMINIO, prog(t, 0.5, 0.95))
    texto_sobe(im, (84, 1060), 'Agora tem.', TITULO(118), LARANJA, prog(t, 1.7, 2.1))
    diamantes(im, 140, 1270, prog(t, 2.1, 2.6))
    return im


def quadro_virada(t, cartas):
    """t de 0 a 2,4: os posts caem um sobre o outro; o último cresce e some no branco do site"""
    im = BASE.copy().convert('RGBA')
    texto_sobe(im, (90, 300), 'Do Instagram…', TITULO(84), ALUMINIO, prog(t, 0.0, 0.3))
    angulos = [-7, 5, -2]
    for i, c in enumerate(cartas):
        k = prog(t, 0.15 + i * 0.32, 0.5 + i * 0.32)
        if k <= 0:
            continue
        cresce = sai(prog(t, 1.55, 2.25)) if i == 2 else 0
        esc = (1.25 - 0.25 * sai(k)) * (1 + 1.6 * cresce)
        cw, ch = int(600 * esc), int(750 * esc)
        cc = c.resize((cw, ch), Image.LANCZOS).rotate(angulos[i] * (1 - cresce), expand=True, resample=Image.BICUBIC)
        sombra = Image.new('RGBA', cc.size, (0, 0, 0, 0))
        sombra.paste((0, 0, 0, 150), mask=cc.split()[3])
        sombra = sombra.filter(ImageFilter.GaussianBlur(18))
        x, y = (W - cc.width) // 2, int(560 + 140 * (1 - cresce) - cc.height * 0.0) + int(80 * (1 - sai(k)))
        y = int(lerp(y, (H - cc.height) // 2, cresce))
        a = sai(k)
        if a < 1:
            cc.putalpha(cc.split()[3].point(lambda v: int(v * a)))
        im.alpha_composite(sombra, (x + 10, y + 24))
        im.alpha_composite(cc, (x, y))
    texto_sobe(im, (90, 1560), '…pro site.', TITULO(84), ALUMINIO, prog(t, 1.25, 1.6))
    # passagem: clarão escuro para cortar no site
    k = prog(t, 2.1, 2.4)
    if k > 0:
        im.alpha_composite(Image.new('RGBA', (W, H), FUNDO + (int(255 * k),)))
    return im


def lerp(a, b, k):
    return a + (b - a) * k


def quadro_fecho(t):
    im = BASE.copy().convert('RGBA')
    texto_sobe(im, (84, 700), 'Seu negócio', TITULO(118), ALUMINIO, prog(t, 0.1, 0.5))
    texto_sobe(im, (84, 840), 'é o próximo?', TITULO(118), ALUMINIO, prog(t, 0.35, 0.75))
    k = prog(t, 1.0, 1.35)
    texto_sobe(im, (90, 1080), 'Comenta', TITULO(84), ALUMINIO, k)
    largura = ImageDraw.Draw(im).textlength('Comenta ', font=TITULO(84))
    texto_sobe(im, (90 + largura, 1084), 'SITE.', EXPANDIDA(80), LARANJA, k)
    texto_sobe(im, (90, 1270), '@mach.sites', MONO(40), NEVOA, prog(t, 1.6, 2.0))
    diamantes(im, 140, 1400, prog(t, 2.0, 2.5))
    return im


def selo():
    """selo do episódio por cima do site (embaixo, fora dos botões do Instagram)"""
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    txt = 'EP. 01 · MACH ESTÚDIO'
    f = MONO(30)
    w = d.textlength(txt, font=f)
    x, y = 60, 1580
    d.rounded_rectangle([x, y, x + w + 56, y + 64], radius=32, fill=(10, 12, 15, 225), outline=(223, 227, 231, 90), width=2)
    d.text((x + 28, y + 15), txt, font=f, fill=ALUMINIO)
    caminho = TMP / 'selo.png'
    im.save(caminho)
    return caminho


def gravar(nome, n, desenhar):
    pasta = TMP / nome
    pasta.mkdir(parents=True, exist_ok=True)
    for f in range(n):
        desenhar(f / FPS).convert('RGB').save(pasta / f'q_{f:05d}.png')
    saida = TMP / f'{nome}.mp4'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', str(pasta / 'q_%05d.png'),
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', str(FPS), str(saida)], check=True)
    return saida


def main():
    global BASE
    shutil.rmtree(TMP, ignore_errors=True)
    TMP.mkdir(parents=True)
    BASE = fundo_base()
    cartas = [Image.open(p).convert('RGBA') for p in POSTS]
    partes = [gravar('gancho', int(3.2 * FPS), quadro_gancho), gravar('virada', int(2.4 * FPS), lambda t: quadro_virada(t, cartas))]
    for i, (a, b) in enumerate(TRECHOS):
        saida = TMP / f'site-{i}.mp4'
        fade = f'fade=t=in:st=0:d=0.2,fade=t=out:st={b - a - 0.2:.2f}:d=0.2'
        # sem selo por cima: o site ocupa a tela inteira e o selo cobria texto dele
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(a), '-t', f'{b - a:.2f}', '-i', str(SITE),
                        '-vf', f'scale={W}:{H},{fade}',
                        '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', str(FPS), '-an', str(saida)], check=True)
        partes.append(saida)
    partes.append(gravar('fecho', int(4.0 * FPS), quadro_fecho))
    lista = TMP / 'lista.txt'
    lista.write_text(''.join(f"file '{p}'\n" for p in partes))
    final = REELS / 's01-ep01-site-mach.mp4'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(lista), '-c', 'copy', '-movflags', '+faststart', str(final)], check=True)
    quadro_gancho(3.0).convert('RGB').save(REELS / 's01-ep01-capa.jpg', quality=90)
    dur = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(final)], capture_output=True, text=True).stdout.strip()
    print(f'{final.relative_to(RAIZ)} · {float(dur):.1f} s')


if __name__ == '__main__':
    main()
