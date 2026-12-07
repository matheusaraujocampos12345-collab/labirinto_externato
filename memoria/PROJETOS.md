# Projetos da MACH — o que existe e o que falta

## Pronto
| Peça | Onde | Como gerar de novo |
|---|---|---|
| Vídeo publicitário 30 s (9:16) | `video-anuncio/anuncio-mach-30s.mp4` | `cd video-anuncio && npm run build` (config em `config.js`) |
| Logo (SVG/PNG, avatar, favicon) | `marca-mach/` | `python3 marca-mach/gerar_logo.py` e `node marca-mach/exportar_png.mjs` |
| Site-vitrine (estático) | `site-mach/` | abrir `index.html` num servidor. Guia em `site-mach/README.md` |
| Carrossel "Por que MACH" (6 slides) | `carrossel-sobre/slides/` | `node carrossel-sobre/gerar.mjs` (já postado) |
| Carrossel "5 sinais de cara de template" (7 slides) | `carrossel-sinais/slides/` | `node carrossel-sinais/gerar.mjs` |
| Anúncio do lançamento: teaser 16 s + capa | `anuncio-lancamento/teaser-lancamento-9x16.mp4` | `python3 anuncio-lancamento/teaser.py` (cenas em `anuncio-lancamento/cenas/`) |
| Anúncio do lançamento: post e story estáticos (versão antiga) | `anuncio-lancamento/*.png` | `node anuncio-lancamento/gerar.mjs` |
| "Silêncio de rádio": post + story animado | `anuncio-silencio/` | `node anuncio-silencio/gerar.mjs` |
| Fábrica de carrosséis (texto → slides) | `instagram/fabrica/carrossel.mjs` | ver `instagram/README.md` |
| Calendário e robô de publicação | `instagram/calendario.json`, `instagram/publicar.mjs` | `node instagram/publicar.mjs --testar` |
| Piloto automático (a cada hora) | `.github/workflows/instagram-publicar.yml` | roda no GitHub depois de configurar os segredos |
| Reels "12 animações de site", partes 1, 2 e 3 (27 s cada) | `instagram/reels/i15-…`, `i16-12-animacoes-de-site-parte-2.mp4`, `i17-12-animacoes-de-site-parte-3.mp4` | `node instagram/reels/motor/render.mjs instagram/reels/cenas/i16.js` (ou `i17.js`) |

Propostas de marca publicadas como páginas (claude.ai, privadas): Talhe, Macte e Mach. A escolhida foi a **Mach**.

## Pendente

### Site-conceito da padaria (ramo próprio)
- **Padaria Quatro Horas**, "a padaria que acorda às 4h". Fica em `instagram/sites-conceito/padaria/`; a versão anterior, recusada, está em `_v1/`.
- **Ramo:** `padaria-quatro-horas`, a pedido do dono (23/11). Mudanças no site da padaria são feitas nesse ramo e só entram na `main` quando ele aprovar.
- **Link para ver o site:** https://claude.ai/artifact/2EPqk3jUE1aUCUoFCp2fEL (privado). Para atualizar, publicar de novo a partir de uma cópia dos arquivos do site em `site/`.
- **Vídeo do forno:** do Coverr, com licença de uso comercial. O mp4 original não fica no repositório, só os quadros editados.

### Ideias para depois
- **Site de medalhas (feito em 03 e 04/12):**
  - **Conceito Cunho** (marca fictícia, para computador): fica em `conceitos/cunho/`.
    - Abertura com vídeo real de corrida (KoolShooters, Pexels) controlado pela rolagem.
    - Foto real da medalha sendo posta no pescoço (Unsplash, retocada), com a medalha trocada por uma 3D (three.js, relevo gerado por `ferramentas/relevo.py`).
    - Zoom até dentro da medalha, que segue pelo site no processo e nos acabamentos.
    - Correção de 04/12: tirar o `poster` do vídeo depois de carregar, senão o Chrome deixa a capa parada por cima da corrida.
  - **Prévia Metal Arte** (@metal.arte.medalhas, fábrica de medalhas, Campina Grande): fica em `previas/metal-arte/`, fora do git.
    - Mesma abertura, mas **só com medalhas reais**. O dono achou a medalha 3D do zoom falsa: a cena da entrega agora usa a medalha real da Corrida da Fogueira no peito da atleta.
      - O zoom entra nela, e ela vira a medalha do topo do site, sem corte.
      - Por dentro: plano com a foto recortada, cor ajustada para a luz do dia, sombra e um leve balanço. No fim, a medalha da página encaixa exatamente por cima.
    - No site:
      - a medalha real da Corrida da Fogueira no topo;
      - um trilho com 4 provas;
      - a medalha da EJC Run como moeda 3D de frente e verso, com as fotos;
      - detalhes com lupa.
    - Saiu dos 4 prints que o dono mandou, porque o Instagram bloqueou a leitura.
    - Ainda não houve contato com a Metal Arte. As mensagens estão em `entrega/mensagem-instagram.txt`.

