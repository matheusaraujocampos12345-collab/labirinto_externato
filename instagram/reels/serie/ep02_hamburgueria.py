"""Série "Esse negócio não tinha site. Agora tem." · episódio 02: a hamburgueria (≈31 s, 1080 × 1920, 30 fps, sem som).

Nada de marca real: o nome "Chapa Viva" é inventado, as fotos são do Unsplash e não há cidade nem telefone.
Mesma estrutura do EP. 01 (ep01_mach.py), de onde vêm as funções de desenho:
  1. gancho (3,6 s): "Essa hamburgueria não tinha site." e "Agora tem." (o único laranja), com "nome e fotos ilustrativos"
  2. a virada (2,4 s): posts de comida caem um sobre o outro e viram o site
  3. o site pronto (21 s): gravação de instagram/reels/serie/ep02/site (captura.mjs)
  4. fecho (4 s): "Seu negócio é o próximo? Comenta SITE." e @mach.sites

Uso, da raiz do repositório:
  python3 instagram/reels/serie/ep02_preparar_site.py            (só se a pasta do site não existir)
  node instagram/reels/motor/capturar.mjs instagram/reels/serie/ep02/captura.mjs
  python3 instagram/reels/serie/ep02_hamburgueria.py
Saída: instagram/reels/s01-ep02-hamburgueria.mp4 e s01-ep02-capa.jpg. O dono põe a música no app.
"""
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ep01_mach as e1  # noqa: E402

RAIZ = e1.RAIZ
REELS = e1.REELS
TMP = REELS / '.quadros' / 's01-ep02'
QUADROS_SITE = REELS / '.quadros' / 's01-ep02-site'
SITE = REELS / 'serie' / 'ep02' / 'site'
W, H, FPS = e1.W, e1.H, e1.FPS
CINZA = (226, 229, 233)


def post(foto):
    """um post genérico de feed (4:5), sem logo de nenhum app: cabeçalho neutro, foto quadrada e rodapé"""
    c = Image.new('RGBA', (600, 750), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    d.rounded_rectangle([0, 0, 599, 749], radius=28, fill=(255, 255, 255, 255))
    d.ellipse([28, 26, 76, 74], fill=(232, 177, 73))
    d.rounded_rectangle([92, 36, 260, 50], radius=7, fill=CINZA)
    d.rounded_rectangle([92, 58, 190, 68], radius=5, fill=(238, 240, 243))
    im = Image.open(foto).convert('RGB')
    lado = min(im.size)
    im = im.crop(((im.width - lado) // 2, (im.height - lado) // 2, (im.width + lado) // 2, (im.height + lado) // 2)).resize((600, 560), Image.LANCZOS)
    c.paste(im, (0, 98))
    for i, x in enumerate((30, 82, 134)):
        d.ellipse([x, 678, x + 30, 708], outline=(60, 60, 64), width=4) if i == 0 else d.rounded_rectangle([x, 680, x + 30, 706], radius=8, outline=(60, 60, 64), width=4)
    d.rounded_rectangle([430, 686, 570, 698], radius=6, fill=CINZA)
    return c


def quadro_gancho(t):
    im = e1.BASE.copy().convert('RGBA')
    T = e1.TITULO(118)
    e1.texto_sobe(im, (90, 560), 'SÉRIE · EP. 02', e1.MONO(34), e1.NEVOA, e1.prog(t, 0.05, 0.45))
    e1.texto_sobe(im, (84, 640), 'Essa', T, e1.ALUMINIO, e1.prog(t, 0.2, 0.6))
    e1.texto_sobe(im, (84, 780), 'hamburgueria', T, e1.ALUMINIO, e1.prog(t, 0.35, 0.8))
    e1.texto_sobe(im, (84, 920), 'não tinha site.', T, e1.ALUMINIO, e1.prog(t, 0.6, 1.05))
    e1.texto_sobe(im, (84, 1120), 'Agora tem.', T, e1.LARANJA, e1.prog(t, 1.9, 2.3))
    e1.diamantes(im, 140, 1330, e1.prog(t, 2.3, 2.8))
    e1.texto_sobe(im, (90, 1400), 'nome e fotos ilustrativos', e1.MONO(28), e1.NEVOA, e1.prog(t, 2.5, 2.9))
    return im


def main():
    e1.TMP = TMP
    shutil.rmtree(TMP, ignore_errors=True)
    TMP.mkdir(parents=True)
    e1.BASE = e1.fundo_base()
    fotos = [SITE / 'img' / f'{n}.jpg' for n in ('smash', 'salada', 'duplo')]
    cartas = [post(f) for f in fotos]
    partes = [e1.gravar('gancho', int(3.6 * FPS), quadro_gancho), e1.gravar('virada', int(2.4 * FPS), lambda t: e1.quadro_virada(t, cartas))]
    n = len(list(QUADROS_SITE.glob('q_*.png')))
    assert n > 0, 'grave o site antes: node instagram/reels/motor/capturar.mjs instagram/reels/serie/ep02/captura.mjs'
    dur = n / FPS
    site = TMP / 'site.mp4'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', str(QUADROS_SITE / 'q_%05d.png'),
                    '-vf', f'scale={W}:{H},fade=t=in:st=0:d=0.2,fade=t=out:st={dur - 0.25:.2f}:d=0.25',
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', str(FPS), str(site)], check=True)
    partes.append(site)
    partes.append(e1.gravar('fecho', int(4.0 * FPS), e1.quadro_fecho))
    lista = TMP / 'lista.txt'
    lista.write_text(''.join(f"file '{p}'\n" for p in partes))
    final = REELS / 's01-ep02-hamburgueria.mp4'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(lista), '-c', 'copy', '-movflags', '+faststart', str(final)], check=True)
    quadro_gancho(3.4).convert('RGB').save(REELS / 's01-ep02-capa.jpg', quality=90)
    d = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(final)], capture_output=True, text=True).stdout.strip()
    print(f'{final.relative_to(RAIZ)} · {float(d):.1f} s')


if __name__ == '__main__':
    main()
