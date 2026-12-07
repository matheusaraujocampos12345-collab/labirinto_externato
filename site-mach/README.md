# Site MACH Estúdio

Site oficial da MACH: estático, sem back-end, sem biblioteca e sem etapa de montagem.
Para ver no computador: `python3 -m http.server 8000 --directory site-mach` e abra `http://localhost:8000`.

## Arquivos

| Arquivo | O que tem |
|---|---|
| `index.html` | Todos os textos da página inicial, na ordem em que aparecem. |
| `styles.css` | Cores, fontes e visual do site (menos a abertura). Vale também para a página "Animações". |
| `main.js` | Configuração (WhatsApp, Instagram, Equus, preço, prazo e dúvidas extras), textos de "Seu ramo", menu do celular, vídeos, pedido e o jatinho do rodapé. |
| `primeira-tela.css` e `primeira-tela.js` | A abertura, num componente separado (veja abaixo). |
| `animacoes.html`, `animacoes.css` e `animacoes.js` | A página "Animações": seis animações ao vivo. |
| `assets/` | Vídeos leves e capas dos trabalhos, ícone e imagem de compartilhamento. |

## A ordem da página

| # | Seção | O que tem |
|---|---|---|
| 1 | Abertura | O Λ, a régua de velocidade e a frase "Sites que ninguém confunde com template.", com os dois botões. |
| 2 | Trabalhos | Equus Genetics (**cliente real**), Padaria Quatro Horas e Barbearia Navalha (**conceitos**). No celular é um trilho que desliza para o lado; no computador, três colunas. |
| 3 | Seu ramo | Sete ramos. Em cada um, três perguntas que o cliente manda no WhatsApp são riscadas e trocadas pelo que o site mostra. |
| 4 | Como funciona (clara) | Quatro passos, com uma régua que vai de M 0.40 a M 1.00 conforme a pessoa desce. |
| 5 | Em todo projeto | Cinco itens que todo site da MACH tem. |
| 6 | Dúvidas (clara) | Sanfona: abrir uma pergunta fecha a outra. |
| 7 | Pedido | Formulário sem campo obrigatório. Monta o cartão do pedido e abre o WhatsApp com a mensagem pronta, ou copia o texto para o direct. |
| 8 | Rodapé | O jatinho escreve MΛCH uma vez, contato e links. |

O menu fica fixo no topo. A linha fina embaixo dele é a régua da página: vai de M 0.40 (topo) a M 1.20 (fim). O valor "M 0.00" do menu some enquanto a régua da abertura ou a de "Como funciona" está à vista, para a tela nunca mostrar duas velocidades diferentes. Em "Como funciona", o valor do rótulo é sempre o do passo da vez (M 0.40, 0.60, 0.80 ou 1.00).

Os textos de "Seu ramo" e das Dúvidas foram escritos só para o site. Regra do estúdio: site e posts do Instagram não repetem frase. Ao mexer nesses textos, confira com os posts em `instagram/`.

## A abertura (componente para trocar)

Fica em três lugares, todos marcados com "PRIMEIRA TELA":
- o bloco entre `<!-- PRIMEIRA TELA · início -->` e `<!-- PRIMEIRA TELA · fim -->` no `index.html`;
- `primeira-tela.css`;
- `primeira-tela.js`.

Para trocar a abertura, substitua só essas três partes. O resto do site não depende delas.

Como funciona, por tempo e não por rolagem:
- **0 a 1,4 s:** o túnel é feito de páginas-modelo iguais, em cinza, e o Λ está apagado. As páginas passam sempre por fora do Λ, nunca por cima dele. A régua sobe de M 0.40, cada vez mais rápido, sem parar antes da barreira, e o rótulo conta "SITE 41 · MESMO MODELO", "SITE 42"…
- **1,4 s (M 1.00):** o único estrondo do site. Um clarão curto e um anel fino laranja, que sai do Λ e cresce até passar da largura da tela, varrem as páginas iguais, o Λ acende em laranja e o rótulo vira "ZERO TEMPLATE".
- **Até 2,1 s:** entram os anéis de choque em alumínio e a régua fecha em M 1.20. Depois disso tudo fica calmo: os anéis andam devagar e o Λ flutua.
- **Nada prende a rolagem.** A seção tem uma tela e rola normalmente. O título e os botões são texto parado: aparecem na hora e nunca somem.
- Rolar, tocar ou apertar uma tecla antes de 1,4 s adianta o estrondo. Ele acontece uma vez só; voltar ao topo não repete.
- Se a página abre já rolada (por um link como `#pedido`), com "menos movimento" ligado no aparelho ou sem JavaScript, a abertura aparece direto no estado final, parada.
- **Modo leve automático:** se o aparelho não segurar o ritmo nos primeiros quadros, o túnel baixa a resolução e desenha menos páginas e riscos. O desenho continua o mesmo.
- **O texto fica sempre legível:** o próprio desenho se apaga atrás do título, da frase, dos botões e da régua (um véu suave feito no canvas, sem caixa aparente). No celular, as páginas-modelo somem antes de chegar à régua.
- É canvas 2D e CSS, sem WebGL.