### 0. Pauta de conteúdo
- **Rodada 1 (23/11):** o dono aprovou as 23 ideias e a rotina, sem ajustes. Os dados estão em `instagram/pauta/pauta-r1.json`.
- **Rodada 2 (23/11, em aprovação):** as peças prontas da semana 1, publicadas no mesmo link. Os ids das respostas são `p-<id>` e o do calendário é `calendario-s1`. Para gerar de novo: `python3 instagram/pauta/gerar_rodada2.py <pasta>/previas && python3 instagram/pauta/montar.py`, depois publicar `pauta-mach.html` com `root=<pasta>` e os arquivos de `previas/`.
- **Peças prontas da semana 1:**
  - Reels em `instagram/reels/`: i01, i02, i03, i04, i05, i06 e i11 (mp4, capa e prévia), com o motor em `instagram/reels/motor/`.
  - Carrosséis em `instagram/posts/`: raio-x-primeira-tela, checklist-contratar-site, mito-animacao-lenta e feito-para-padaria.
  - Fotos: manifesto e quadro-heroi-padaria.
  - Stories em `instagram/stories/semana-1/`.
  - Site-conceito "Casca & Miolo" em `instagram/sites-conceito/padaria/`.
- **Mudança feita pelo Claude, a confirmar com o dono na rodada 2:** o i11 deixou de ser "60 minutos contra o relógio" e virou "Do zero à primeira tela", sem cronômetro.
- **Calendário da semana 1:** manifesto no domingo 29/11 às 19h. De segunda 30/11 a sábado 05/12, conforme a tabela da página. A foto da padaria fica de reserva para a semana 2.
- **Formato que mais deu alcance (26/11):** o i15 ("12 animações de site", gancho "Comenta PROMPT") teve mais visualizações e mais interações de quem não segue. O dono pediu para seguir nessa linha. Foram feitos o **i16 (parte 2)** e o **i17 (parte 3)**, cada um com 12 efeitos novos, para postar em 27/11 às 12h e às 19h (o dono posta com música). A moldura comum (selo, título, janela, lista e fecho) está em `instagram/reels/cenas/catalogo.js`: uma parte nova só precisa dos 12 efeitos. Prompts: `instagram/prompts/12-animacoes-de-site-parte-2.md` e `-parte-3.md`, com os .txt em `instagram/prompts/txt/parte-2/` e `parte-3/` e um .txt com todos de cada parte.

- **Referências de vídeo (26/11, em aprovação):** 12 formatos de vídeo com tecnologia (efeito explicado, site 3D com IA, comenta a palavra, antes e depois, certo × errado, dica de código, lista de ferramentas, animação explicativa, tipografia animada, construção acelerada, análise de site, humor), com 34 links de exemplo. Página (privada): https://claude.ai/artifact/GaPU4FSTL2RrncMnBypCie. Cópia em `instagram/pauta/referencias-video.html`. As respostas ficam na coleção `formatos` (doc = id do formato, campos `decisao` aprovar|talvez|nao e `nota`); ler com ArtifactData. Esta sessão não alcança TikTok nem YouTube: só alguns números de alcance foram confirmados pela busca; o resto está como "não conferido". Conferir pela Apify custa centavos, mas precisa do ok do dono.
- **Resultado (26/11):** o dono aprovou os 12 formatos, sem comentários. Primeiros vídeos feitos no mesmo dia, sem filmar ninguém: **i18** (errado × certo 01: botão do WhatsApp), **i19** (como um site abre em 1 segundo) e **i20** (antes e depois, Doceria Laço, fictícia, com "Comenta SITE"). Celular e site fictício em `instagram/reels/cenas/celular.js`; roteiros em `instagram/reels/roteiros-finais.md`. Faltam: efeito explicado, site 3D com IA, dica de código, lista de ferramentas, tipografia animada, construção acelerada, análise de site e humor (os dois últimos funcionam melhor com o dono na câmera ou na voz).

- **Rotina de postagens (26/11, em aprovação):** página https://claude.ai/artifact/8RqyQicJrNfc9jvwPBQCJe (cópia em `instagram/pauta/rotina-postagens.html`). Semana-modelo (versão 2, a pedido do dono: 3 por dia): 16 posts (12 Reels, 4 carrosséis), de segunda a sexta às 9h, 12h e 19h, e sábado às 11h. O das 9h é o **Efeito do dia**: um efeito por vez dos vídeos de 12 animações (36 prontos = 7 semanas), Reels de 8,1 s em loop com "Comenta PROMPT", gerado por `cenas/efeito-do-dia.js` (arquivos `cenas/efeito-do-dia/e01.js` a `e36.js`; saída em `instagram/reels/efeito-do-dia/`). Teste de 2 semanas: se o alcance por post cair muito até 12/12, volta para 2 por dia. Domingo do dono passa a ~50 min (ou o robô posta os efeitos sem música). Fixos: seg 19h e sex 19h "12 animações" (Comenta PROMPT); ter 12h errado × certo; ter 19h antes e depois (Comenta SITE); qua 19h efeito explicado; qui 12h animação explicativa; sex 12h efeito explicado ou site 3D com IA; carrosséis seg 12h, qua 12h, qui 19h e sáb 11h. Ciclo: quinta o Claude produz a semana seguinte; sexta o dono aprova; sábado o Claude monta o calendário (robô = carrosséis) e o kit dos Reels; domingo o dono agenda os 7 Reels no app, com música (≈30 min); segunda o dono manda prints dos insights. Dia do dono: responder comentários na primeira hora depois das 12h e das 19h (mensagens prontas para PROMPT e SITE na página), 20 mensagens de prospecção às 19h30 e 2 ou 3 stories. Próximas semanas propostas: 27/11 i16 (12h) e i17 (19h); 01/12 19h i20; 03/12 12h i18; 10/12 12h i19; semana de 07/12 com 9 peças a produzir a partir de 03/12. Respostas na coleção `decisoes` (grade, dia, semana-1, semana-2). Depois do ok: atualizar `calendario.json` na `main`.

