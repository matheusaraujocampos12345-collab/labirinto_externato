"""Transforma as camadas desenhadas (camadas.mjs) em texturas de relevo da medalha.

Uso: python3 relevo.py <pasta-das-camadas> <pasta-de-saida>

Gera, para a frente (f) e o verso (v):
  <lado>-altura.png   1024 x 1024, cinza: altura do relevo (para a geometria)
  <lado>-normal.webp  2048 x 2048: direção da superfície (o brilho do metal)
  <lado>-orm.webp     2048 x 2048: R = sombra nos cantos, G = aspereza, B = metal
"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter

ent, sai = sys.argv[1], sys.argv[2]
os.makedirs(sai, exist_ok=True)
N = 2048
yy, xx = np.mgrid[0:N, 0:N]
rr = np.hypot(xx - N / 2 + 0.5, yy - N / 2 + 0.5)


def cam(nome):
    return np.asarray(Image.open(os.path.join(ent, nome + '.png')).convert('L')) > 127


def chanfro(mask, k):
    """0 na borda da forma, sobe até 1 a k pixels para dentro (distância aproximada)."""
    im = Image.fromarray(mask.astype(np.uint8) * 255)
    soma = np.zeros(mask.shape, np.float32)
    for _ in range(k):
        soma += np.asarray(im, np.float32) / 255
        im = im.filter(ImageFilter.MinFilter(3))
    return soma / k


def borda_suave(a, r=1.2):
    """Desfoque gaussiano (sigma = r) feito com numpy, separável."""
    a = a.astype(np.float32)
    K = max(1, int(np.ceil(3 * r)))
    w = np.exp(-0.5 * (np.arange(-K, K + 1) / r) ** 2); w /= w.sum()
    for ax in (0, 1):
        p = np.pad(a, [(K, K) if i == ax else (0, 0) for i in range(2)], mode='edge')
        out = np.zeros_like(a)
        n = a.shape[ax]
        for i, wi in enumerate(w):
            out += wi * (p[i:i + n] if ax == 0 else p[:, i:i + n])
        a = out
    return a


def perfil_redondo(d):
    return np.sqrt(np.clip(d, 0, 1) * (2 - np.clip(d, 0, 1)))  # quarto de círculo


def montar(lado):
    h = np.zeros((N, N), np.float32)
    polido = np.zeros((N, N), np.float32)   # 1 = superfície de cima, polida

    def poe(mask, altura, k, redondo=False, pol=1.0):
        nonlocal h, polido
        d = chanfro(mask, k)
        p = perfil_redondo(d) if redondo else np.clip(d, 0, 1)
        v = altura * p
        h = np.maximum(h, v)
        polido = np.maximum(polido, pol * (d >= 0.999) * mask)

    aro = cam('f_aro')
    poe(aro, 1.0, 16)
    poe(cam('f_contas'), 0.5, 8, redondo=True)
    if lado == 'f':
        poe(cam('f_filete'), 0.3, 2)
        poe(cam('f_raios'), 0.08, 2, pol=0.0)
        poe(cam('f_haste'), 0.42, 4, redondo=True)
        poe(cam('f_folhas'), 0.6, 13, redondo=True)
        poe(cam('f_texto'), 0.5, 3)
        poe(cam('f_texto2'), 0.45, 3)
        poe(cam('f_numero'), 0.85, 11, redondo=True)
        nerv = borda_suave(cam('f_nervuras').astype(np.float32), 1.5)
        folhas = cam('f_folhas')
        h -= 0.16 * nerv * folhas
        espelho = (rr < 560).astype(np.float32)
    else:
        placa = cam('v_placa')
        g = cam('v_guilhoche') & ~placa
        poe(g, 0.1, 2, pol=0.0)
        poe(cam('v_texto'), 0.55, 4)
        poe(cam('v_arco'), 0.45, 3)
        espelho = placa.astype(np.float32)
    h = borda_suave(h, 0.9)
    # fora do disco: igual ao aro (a geometria corta no raio)
    h[rr > 1000] = 1.0

    # mapa de normais: 1.0 de altura = 30 px (relevo de ~1 mm numa medalha de 70 mm)
    esc = 30.0
    gx = np.zeros_like(h); gy = np.zeros_like(h)
    gx[:, 1:-1] = (h[:, 2:] - h[:, :-2]) / 2 * esc
    gy[1:-1, :] = (h[2:, :] - h[:-2, :]) / 2 * esc
    n = np.stack([-gx, gy, np.ones_like(h)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    # granulado de jateamento no fundo (fosco), bem fino
    rng = np.random.default_rng(3 if lado == 'f' else 5)
    jato = rng.normal(0, 1, (N, N)).astype(np.float32)
    jato = borda_suave(jato, 0.7) * 0.10 * (1 - polido) * (1 - espelho) * (rr < 905)
    jato2 = borda_suave(rng.normal(0, 1, (N, N)).astype(np.float32), 0.7) * 0.10 * (1 - polido) * (1 - espelho) * (rr < 905)
    n[..., 0] += jato; n[..., 1] += jato2
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    Image.fromarray(((n * 0.5 + 0.5) * 255).round().astype(np.uint8)).save(os.path.join(sai, f'{lado}-normal.webp'), quality=92, method=6)

    # sombra nos cantos (cavidade): onde a vizinhança é mais alta que o ponto
    viz = borda_suave(h, 10)
    cav = np.clip((viz - h) * 2.2, 0, 1)
    ao = 1 - 0.75 * cav
    # aspereza: fundo jateado 0.48, topo polido 0.16, espelho 0.08, raios 0.3
    rough = 0.48 * np.ones_like(h)
    rough = np.where(polido > 0.5, 0.16, rough)
    rough = np.where((espelho > 0.5) & (h < 0.05), 0.2, rough)
    rough = np.where(rr > 905, np.where(polido > 0.5, 0.14, rough), rough)
    rough = borda_suave(rough, 1.0)
    orm = np.stack([ao, rough, np.ones_like(h)], -1)
    Image.fromarray((orm * 255).round().astype(np.uint8)).save(os.path.join(sai, f'{lado}-orm.webp'), quality=90, method=6)

    alt = Image.fromarray((np.clip(h, 0, 1) * 255).round().astype(np.uint8)).resize((1024, 1024), Image.LANCZOS)
    alt.save(os.path.join(sai, f'{lado}-altura.png'))
    print(lado, 'ok')


for lado in ('f', 'v'):
    montar(lado)
