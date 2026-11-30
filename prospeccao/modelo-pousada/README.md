# Modelo de prévia · pousadas e chalés

Gera, a partir do Instagram público de uma pousada, uma prévia de site com as fotos, os textos e as cores dela, e o kit para mandar no WhatsApp: vídeo, telas, apresentação e zip.

O código do modelo fica aqui. Os dados de cada cliente ficam em `previas/<usuario>/`, que o git ignora.

## Passo a passo

Rode da raiz do repositório.

1. **Preparar** (2 minutos, automático):
   ```bash
   python3 prospeccao/modelo-pousada/gerar.py preparar <usuario>
   ```
   - Baixa as fotos dos últimos posts para `previas/<usuario>/fontes/`. Os dados vêm de `leads/apify/instagram-perfis.json` e não gastam crédito.
   - Monta a folha de contato (`folha.jpg`, com grade de 10%) e junta as legendas em `legendas.json`.
   - Escreve o rascunho `previas/<usuario>/cliente.json`, com o WhatsApp de `leads/lista.csv`.
2. **Revisar o `cliente.json`** (10 a 15 minutos, feito pelo Claude):
   - escolher as fotos e o `recorte` de cada uma (`[x0, y0, x1, y1]`, de 0 a 1), sem texto de arte por cima e sem rosto como assunto principal;
   - dar o `papel` de cada foto: `heroi`, `galeria` ou `reserva`;
   - copiar das legendas a `chamada`, o `sobre`, a `frase_heroi`, os `destaques` (ícones: rio, montanha, chale, vapor, mesa, fogo, grupo, folha, cama, cafe, praia, pet, estrela), os `numeros` e os 3 ou 4 momentos do `dia` (céus: manha, meio-dia, tarde, noite);
   - anotar em `confirmar` tudo o que foi escrito por nós.
   - **Nunca inventar fato.** Sem preços.
3. **Montar e entregar** (cerca de 5 minutos, automático):
   ```bash
   python3 prospeccao/modelo-pousada/gerar.py tudo <usuario>
   ```
   Isso cria:
   - `previas/<usuario>/site/` (o site);
   - `previas/<usuario>/entrega/`:
     - `tela-1` a `tela-6` (390 × 844 × 3);
     - `apresentacao.jpg` (1080 × 1350);
     - `demo-<usuario>.mp4` e a versão leve `-whatsapp.mp4`;
     - o zip;
   - o `LEIA-ME.md`.

   Use `montar` para refazer só o site, ou `entregar --sem-video` para pular o vídeo.

## O que muda de um cliente para outro

- **Cores:**
  - saem das fotos (k-means);
  - o contraste é conferido (texto ≥ 4,5:1);
  - `cores.acento` e `cores.destaque` podem ser forçadas, por exemplo com as cores do logo.
- **Fontes:** 5 pares com licença OFL, em `modelo/fontes/`: cormorant, fraunces, marcellus, dmserif e playfair. Só o par escolhido vai para o site.
- **Abertura:**
  - `janela`: venezianas que se abrem com a rolagem;
  - `arco`: fotos alternando num arco;
  - `cortina`: tela cheia com fotos alternando.
- **Atmosfera:** `nevoa` (serra) ou `nenhuma`.
- **Seções que somem sozinhas** quando faltam dados: números, destaques, um dia por aqui e galeria.
- **Pergunta de pet** na reserva: só com `"pet": true`, se o Instagram disser que aceita.

## Requisitos

Python 3 com Pillow e numpy, Node com Playwright (o Chromium já instalado) e ffmpeg. O vídeo usa `instagram/reels/motor/capturar.mjs`.

Para baixar as fontes de novo: `python3 prospeccao/modelo-pousada/ferramentas/baixar_fontes.py`.