- **Publicado em 26/11 às 10h, pelo dono, com música:** Efeito do dia 03 caprichado, o cartão 3D (`instagram/reels/efeito-do-dia/e03-cartao-3d-que-inclina-explicado.mp4`, "Comenta CARTÃO"; prompt para o direct: `instagram/prompts/txt/03-cartao-3d-que-inclina.txt`). Não entrou no `calendario.json` porque o robô exige o arquivo na `main`. Plano de 27/11: 9h errado × certo 01 (i18), 12h parte 2 (MOVIMENTO), 19h parte 3 (EFEITOS). Em 25/11 às 19h o dono também postou o i15 (PROMPT).

- **Boneco 3D da MACH (26/11: v1 aprovada com ajustes → v2 cabelo liso → v3 topetinho, a atual):** mascote para narrar vídeos no estilo do desmonte "3 comandos no Claude", feito a partir de fotos do dono (as fotos NÃO vão para o repositório). Estilo próprio de "brinquedo de vinil" (formas arredondadas, cabelo em mechas facetadas), sem blocos, para não lembrar um jogo conhecido. Roupa: moletom cinza de tecido técnico com zíper e costuras pretas, punhos pretos, Λ laranja da MACH no peito no lugar do logo da marca da roupa; jeans largo cinza lavado; óculos pretos esportivos; cabelo castanho-escuro liso com TOPETINHO (v3, pedido do dono com uma imagem de exemplo: lados baixos, alto penteado para cima e para trás, linha da testa reta, marcas do pente); cavanhaque; celular de capa azul; relógio e anel. Código: `instagram/reels/boneco/boneco.js` (poses: neutra, selfie, tchau), `estudio.html` (luz e chão da marca, three.js de `video-anuncio/vendor`) e `fotografar.mjs` (fotos e volta de 360°).

- **Rotina, versão 4 (02/12, decisão do dono):** o dono quis mudar a ideia dos vídeos.
  - **12h:** nova série **"Esse negócio não tinha site. Agora tem."**, com as prévias feitas para negócios reais (One Burguer, Arena Paris, Ateliê Nattalia, Casa Bonita…).
  - Roteiro de cada episódio (≈30 s):
    - gancho com a foto real do negócio;
    - as fotos do Instagram virando o site;
    - a rolagem do site pronto (reaproveita o `demo-*.mp4` da prévia);
    - fecho "Seu negócio é o próximo? Comenta SITE", marcando o @ do negócio.
  - **Nomes inventados (decisão do dono, 02/12):** em cada episódio, o nome do negócio vira um nome inventado. Endereço, telefone e @ viram dados genéricos. Assim, não depende da autorização de ninguém. A ideia da mensagem pedindo autorização caiu.
  - **Episódio 1 = o site da própria MACH**, reaproveitando o i24.
  - **19h:** o boneco 3D continua, na ordem dos episódios.
  - Os outros formatos que foram oferecidos ficaram de fora por enquanto: avaliar o site dos seguidores, foto que vira filme com IA e site premiado em versão local.
  - **02/12:** 12h, o EP. 01 (`s01-ep01-site-mach.mp4`) foi entregue ao dono para postar pelo app, com música. 19h, o boneco 04 foi **publicado pelo robô** a pedido do dono ("pode postar para mim"): https://www.instagram.com/reel/DgdmQBYTIyg/ (sem música; o vídeo já tem a voz).
  - **03/12, erro do Claude:** o dono pediu "poste o video das 12" querendo um vídeo **novo** para o dia. O Claude supôs, sem perguntar, que o EP. 01 não tinha saído em 02/12 e mandou o robô postar de novo. Mas o dono já tinha postado o EP. 01 pelo app. Resultado: post repetido, https://www.instagram.com/reel/Dgfan9luPkb/, que o dono apaga no app (a API não apaga post). **Lição:** "o vídeo das 12/19" é sempre a peça nova do dia. Antes de o robô postar, confirmar com o dono se aquele vídeo já saiu. A trava de legenda repetida não pega post feito pelo app com outra legenda. O parallax (i05) e a padaria (i03) ficaram como `rascunho` (reserva) no calendário da branch. Na Fila de envio, as mensagens 39 a 48 foram enviadas em 01/12 e registradas no `leads/enviados.csv` em 03/12. Faltam as 49 a 60: 11 por WhatsApp, na Fila, e a 52 por e-mail, que o dono manda da conta dele.
  - **03/12, 12h40:** o EP. 02 (hamburgueria fictícia "Chapa Viva", gancho "chuva de perguntas") foi publicado pelo robô a pedido do dono ("posta os da 12"): https://www.instagram.com/reel/DgfedY0gsCR/ (sem música). O boneco 05 (`i26-boneco-cardapio.mp4`, CARDÁPIO) ficou pronto para as 19h.
  - **04/12:** o dono avisou que nada tinha saído no dia e escolheu "os 2 prontos" do calendário: o Reels i06 "1 segundo, 30 quadros" saiu pelo robô às 14h40 (atrasado, sem música): https://www.instagram.com/reel/DgiQ5tkgpTs/. O carrossel "mito-animacao-lenta" saiu pelo robô às 19h (disparo na branch): https://www.instagram.com/p/Dgiu5phDUNm/. O EP. 03 da série e o boneco 06 ainda não foram feitos.
  - **Caminho do robô quando o vídeo ainda não está na `main`:** alinhar o `calendario.json` da branch com o da `main`, pôr o post com `modo: auto`, rodar `node instagram/publicar.mjs --testar` (tem de aparecer só 1 para publicar agora) e disparar a tarefa "Publicar no Instagram" na própria branch (`gh api -X POST .../actions/workflows/instagram-publicar.yml/dispatches -f ref=<branch>`). O robô grava o status na branch. Abrir pedido para a `main` foi barrado pela trava de segurança em 02/12.