## Onde mudar as coisas

Quase tudo fica no começo do `main.js`:

```js
const CONFIG = {
  whatsapp: '5511939045618',   // DDI + DDD + número, só dígitos
  instagram: 'mach.sites',
  mostrarEquus: true,          // false = some tudo da Equus
  precoApartir: 'R$ 600',
  prazoMedio: '1 a 2 semanas',
  duvidasExtras: [ { p: 'Pergunta?', r: 'Resposta.' }, … ],
};
```

**WhatsApp.** Troque `whatsapp` no `CONFIG`: todos os botões e links de WhatsApp das duas páginas passam a usar o número novo. Faltam só dois lugares, que são texto: o número escrito no rodapé do `index.html` e no rodapé do `animacoes.html` (procure `93904-5618`). Os endereços `https://wa.me/5511939045618…` escritos no HTML são a reserva para quem está sem JavaScript; ao trocar o número, procure `5511939045618` nos dois arquivos e troque também.

**Instagram.** Troque `instagram` no `CONFIG` e procure `mach.sites` nos dois HTML.

**Equus Genetics (cliente real, autorizada).** Com `mostrarEquus: false` o cartão some, o vídeo dela não é baixado e os textos da seção mudam sozinhos para dois trabalhos.

**Textos.** Direto no `index.html`: procure a frase e troque. Os textos de "Seu ramo" (perguntas, respostas e a mensagem de cada botão) ficam no `main.js`, na lista `RAMOS`, logo abaixo do `CONFIG`.

**Mensagens do WhatsApp.** Cada link tem o texto no atributo `data-zap`. Mudou o texto? Mude também o `href` de reserva do mesmo link.

## Para o dono preencher

Estes campos do `CONFIG` são decisão do dono. O site nunca inventa esses valores.

| Campo | Formato | O que acontece |
|---|---|---|
| `precoApartir` | texto curto, como `'R$ 0.000'` | Com preço **e** prazo preenchidos, aparece a frase "Sites a partir de … Prazo médio de …" no fim de "Como funciona" e a primeira dúvida passa a citar os dois. |
| `prazoMedio` | texto curto, como `'3 semanas'` | Igual ao de cima. Se um dos dois ficar vazio (`''`), nenhuma das frases aparece e a primeira dúvida volta ao texto sem valores. |
| `duvidasExtras` | lista de `{ p: 'Pergunta?', r: 'Resposta.' }` | Cada pergunta com resposta escrita entra no fim da sanfona. Resposta vazia (`r: ''`) = a pergunta não aparece. |

Hoje os três estão preenchidos com as respostas dadas pelo dono em 07/12. A resposta de "Quanto custa?" no ramo "Outro" usa o mesmo `precoApartir`: mudou o preço no `CONFIG`, mudou lá também, sem mexer em mais nada.

Também dá para acrescentar depois, sempre com dado real: novos clientes em "Trabalhos" (com autorização de cada um) e depoimentos.

## Quando o domínio existir

No `<head>` do `index.html` e do `animacoes.html` há um comentário "TROCAR QUANDO O DOMÍNIO EXISTIR". Nesse ponto:
1. troque `og:image` pelo endereço completo (`https://…/assets/og-mach.jpg`);
2. acrescente `<meta property="og:url" content="https://…/">`;
3. acrescente `<link rel="canonical" href="https://…/">`.

Não escreva um domínio que ainda não foi registrado.

## A página "Animações" (`animacoes.html`)

Seis animações ao vivo, cada uma num cartão: três colunas no computador, duas no tablet, uma no celular.

| # | Animação | O que mostra |
|---|---|---|
| 01 | Relógio em órbita | A hora real cercada por órbitas, que se abrem com o toque ou o mouse. |
| 02 | Texto que acende (clara) | A frase acende palavra por palavra conforme a pessoa rola. |
| 03 | Página que se ajusta (clara) | Um controle muda a largura da tela e a página se reorganiza para celular, tablet e computador. |
| 04 | Cartão que inclina | O cartão acompanha o dedo ou o mouse, com reflexo de luz. |
| 05 | Paisagem em camadas | Sol, serra e primeiro plano se separam com o movimento. |
| 06 | Botão que responde / Botão magnético | No toque, o botão afunda e solta um anel fino. Com mouse, ele puxa o cursor quando chega perto. |

