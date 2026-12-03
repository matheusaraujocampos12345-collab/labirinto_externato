"""Série · EP. 02: monta o site da hamburgueria fictícia "Chapa Viva" a partir do estudo de estilo "extrovertido na dose certa".

Nada de marca real: nome inventado, sem cidade, sem telefone e fotos do Unsplash (licença Unsplash: uso livre, inclusive comercial).
Fontes: Lilita One e Manrope (Google Fonts, licença SIL OFL).

Uso, da raiz do repositório (precisa do estudo em previas/_estilos, que fica fora do git, e de internet para as fotos):
  python3 instagram/reels/serie/ep02_preparar_site.py
Saída: instagram/reels/serie/ep02/site/ (index.html, img/, fontes/)
"""
import re
import shutil
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[3]
ESTUDO = RAIZ / 'previas' / '_estilos'
SITE = RAIZ / 'instagram' / 'reels' / 'serie' / 'ep02' / 'site'

# id da foto no Unsplash → nome do arquivo (créditos em CREDITOS.md)
FOTOS = {
    'heroi': '1586190848861-99aa4a171e90',
    'duplo': '1572802419224-296b0aeee0d9',
    'classico': '1568901346375-23c9450c58cd',
    'salada': '1571091718767-18b5b1457add',
    'smash': '1607013251379-e6eecfffe234',
    'combo': '1594212699903-ec8a3eca50f5',
    'defumado': '1553979459-d2229ba7433b',
}

TROCAS = [
    ('<title>One Burguer · estudo de estilo "extrovertido na dose certa"</title>', '<title>Chapa Viva · hamburgueria (site de exemplo)</title>'),
    ('href="../fontes/fontes.css"', 'href="fontes/fontes.css"'),
    ('<b>One Burguer</b>', '<b>Chapa Viva</b>'),
    ('<h1><span>Sabor</span><span>de</span><span>verdade</span></h1>', '<h1><span>Feito</span><span>na</span><span>chapa</span></h1>'),
    ('Hambúrguer artesanal no pão brioche, em Canaã dos Carajás. Hoje das 18h à meia-noite.', 'Hambúrguer artesanal no pão brioche, prensado na hora. Hoje das 18h à meia-noite.'),
    ('alt="Hambúrguer da One Burguer"', 'alt="Hambúrguer da Chapa Viva"'),
    ('<h2 class="titulo" data-revela>Duplo Brazza</h2>', '<h2 class="titulo" data-revela>Duplo da chapa</h2>'),
    ('2 blends de 150 g, bacon, cebola crisp, mussarela e molho especial da casa. Acompanha batata frita.', '2 blends de 150 g, cheddar duplo, cebola na manteiga e molho da casa. Acompanha batata frita.'),
    ('alt="Duplo Brazza por dentro"', 'alt="Duplo da chapa"'),
    # preços inventados (a hamburgueria é fictícia): o gancho do episódio promete responder "qual o valor?"
    ('<figcaption>Brooky</figcaption>', '<figcaption>Clássico<small>R$ 28</small></figcaption>'),
    ('<figcaption>Crispy</figcaption>', '<figcaption>Salada<small>R$ 30</small></figcaption>'),
    ('<figcaption>Artesanal</figcaption>', '<figcaption>Smash<small>R$ 32</small></figcaption>'),
    ('<figcaption>Combo</figcaption>', '<figcaption>Combo<small>R$ 42</small></figcaption>'),
    ('<figcaption>One Especial</figcaption>', '<figcaption>Defumado<small>R$ 36</small></figcaption>'),
    ('white-space: nowrap; text-transform: uppercase; color: var(--tinta); text-align: center; }',
     'white-space: nowrap; text-transform: uppercase; color: var(--tinta); text-align: center; }\n'
     '.polaroide figcaption small { display: block; margin-top: .3em; font: 800 .92em/1 var(--texto); letter-spacing: .04em; color: var(--molho); }'),
    ('(H - 30) / 3 / 1.3)', '(H - 30) / 3 / 1.42)'),
    ('<span>Canaã dos Carajás · PA</span>', '<span>Delivery e retirada no balcão</span>'),
    ('<a href="#">(94) 98443-7248 no WhatsApp</a>', '<a href="#">Chama no WhatsApp</a>'),
    ('<p>One Burguer</p>', '<p>Chapa Viva</p>'),
    ('<p class="credito">Estudo de estilo · MACH Estúdio</p>', '<p class="credito">Site de exemplo · nome e fotos ilustrativos · MACH Estúdio</p>'),
]
IMAGENS = {
    'heroi.webp': 'heroi', 'duplo-brazza-recheio.webp': 'duplo', 'brooky.webp': 'classico', 'crispy.webp': 'salada',
    'artesanal.webp': 'smash', 'combo.webp': 'combo', 'one-especial.webp': 'defumado',
}


def main():
    (SITE / 'img').mkdir(parents=True, exist_ok=True)
    (SITE / 'fontes').mkdir(exist_ok=True)
    for nome, id_ in FOTOS.items():
        destino = SITE / 'img' / f'{nome}.jpg'
        if not destino.exists():
            url = f'https://images.unsplash.com/photo-{id_}?w=1000&q=78&fm=jpg'
            with urllib.request.urlopen(url) as r:
                destino.write_bytes(r.read())
    # só as fontes usadas (Lilita One e Manrope)
    css = (ESTUDO / 'fontes' / 'fontes.css').read_text()
    blocos = re.findall(r'/\*[^*]*\*/\s*@font-face \{.*?\}', css, flags=re.S)
    usados = [b for b in blocos if "'Lilita One'" in b or "'Manrope'" in b]
    (SITE / 'fontes' / 'fontes.css').write_text('/* Fontes com licença SIL Open Font License (Google Fonts). */\n' + '\n'.join(usados) + '\n')
    for b in usados:
        arq = re.search(r'url\(([^)]+)\)', b).group(1)
        shutil.copy(ESTUDO / 'fontes' / arq, SITE / 'fontes' / arq)
    html = (ESTUDO / 'extrovertido' / 'index.html').read_text()
    for velho, novo in TROCAS:
        assert velho in html, velho
        html = html.replace(velho, novo)
    for velho, novo in IMAGENS.items():
        html = html.replace(f'../../one-burguer/site/img/{velho}', f'img/{novo}.jpg')
    html = html.replace('Estudo MACH "extrovertido na dose certa"', 'Site de exemplo da série (EP. 02), no estilo "extrovertido na dose certa"')
    sobra = re.findall(r'one.?burgu|brazza|canaã|98443|one-burguer', html, flags=re.I)
    assert not sobra, sobra
    (SITE / 'index.html').write_text(html)
    (SITE / 'CREDITOS.md').write_text('# Créditos das fotos\n\nTodas do Unsplash (licença Unsplash: uso livre, inclusive comercial, sem exigência de crédito).\n\n'
                                      + ''.join(f'- `img/{n}.jpg`: https://images.unsplash.com/photo-{i}\n' for n, i in FOTOS.items()))
    print('ok', SITE.relative_to(RAIZ))


if __name__ == '__main__':
    main()