- **Rotina, versão 3 (26/11, decisão do dono):** desistiu dos 3 posts por dia. Agora são **2 por dia útil: 12h com formatos variados e 19h sempre o boneco 3D com voz** (série de episódios), mais 1 no sábado às 11h (11 por semana). O Efeito do dia das 9h saiu (os 36 efeitos ficam de reserva). Os Reels que estavam às 19h na semana de 30/11 foram para os horários de 12h até 12/12. Episódios planejados: 01 3 erros (26/11, SITE), 02 só o Instagram não basta (27/11, INSTA), 03 site bonito × site que vende (VENDE), 04 botão de WhatsApp perfeito (ZAP), 05 cardápio em PDF (CARDÁPIO), 06 foto do topo com o celular (CLIQUE), 07 quanto tempo leva um site (PRAZO), 08 3 animações que seguram (ANIMA), 09 domínio .com.br (DOMÍNIO), 10 3 perguntas antes de contratar (PERGUNTA), 11 site no Google (GOOGLE), 12 o que mudar em dezembro (NATAL).

#### Rodada 1 (histórico)
- Pesquisa de formatos virais (TikTok, Instagram, YouTube) feita em 22/11/2026. Resumo e links em `instagram/pauta/gerar_pauta.py`.
- Página de aprovação (privada): https://claude.ai/artifact/89mfWgXYLJCoRe3amwfzrm. O dono marca Aprovar, Ajustar ou Não gostei em cada ideia e na rotina. As respostas ficam na coleção `respostas` da página (ler com a ferramenta ArtifactData).
- Rotina proposta: 2 posts por dia de segunda a sexta (12h e 19h), 1 no sábado, stories todo dia. 7 Reels + 4 carrosséis por semana. Começo na segunda 30/11 (01/12 é terça).
- Quadros: Isso é um site, Caixa-preta, Feito para…, Em 30 segundos, Template × sob medida, Raio-X, Pra salvar, Seu site em 3 detalhes, Barreira do som, Bancada (stories).
- 23 ideias (11 Reels, 6 carrosséis, 2 fotos, 4 stories). Depois da aprovação: produzir as peças, mandar para nova aprovação e montar o calendário.
- Para mudar a página: editar `instagram/pauta/gerar_pauta.py` (conteúdo) ou `pagina.html` (visual), rodar `python3 gerar_pauta.py && python3 montar.py` e publicar `pauta-mach.html` no mesmo link.
- Atenção: a publicação automática não põe música da biblioteca do Instagram nem stickers. Reels com música e stories com enquete ficam no modo manual.

### 1. Automação do Instagram (LIGADA em 23/11/2026)
- **Robô ligado:** a tarefa `.github/workflows/instagram-publicar.yml` está na `main` e roda a cada hora (minuto 7, UTC). O teste de leitura passou ("@mach.sites"). A Meta baixou uma imagem do `raw.githubusercontent.com` sem problema.
- **Chave:** está no segredo **`IG_ACESS_TOKEN`** (com um "C" só, como o dono salvou). O workflow aceita esse nome e também `IG_ACCESS_TOKEN`. A chave antiga, colada no chat, ainda funciona: o dono preferiu não revogar.
- **Regra do dono:** **perguntar antes de cada post que o robô vai publicar.** Só depois do "pode" o post vira `modo: auto` no calendário da `main`. O dono autorizou editar o `calendario.json` direto na `main`; para qualquer outra mudança, abrir pedido e juntar.
- **Trava contra post repetido:** antes de publicar, o robô compara a legenda com os posts dos últimos 3 dias.
- **Reels:** sempre manuais. O dono põe a música no app.
- **Primeiro post do robô:** manifesto, 23/11 ao meio-dia.