- As instruções mudam sozinhas: quem está no celular lê "toque", quem está com mouse lê "passe o mouse".
- Cada animação só é montada quando o cartão chega perto da tela e para quando ele sai.
- Com "menos movimento", nada se mexe sozinho.
- **Teclado:** nas animações 01, 04 e 05 dá para parar com Tab em cima do quadro e mexer com as setas. Aparece o aviso "Use as setas do teclado".
- **O menu e o rodapé são cópias dos do `index.html`.** Mudou num, mude no outro.

## Vídeos dos trabalhos

Versões leves (480x854, sem som, em loop). Somam 2,03 MB. Nada disso pesa na primeira vista: as capas só são pedidas depois da primeira rolagem (ou toque), quando o cartão chega perto da tela, e cada vídeo só é baixado na hora de tocar. O vídeo toca sem som quando está na tela e para quando sai. Há um botão para pausar. Com "menos movimento" ou economia de dados, ficam só a capa e o botão, e o vídeo só é baixado se a pessoa tocar no botão.

| Arquivo | Duração | Tamanho | Capa |
|---|---|---|---|
| `assets/trabalho-equus.mp4` | 16,5 s | 843 KB | `trabalho-equus-capa.jpg` (27 KB) |
| `assets/trabalho-padaria.mp4` | 34 s | 1.040 KB | `trabalho-padaria-capa.jpg` (28 KB) |
| `assets/trabalho-navalha.mp4` | 8,6 s | 144 KB | `trabalho-navalha-capa.jpg` (21 KB) |

Foram gerados a partir das versões anteriores em 720p (estão no histórico do git; a origem delas são os Reels em `instagram/reels/`). `ORIGINAL` é a pasta onde essas versões estiverem:

```bash
ffmpeg -y -i ORIGINAL/trabalho-equus.mp4   -an -vf scale=480:854 -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart site-mach/assets/trabalho-equus.mp4
ffmpeg -y -i ORIGINAL/trabalho-padaria.mp4 -an -vf scale=480:854 -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart site-mach/assets/trabalho-padaria.mp4
ffmpeg -y -ss 2.4 -i ORIGINAL/trabalho-navalha.mp4 -an -vf scale=480:854 -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart site-mach/assets/trabalho-navalha.mp4

ffmpeg -y -ss 1 -i site-mach/assets/trabalho-equus.mp4   -frames:v 1 -q:v 5 site-mach/assets/trabalho-equus-capa.jpg
ffmpeg -y -ss 1 -i site-mach/assets/trabalho-padaria.mp4 -frames:v 1 -q:v 9 site-mach/assets/trabalho-padaria-capa.jpg
ffmpeg -y -i site-mach/assets/trabalho-navalha.mp4       -frames:v 1 -q:v 5 site-mach/assets/trabalho-navalha-capa.jpg
```

O vídeo da Navalha começa aos 2,4 s do anterior para abrir já com o nome da barbearia na tela, e não num quadro quase preto. O site da Navalha é escuro de propósito, então o primeiro quadro continua escuro, mas mostra o site.

## Cores e fontes

No começo do `styles.css`:

```css
--estrato: #0a0c0f;       /* menu, abertura e rodapé */
--fundo: #16181b;         /* grafite: seções escuras do miolo */
--titanio: #1b2026;       /* campos, chips, balões, moldura dos vídeos */
--texto: #dfe3e7;         /* alumínio: texto claro e logo */
--apoio: #a9afb6;         /* texto de apoio sobre escuro */
--nevoa: #8a929b;         /* só rótulos pequenos e marcas das réguas */
--claro: #f4f2ee;         /* off-white das seções claras */
--tinta: #111214;         /* texto sobre o off-white */
--laranja: #ff6b1a;       /* o acento, sobre escuro */
--laranja-claro: #e85a0c; /* o Λ de "Como funciona", sobre o off-white */
--laranja-texto: #c2410a; /* texto pequeno laranja sobre o off-white */
```

