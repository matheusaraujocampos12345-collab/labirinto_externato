"""Baixa (uma vez) os pares de fontes do modelo, todas com licença SIL OFL (Google Fonts).
Cada par fica em modelo/fontes/<par>/ com o seu fontes.css; o gerar.py copia só o par escolhido para o site do cliente."""
import re, os, urllib.request
AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.join(AQUI, '..', 'modelo', 'fontes')
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
PARES = {
    'cormorant': ['Cormorant+Garamond:ital,wght@0,500..700;1,500..700', 'Manrope:wght@400..700'],
    'fraunces': ['Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..700', 'Instrument+Sans:wght@400..700'],
    'marcellus': ['Marcellus', 'Mulish:wght@300..700'],
    'dmserif': ['DM+Serif+Display:ital@0;1', 'DM+Sans:opsz,wght@9..40,400..700'],
    'playfair': ['Playfair+Display:ital,wght@0,400..800;1,400..800', 'Karla:wght@400..700'],
}
for par, fams in PARES.items():
    dest = os.path.join(BASE, par)
    os.makedirs(dest, exist_ok=True)
    url = 'https://fonts.googleapis.com/css2?' + '&'.join('family=' + f for f in fams) + '&display=swap'
    css = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA})).read().decode()
    saida = ['/* Fontes com licença SIL Open Font License (Google Fonts), guardadas no site. */']
    for sub, bloco in re.findall(r'/\* ([\w-]+) \*/\s*(@font-face \{.*?\})', css, re.S):
        if sub not in ('latin', 'latin-ext'):
            continue
        fam = re.search(r"font-family: '([^']+)'", bloco).group(1)
        est = re.search(r'font-style: (\w+)', bloco).group(1)
        peso = re.search(r'font-weight: ([\d ]+)', bloco).group(1).strip().replace(' ', '-')
        src = re.search(r'url\((https://[^)]+\.woff2)\)', bloco).group(1)
        nome = f"{fam.lower().replace(' ', '-')}-{est}-{peso}-{sub}.woff2"
        if not os.path.exists(os.path.join(dest, nome)):
            urllib.request.urlretrieve(src, os.path.join(dest, nome))
        saida.append(bloco.replace(src, nome))
    open(os.path.join(dest, 'fontes.css'), 'w').write('\n'.join(saida) + '\n')
    tam = sum(os.path.getsize(os.path.join(dest, f)) for f in os.listdir(dest)) // 1024
    print(f'{par:10} {len(saida) - 1:2} arquivos  {tam} KB')