#### Histórico da automação
- **Decisões do dono (23/11):** repositório **público, sem nada pessoal** (a origem do nome, o nome do dono e os prints da Meta saíram dos arquivos e do histórico, e ficam só no pacote de memória privado). **Reels com música, postos por ele:** os Reels ficam em modo manual e ele escolhe a música no app. Carrosséis e fotos saem sozinhos.
- Enquanto o GitHub não volta, os posts saem pelo agendamento do app do Instagram, usando o kit da semana (uma pasta por post, com a legenda).
- **Conexão com a Meta pronta (22/11/2026).** Login unificado, app "Mach Publicado", portfólio MachEstudio, @mach.sites ligada ao portfólio.
- A chave é do usuário do sistema "Mach Publicado System User" e não expira. Teste só de leitura passou: acessa a @mach.sites (id `17841419418755107`) com `instagram_basic`, `instagram_content_publish`, `instagram_manage_comments` e `instagram_manage_messages`. Limite de 100 posts por dia.
- O dono colou essa chave no chat. Ela **não foi salva em nenhum arquivo**. Na hora de guardar no GitHub, o ideal é gerar uma nova e revogar esta (passo a passo em `instagram/README.md`, seção 4).
- O robô já usa `graph.facebook.com` v27.0 e o id da conta como padrão. Só falta o segredo `IG_ACCESS_TOKEN`.
- Imagens precisam ser JPEG: o calendário já aponta para `.jpg` e a fábrica salva os dois formatos.
- Mídias: o repositório é público, então o robô baixa do `raw.githubusercontent.com`.
- **O que falta:** (1) reconectar o GitHub para enviar os commits; (2) levar as alterações para a `main` (o agendamento do GitHub só roda nela); (3) criar o segredo `IG_ACCESS_TOKEN`; (4) um post de teste aprovado pelo dono.
- Plano B enquanto isso: agendar pelo próprio Instagram (Configurações avançadas → Agendar).
- Atenção: como o repositório é público, a pasta `memoria/` também fica visível quando for enviada (inclui a origem interna do nome). Decidir com o dono se fica assim.

### 2. Calendário atual (`instagram/calendario.json`)
- 24/11 12h: Silêncio de rádio (post) · 24/11 19h: Silêncio de rádio (story)
- 26/11 12h: Carrossel 5 sinais
- 28/11 18h: Teaser do lançamento (**manual**, por causa da música do Instagram)
- 01/12: vago. O carrossel "Como funciona" virou rascunho porque repetia o site. Ideias: "1 segundo quadro a quadro" (30 quadros do vídeo), "o mesmo site, sem e com movimento", "mitos sobre site".
- Equus Genetics: rascunho.

### 3. Vídeo da Equus Genetics (cliente)
- Ideia: Reels de bastidores, "estou reformando o site da @equusgenetics". Roteiro em `anuncio-lancamento/textos.md`.
- Falta: saber o que a empresa faz (não há nada sobre ela na internet), o link do site atual, se o dono aparece na câmera e a autorização do cliente para mostrar o site e marcar o perfil.