**A regra do laranja:** no máximo um destaque laranja por tela. Por isso o botão "WhatsApp" do menu fica só no contorno enquanto outro botão laranja está à vista (o da abertura, o "Enviar pelo WhatsApp" do pedido e o do fim da página "Animações") e fica laranja no resto da página. A troca é uma faixa laranja que entra da esquerda para a direita em 0,2 s, e não uma mistura de cores. Com o menu do celular aberto, ele também volta ao contorno. Na página "Animações" as demonstrações não usam laranja (ponteiro do relógio, palavra em destaque, foto e botão "Reservar mesa" são em alumínio ou tinta): o laranja fica só no botão de WhatsApp e no Λ da marca. O texto dos botões laranja é escuro (#111214), porque branco sobre o laranja não tem contraste suficiente.

**Fontes (Google Fonts):** Saira 300 a 500 (títulos e marcações), Hanken Grotesk 400 e 600 (texto) e JetBrains Mono 500 (números e rótulos). Se as fontes não carregarem, o título da abertura continua em duas linhas com a fonte de reserva. As fontes de reserva (quatro, no começo do `styles.css`) foram ajustadas para ter a mesma largura e a mesma altura de linha das do Google, então o texto não muda de tamanho nem de quebra quando elas chegam. Para o título, a reserva procura primeiro uma fonte fina do aparelho. Onde não houver, numa rede lenta ainda dá para notar, por um instante, o título com traço mais grosso.

Para trocar uma seção de cor, ponha ou tire a classe `clara` dela no `index.html`.

## Antes de publicar

Suba para a hospedagem só estes arquivos: `index.html`, `animacoes.html`, os três `.css`, os três `.js` e a pasta `assets/`.

**Não suba o arquivo `.env`.** Ele guarda uma chave e fica nesta pasta só para uso interno. O git já ignora esse arquivo, mas, se a pasta inteira for enviada para a hospedagem, ele vai junto e pode ficar aberto para qualquer pessoa. O `README.md` também não precisa ir.

## Medidas desta versão

Medido em 07/12 com um celular simulado (390x844, rede de 1,6 Mbps com 150 ms de atraso, processador 4 vezes mais lento), num navegador de teste sem placa de vídeo:

| Medida | Resultado |
|---|---|
| Altura da página inicial | 7,94 telas |
| Altura da página "Animações" | 4,44 telas |
| Maior pintura (LCP) | 0,89 s. O navegador aponta a frase da abertura, e não o título, como maior elemento (os dois são pintados juntos). |
| Deslocamento de layout (CLS) | abaixo de 0,001 na página inicial, com as fontes normais, atrasadas ou bloqueadas (360 a 1440 px). Zero na página "Animações". |
| Quadros, parado e rolando | mediana de 16,7 ms (60 por segundo), medida na rodada anterior e não repetida nesta |
| Tarefas longas ao rolar | nenhuma (medida na rodada anterior) |
| Erros de console e requisições com falha | nenhum |
| Primeira vista, sem compressão (servidor de teste) | 218 KB: 127 KB de texto (HTML, CSS e JS) e 91 KB de fontes. Nenhuma imagem e nenhum vídeo antes de a pessoa rolar. |
| Primeira vista, com compressão gzip (o que as hospedagens entregam) | cerca de 130 KB: os 127 KB de texto viram 38 KB |
| Vídeos somados | 2,03 MB. Cada um só é baixado na hora de tocar. |
| Rolagem lateral | nenhuma em 320, 360, 390, 1280, 1366 e 1440 px |

A meta de 200 KB na primeira vista é atingida com compressão ligada na hospedagem (é o padrão nas hospedagens comuns de site estático). Sem compressão, ficam 218 KB.

**Trocas feitas de propósito** para a página inicial caber em 8 telas no celular:
- As perguntas das Dúvidas têm 52 px de altura de toque no celular, e não os 60 px do plano. Continua acima do mínimo de 44 px.
- O respiro das seções no celular é de 56 px, e não de 72 px.

**O que não bate com o plano e ficou assim:**
- O vídeo da Navalha é escuro do começo ao fim (o site é escuro de propósito). O primeiro quadro mostra o site, mas o brilho médio dele é 25 de 255, abaixo dos 40 que o plano pedia.
- No computador com tela baixa (1280x720), o vídeo de cada trabalho diminui para caber inteiro abaixo do menu. O nome, a frase e os links aparecem com um pouco de rolagem.
- No vídeo da Navalha, um rótulo pequeno do próprio site gravado passa por cima de outro por um instante. Está dentro da gravação: só some gravando o vídeo de novo.
- O cabeçalho do cartão do pedido é "MACH · Cartão do pedido" (antes era "Cartão de embarque"), para a peça ter uma referência de aviação só.