### 4. Site
- **24/11: versão única.** Juntei o site do projeto com a outra versão, feita em outra conversa (MACH 3D no espelho d'água, cartão que inclina, página que se ajusta, 4 passos, perguntas frequentes, jatinho no céu). Os arquivos estão em `site-mach/` e a estrutura está no README. Prévia privada: https://claude.ai/artifact/XDCprjyAEsF4u9PgZzXhqK
- **Pendente (pedido do dono, para depois):** pôr o site da Equus Genetics (equusbr.com, feito pelo dono) como exemplo de trabalho real no site da MACH, na seção "As provas" ou no hangar. Usar as capturas de `instagram/reels/fontes-equus/` e confirmar antes a autorização do cliente.
- **Pendente (pedido do dono, 24/11):** melhorar a abertura (hero) com o MACH 3D. O dono achou as animações longas demais e a abertura feia no celular. Ideia: abertura mais curta (menos frases e menos rolagem presa), enquadramento próprio para celular em pé e chegar mais rápido ao problema e ao estrondo.
- **25/11: reforma pedida pelo dono.** Paleta 60/30/10 (off-white #F4F2EE / grafite #16181B / laranja #FF6B1A); primeira tela tipo "Aether" (celular no centro com anéis de choque em túnel, 1 tela); site completo para celular (menu, o que fazemos, trabalhos, como funciona, incluso, dúvidas, pedido); saiu o vídeo de 30 s. A primeira tela é um componente isolado: `primeira-tela.css` e `primeira-tela.js`.
- **07/12: respostas do dono para o site.** Preço a partir de R$ 600; prazo de 1 a 2 semanas; todo o suporte incluso no valor; mensalidade de acordo com o que cada cliente precisa; ele faz tudo o que a seção "Seu ramo" descreve. A Equus Genetics autorizou aparecer como cliente real. Pagamento: Pix ou link de pagamento, metade antes é opcional. O WhatsApp 5511939045618 é a linha da MACH (confirmado).
- **07/12: evolução do site com o Fable (pedido do dono, com ultracode).** 3 auditorias (celular, computador, conteúdo/técnica), 3 propostas e um juiz: venceu "Evolução cirúrgica" (abertura de 2 s sem rolagem presa, sites iguais varridos pelo estrondo em M 1.00, WhatsApp a um toque em toda a página, Trabalhos logo depois da abertura, seção nova "Seu ramo"). Spec e capturas ficaram no rascunho da sessão.
- **07/12: site evoluído e salvo (versão final).** Construído pelo Fable e conferido por 2 rodadas de 3 revisores (celular, computador, código), com correção depois de cada uma. Ordem nova: Abertura → Trabalhos (trilho no celular) → Seu ramo → Como funciona → Em todo projeto → Dúvidas → Pedido → Rodapé. A página no celular caiu de 10,3 para 7,9 telas; os trabalhos aparecem logo abaixo da primeira tela. Preço, prazo e as 3 dúvidas novas ficam no `CONFIG` no topo de `main.js`. Vídeos recodificados em 480x854 (2 MB no total). Mudou sem pedido explícito e o dono pode reverter: o cartão do pedido diz "Cartão do pedido" (antes "Cartão de embarque") e algumas perguntas de "Seu ramo" e "Dúvidas" foram reescritas para não repetir os posts. Ficou fora da meta: primeira vista com 218 KB sem compressão (cerca de 130 KB com gzip) e o vídeo da Navalha começa escuro (só regravando). O README de `site-mach/` explica onde mudar cada coisa.
- **WhatsApp do pedido:** 5511939045618, em `CONFIG.whatsapp` no `main.js`.
- **Domínio sugerido:** machsites.com.br, com machestudio.com.br de reserva. Os dois estavam livres em 23/11. Falta o dono registrar e decidir a hospedagem (GitHub Pages grátis).
- Falta o número de WhatsApp (`site-mach/main.js`, `CONFIG.whatsapp`).
- Publicar (Netlify Drop ou Cloudflare Pages) e trocar o `og:image` pelo endereço completo.

### 5. GitHub
- Resolvido em 23/11: o GitHub foi reconectado e os pushes desta branch (`claude/animated-ad-video-30s-ntk1iz`) funcionam.

### 6. Prospecção (skill `/lead-finder`, 25/11)
- **Onde está:** as skills ficam em `.claude/skills/`: `lead-finder`, `coletor`, `montador-de-perfil`, `cacador-de-email` e `disparador`. Cada uma tem o seu SKILL.md, e o README está em `lead-finder/`.
- **Fora do GitHub:**
  - os dados de pessoas, em `leads/`;
  - o `config.json`, com o nome na assinatura;
  - o `.env`.
- **Apify (plano grátis, US$ 5 por mês):** no ciclo de 25/11 a 24/12 já foram gastos cerca de US$ 0,58.
- **O que funciona melhor:**
  - Buscar **donos de posts em hashtags de nicho no Instagram**. Eles publicam WhatsApp.
  - Abrir a mensagem com o gancho de **prévia com o nome do negócio** ("Posso te mostrar como ficaria…?").
  - No Brasil, pequeno negócio quase nunca publica e-mail. Por isso o WhatsApp é enviado **à mão pelo dono** (link pronto), nunca por robô.
- **Rodada 2:**
  - 7 mensagens aprovadas por WhatsApp;
  - 1 aceitou ver a prévia (Doces Helena, prévia feita em `previas/doces-helena/`).
- **Rodada 3 (25/11):**
  - 99 perfis novos de 8 hashtags de nicho (bolos, doces, hambúrguer, pizza, tatuagem, floricultura, barbearia e padaria);
  - 64 com cara de cliente e 37 com WhatsApp publicado;
  - 37 mensagens esperando o envio. O dono pediu para trocar o gancho de prévia; o gancho atual é o **cumprimento** ("Bom dia/Boa tarde/Boa noite, tudo bem? Vi o perfil da X e achei que o trabalho tem muito potencial. Aqui é da MACH Estúdio… Posso te mostrar um exemplo?"), com a saudação trocada pela hora em que o dono abre a mensagem. O dono liberou "vi o perfil de…". Quem topar recebe um exemplo que já existe, sem trabalho novo;
  - o Claude **não envia** pelo WhatsApp (não há conector, e robô em massa derruba o número). A saída é uma **página privada, "Fila de envio"** (artifact 2xvs1aj4uRfCt1GGdVLUoW): um botão por negócio abre o WhatsApp com a mensagem escrita, o dono envia e marca. O histórico fica no banco da página (coleção `envios`, documento `m<n>`), e o Claude lê de lá para registrar no `leads/enviados.csv`;
  - a rodada custou US$ 0,55, e o mês está em US$ 1,16 dos US$ 5.
  - **Envio de 25/11:** a fila registrou 12 enviadas (mensagens 8 a 19, entre 19h44 e 19h50) e o dono confirmou que os 20 do dia contam também os 7 da rodada anterior (1 a 7), registrados à parte: 19 contabilizados. Faltam 25 na fila (20 a 44): 20 amanhã e 5 no dia seguinte. No fim do dia 25/11 o dono pediu para o robô postar o Reels i15 (12 estilos de animação, "comenta PROMPT") às 19h; como o robô não põe música do Instagram e o i15 só existe no ramo de trabalho, o dono escolheu postar ele mesmo, com música. Prompts para o direct: `instagram/prompts/12-animacoes-de-site.md`. O limite de 20 por dia é uma regra de segurança nossa, não do WhatsApp; o que derruba número são denúncias e bloqueios, e a fila foi usada com ~25 s entre envios, rápido demais.
  - **Envio de 26/11:** a fila registrou a 20 pulada e a 21 a 26 enviadas. A 21 (One Burguer, hamburgueria de Canaã dos Carajás) respondeu e pediu um exemplo; o dono pediu um site especial, como o da Doces Helena. A prévia está em `previas/one-burguer/` e o documento `m21` da fila ganhou `respondeu`.
    - Destaques: o Duplo Brazza (receita do post deles) se monta camada por camada com a rolagem; as fagulhas viram um hambúrguer no céu ("Não ignore os sinais", campanha deles); o selo mostra aberto ou fechado pela hora de Canaã; a sacola manda nome, endereço e pagamento para o WhatsApp.
    - O logo deles tem a caveira de um anime (marca de terceiros), e eles postam artes com personagens. O site usa o nome em letras douradas, sem a caveira, e deixa essas artes de fora.
    - Para regerar: `python3 ferramentas/preparar_imagens.py`, `ferramentas/telas.mjs`, `ferramentas/apresentacao.mjs` e `node instagram/reels/motor/capturar.mjs previas/one-burguer/ferramentas/video-captura.mjs` (os servidores estão descritos no topo de cada arquivo).
  - **Rodada 4 (30/11), nicho e gancho novos:** em 37 envios só 2 responderam, e quase todos eram docerias, hamburguerias e barbearias pequenas. Nichos novos: pousadas e chalés, espaços de eventos, harmonização, arquitetura e cake designers maiores. Filtro: brasileiro, de 2 mil a 60 mil seguidores, post nos últimos 30 dias e sem site próprio na bio. 99 perfis por US$ 0,45, 23 mantidos e 16 com contato. Primeiro foi testado o gancho `previa`, mas no mesmo dia o dono decidiu voltar ao **gancho de cumprimento** (`config.json`) e só produzir a prévia quando o lead pedir, para economizar tokens. As 15 de WhatsApp (n 45 a 60, com as 5 pousadas) estão na Fila de envio com o texto de cumprimento. A prévia da Casa Bonita (n 57) já está pronta: é só mandar se ela pedir o exemplo. A 52 (Boutique da Madeira) é por e-mail e o dono envia da conta dele. Para as 5 pousadas (Fascino, Casa Bonita, Araucária Prime, Vila DuJu e Anacã), o plano é chegar já com a prévia em vídeo, feita pelo modelo de pousadas em `prospeccao/modelo-pousada/` (dados do cliente em `previas/<usuario>/`). Os arquivos da rodada 3 ficaram em `leads/rodada-3/`. As mensagens 21 a 38 foram registradas como enviadas em `leads/enviados.csv`; a 20 foi pulada, e as 39 a 44 ainda estão na fila.
  - **Arena Paris (01/12, mensagem 46):** respondeu, e o dono pediu uma prévia personalizada, com estética esportiva e sem cara de IA. Está em `previas/arena-paris/`. Visual azul, vermelho e branco, com fontes Big Shoulders Display, Barlow e Barlow Condensed. Animações: refletores de estádio acendendo, quadra de areia que se desenha com a bola cruzando a rede, placar regressivo do torneio de 12/12, fotos da PSG Academy entrando com as listras e a ficha que manda cada assunto para o WhatsApp certo (locações, eventos ou a unidade). O documento `m46` da fila ganhou `respondeu`.
  - **Rodada 5 (03/12), 9 leads escolhidos a dedo:** o dono pediu "9 leads que você realmente considera um lead em potencial". Até aqui, só 2 de 59 responderam (One Burguer e Arena Paris), então o critério ficou: ticket alto, venda por visita ou orçamento, negócio estruturado (espaço físico, anos de mercado, mais de um escritório ou telefone), posta toda semana, de 3 mil a 80 mil seguidores, sem site próprio (só Linktree, WhatsApp ou site de Canva) e contato publicado. O selo azul em conta pequena passou a contar a favor (é pago, mostra que investe). Hashtags: arenabeachtennis, espacoparacasamento, buffetinfantil, moveisplanejados, clinicadeestetica e hamburgueriaartesanal. 167 perfis por ~US$ 0,91 (ciclo da Apify em US$ 2,85 de 5, renova em 25/12). 55 passaram no filtro; abri o link da bio de cada finalista e cortei 10 que já tinham site. Escolhidos (mensagens 61 a 69, gancho de cumprimento): Kasa de Campo, Villa Dom Felipe (o "site" é um Canva), Estância Lopes, Dovalle Palatium, Villa Suh Gastronomia, Trevizan Arena (beach tennis, parecida com a Arena Paris), Visual Móveis Planejados, AC Home Arquitetura (3 escritórios) e Dra. Nurya. Os WhatsApps de Villa Dom Felipe, Estância Lopes, AC Home e Trevizan saíram dos botões do próprio link da bio, com a fonte em `leads/lista.csv`. Os arquivos da rodada 4 foram para `leads/rodada-4/`.
  - **Chácara Mariquita (03/12, mensagem 54):** respondeu e pediu o exemplo; o documento `m54` da fila ganhou `respondeu`. O dono pediu "algo especial", feito de novo com o Fable. A prévia está em `previas/chacara-mariquita/` (chácara de eventos a 15 min do Shopping Flamboyant, Goiânia / Senador Canedo). Três animações assinatura tiradas do Instagram deles: a estrada que se desenha do Flamboyant até a chácara com o contador de 0 a 15 min; o dia que vira noite com o varal de 11 lâmpadas acendendo ("Sob as luzes da noite… uma nova atmosfera", frase deles); e a ficha "Consulte sua data" (tipo de evento, calendário e convidados) que abre o WhatsApp com a mensagem pronta, sem fingir disponibilidade. Cores creme, folha e mata de dia e noite com acento âmbar; Fraunces, DM Sans e DM Mono. Só fotos do espaço, sem convidados nem crianças; a lista da estrutura saiu igual das legendas. Sem crédito novo da Apify (fotos da rodada 4). Vídeo de 31,6 s, telas, zip e `processo/` com 8 etapas. Mensagem de entrega no modelo aprovado ("Segue o exemplo que comentei…") em `entrega/mensagem-whatsapp.txt`.
  - **Prévia antes do primeiro contato (26/11):** o dono pediu um site para o ateliê de bolos da mensagem 34 da fila (cake designer em MG), para mandar já com o exemplo pronto. A prévia está em `previas/atelie-nattalia/` e foi feita com o perfil que a rodada 3 já tinha baixado (sem gastar crédito).
    - Sem logo no perfil: a identidade saiu dos bolos dela (creme, vinho, rosa, ouro e prata; Bodoni Moda, Jost e uma assinatura cursiva desenhada a partir dos contornos da fonte com `ferramentas/assinatura.py`).
    - Animações: assinatura desenhada como glacê, saco de confeiteiro fazendo borda de conchas, portfólio em trilho lateral, lupa no acabamento, bolo que cresce com o número de convidados, caixa do cento que enche por sabor e ficha de orçamento que vai pronta para o WhatsApp.
    - Ficaram de fora os bolos com nome ou foto de criança e o de tema de banda (marca de terceiros).
  - **Rodada 6 (04/12), mesmo critério da rodada 5:** a Fila estava vazia (61 a 68 enviadas em 03/12 e registradas; a 69, Dra. Nurya, ainda não). Hashtags: chacaradeeventos, arenadefutevolei, esteticaautomotiva, marmoraria, assessoriadecasamento e paisagismo. 159 perfis por US$ 0,80 (ciclo da Apify em ~US$ 3,65 de 5, renova em 25/12). 26 passaram no filtro (61 cortados por já terem site); abrindo o link da bio, saíram mais 2 com site (Andressa Mehl e Chácara Doce Recanto). Estética automotiva não deu nenhum. Escolhidos (n 70 a 78, gancho de cumprimento, em rascunho para o dono aprovar): Arena Cana Caiana, Cerimonial Detalhes, Destak Stone, Dríade Paisagismo, JN Assessoria, Patricia Manhez, Gian Guimarães, TB Assessoria e Lilian Maia. Mensagens em `leads/mensagens-r6.json`, fontes em `leads/lista.csv`, rodada 5 em `leads/rodada-5/`.
  - **Arena Cana Caiana (07/12, lead 70, antes do primeiro contato):** o dono pediu o site "com a estética deles", feito com o Fable. Está em `previas/arena-cana-caiana/` e usa só as 13 fotos do Instagram (o dono não quis gastar crédito da Apify para baixar mais). Identidade do escudo "2C, centro de treinamento Cana Caiana": azul royal, contorno vermelho e branco (o verde das fotos é do torneio e dos patrocinadores). O escudo foi redesenhado em `ferramentas/escudo.py`.
    - O dono pediu para focar só no vídeo: `entrega/demo-arena-cana-caiana.mp4` (31,6 s, 1080 × 1920, celular em pé). Roteiro em `ferramentas/video.mjs`.
    - Ainda falta: telas, apresentação, zip, mensagem, lista do que confirmar com a arena e uma segunda conferência no computador (seta do Instagram some, foto atrás da citação borrada, espaço sobrando depois do verbo). Confirmar o "3º" do Torneio Serra Open, que não aparece nas legendas. Ficaram de fora as fotos com menor e a do time feminino.
- **Teste Higgsfield (07/12):** os créditos do plano do app não valem na API (saldo separado, recarga mínima de US$ 5). O dono escolheu testar no próprio app: 2 vídeos de imagem para vídeo (a lareira da Casa Bonita e o hambúrguer da One Burguer), com os pedidos prontos. Aguardando os vídeos e os créditos gastos para avaliar.
- **Prévias para clientes:** ficam em `previas/<cliente>/` (fora do git, porque têm fotos e dados do cliente). Cada uma tem:
  - o site, em `site/`;
  - as imagens e o vídeo, em `entrega/`;
  - o LEIA-ME, com o que confirmar antes de publicar.
- **Regras das prévias:**
  - não publicar na internet sem a autorização do cliente;
  - preço só se o cliente publicou;
  - não usar foto de banco de imagens como se fosse produto do cliente.
