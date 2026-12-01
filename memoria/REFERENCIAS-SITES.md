# Referências de sites: o que aprender e como a MACH faz do seu jeito

Estudos de sites que o dono indicou. Nada é copiado: anotamos a técnica e a ideia, e a MACH refaz do zero, com a identidade de cada cliente.

## Gosto do dono (01/12)
- **White Desert: "gostei muito, muito mesmo".**
  - Quer usar algumas coisas dele, mas numa versão **leve**, nada "pesado e monstruoso".
  - É a referência de sofisticação da MACH.
- **Crav Burgers: achou "muito forçado".**
  - Gosta da ideia de um site **mais extrovertido**, mas na dose certa.
  - Um toque divertido por seção, não o site inteiro gritando.

## Estudos práticos (01/12)
- Fizemos duas páginas-demonstração aplicando as versões leves abaixo:
  - "sofisticado leve", com as fotos da Casa Bonita;
  - "extrovertido na dose certa", com as fotos da One Burguer.
- Ficam em `previas/_estilos/`, fora do git, com vídeos e telas em `entrega/`.
- Servem de ponto de partida para os próximos modelos da MACH.

## White Desert (white-desert.com) · estudado em 01/12/2026
Viagens de luxo para a Antártida. Foi Site do Dia no Awwwards em 09/2026. Feito em Next.js, com rolagem suave (Lenis) e um pouco de WebGL (OGL). As fotos da rolagem estão em `previas/_referencias/white-desert/`, fora do git.

### Estética
- **Claro e arejado:** fundo branco ou cinza bem claro, com **linhas verticais finas de grade** atravessando a página, como uma revista.
- **Letras:**
  - uma condensada enorme em caixa alta para as palavras-chave ("ANTARCTICA");
  - uma **serifada elegante em itálico** para os nomes das viagens;
  - uma sem serifa pequena para os detalhes.
  - É a mistura de condensada, itálico serifado e texto pequeno.
- **Cores frias com um único acento laranja:** a aba fixa na lateral direita ("Enquire") é laranja e fica sempre à vista. É o mesmo princípio da MACH: um laranja só.
- **Fotos aéreas como textura:** o gelo rachado vira fundo de seção, com cartões flutuando por cima.
- **Toque pessoal:** uma frase do fundador com **assinatura à mão**.
- **Números que contam a viagem:** um mapa escuro com a rota, mais "05:30 hrs · 4.220 km · −5 °C".
- **A marca gigante** ocupa a largura toda no rodapé.

### Animações
1. **Revelações lentas e elegantes:** os blocos aparecem em 1,4 s, com suavidade.
2. **Texto que "acende" com a rolagem:** o parágrafo começa cinza-claro e escurece linha por linha enquanto a pessoa lê.
3. **Títulos gigantes que se dissolvem na névoa** da foto, com a palavra meio por trás da paisagem.
4. **Faixa de foto com efeito de profundidade** (parallax alto).
5. **Persiana:** a foto se divide em tiras verticais que deslizam e revelam a próxima.
6. **Cartões dos acampamentos** entrando de lado, presos na tela, por cima da textura de gelo.
7. **Mapa preso na tela:** a rota se desenha e os números trocam enquanto se rola.

### Versão leve para a MACH (sem WebGL e sem vídeo pesado)
- Grade de linhas finas no fundo: custa quase nada e já dá ar de revista.
- Texto que acende com a rolagem nos parágrafos importantes.
- Palavra gigante na abertura, com a foto "comendo" a parte de baixo (degradê em vez de 3D).
- Mistura de letras: condensada, itálico serifado e texto pequeno.
- Aba fixa de ação na lateral, na cor de acento do cliente ("Reservar", "Pedir").
- Persiana de tiras para trocar fotos.
- Números da experiência. Exemplos: para uma pousada, "2h10 do aeroporto · 95 km · 18 °C de manhã"; para uma arena, "2 unidades · 5 modalidades".
- Frase do dono com assinatura (já usamos na prévia da Nattalia).
- Marca gigante no rodapé.
- Combina demais com **pousadas, hotéis, arquitetura e clínicas**.

## Crav Burgers (crav-burgers.vercel.app) · estudado em 01/12/2026
Conceito de hamburgueria feito pela Anyflow. Foi Site do Dia no Awwwards em 06/2026. Feito em Next.js. O dono achou "forçado", mas gosta do lado extrovertido. As fotos da rolagem estão em `previas/_referencias/crav/`, fora do git.

### Estética
- **Três cores fortes em blocos:** creme, vermelho vivo e amarelo, com texto quase preto. Cada seção tem uma cor.
- **Letras divertidas:** uma condensada brincalhona (Mouse Memoirs) nos títulos e uma "gordinha" (Modak) no logo gigante.
- **Figurinhas:**
  - um hambúrguer com olhos de desenho e luvas de mascote;
  - um personagem retrô;
  - etiquetas tortas ("Smashed fresh", "Bold flavor");
  - ingredientes recortados com borda branca.
- **Fotos de gente comendo**, em cartões levemente tortos, como polaroides espalhadas.

### Animações
1. **Ingredientes flutuando** em volta dos títulos (alface, tomate, queijo e carne), com profundidade.
2. **Divisões em onda** entre as seções coloridas, como molho escorrendo.
3. **Avião seguindo uma linha tracejada** entre fotos de cidades (Berlim, Londres, Nova York, Sydney, Tóquio).
4. **Carregamento e troca de página animados**, e um rodapé com o logo gigante e ingredientes saindo de trás.
5. O hambúrguer-mascote da abertura, com os olhos.

### Por que ficou "forçado"
- Tudo grita ao mesmo tempo: figurinha, mascote, etiqueta, ingrediente voando e três cores fortes, em todas as seções.
- As fotos são de banco de imagem, então não parecem de uma hamburgueria de verdade.

### Versão "extrovertida na dose certa" para a MACH
- **Um momento divertido por seção, no máximo:**
  - o mascote só na abertura;
  - uma ou duas etiquetas tortas na página inteira.
- **Ondas entre as seções** na cor do cliente: é barato e alegre.
- **Ingredientes flutuando só em volta do título principal**, com movimento leve.
- **Um objeto seguindo uma linha tracejada**, com sentido para o cliente. Exemplo: a moto de entrega da One Burguer.
- **Logo gigante no rodapé** com um detalhe espiando.
- **Fotos reais do cliente**, nunca de banco de imagem.
- Bom para **hamburgueria, açaí, sorveteria, pizzaria e festa infantil**.

## Modelo "Explore os detalhes" (página de um notebook de uma grande marca de tecnologia) · estudado em 01/12/2026

Só como referência de interação. Pela regra da marca, nada de nome, logo ou produto dessa empresa nas peças da MACH: aproveitamos só a técnica. As fotos da sequência estão em `previas/_referencias/explore-detalhes/`, fora do git.

### Como funciona
- **Palco:** uma foto grande num retângulo de cantos bem arredondados, com fundo cinza claro e uma foto inicial do produto.
- **Lista de pílulas:**
  - no computador, fica à esquerda, em coluna; no celular, vira uma fileira embaixo da foto, que corre para o lado;
  - cada pílula tem um "+" dentro de um círculo e um nome curto (Cores, Durabilidade, Tela…).
- **Ao tocar numa pílula:**
  - ela **cresce e vira um balão** de vidro fosco, no mesmo lugar, e empurra as pílulas de baixo;
  - o texto aparece depois que o balão já cresceu: um título em negrito e duas ou três linhas;
  - **a foto do palco troca** por uma foto daquele detalhe, com uma passagem suave;
  - aparecem **setas** para o anterior e o próximo (em cima e embaixo no computador, dos lados no celular) e um **"×"** no canto do palco;
  - ao fechar, o balão encolhe de volta para a pílula e volta a foto inicial.
- **No celular:** o balão nasce da pílula tocada e ocupa a parte de baixo da foto, entre as duas setas.

### Medidas e tempos tirados da página
- **Pílula:**
  - 56 px de altura e cantos de 28 px (meia altura);
  - vidro fosco com desfoque de 20 px;
  - nome com letra de 17 px em seminegrito.
- **Balão aberto:** cerca de 420 × 180 px no computador.
- **Tempos:**
  - a casca do balão cresce em uns 0,4 s, com saída suave;
  - o texto aparece com 0,25 s de atraso e leva 0,6 s;
  - o nome da pílula some e volta em 0,4 s, com 0,35 s de atraso.

### Por que funciona
- Mostra muita informação sem poluir: a pessoa abre só o que quer ver.
- O balão nasce do próprio botão, então a pessoa sabe de onde veio e para onde volta.
- A foto conversa com o texto: cada detalhe tem a sua imagem.

### Onde a MACH pode usar (do nosso jeito, com a identidade de cada cliente)
- **Hamburgueria:** os ingredientes do lanche (pão, blend, queijo, molho), com foto de cada um.
- **Pousada:** "conheça o chalé" (lareira, hidromassagem, vista, café da manhã).
- **Arena ou clube:** a estrutura (quadras de areia, refletores, área coberta, campo de FUT7).
- **Cake designer ou confeitaria:** o acabamento de um bolo (bico, pérolas, recheio).
- **Clínica:** os procedimentos, um por pílula.

## Lavva · Fogo e Carne (lavva.com.br) · estudado em 01/12/2026

Restaurante de churrasco coreano em São Paulo. O site foi feito no **Wix** (crédito: Projettare Design). Estudo feito no navegador do Claude, rolando a página no computador e no celular e gravando a rolagem. O Firecrawl não está conectado nesta sessão. As fotos da rolagem estão em `previas/_referencias/lavva/`, fora do git.

### Estética
- **Cinema no escuro.**
  - O fundo é quase todo preto, com fotos de comida e do salão em tom quente e escurecidas atrás do texto.
  - A sensação é de restaurante à noite, com luz baixa.
- **Foto em primeiro lugar.**
  - Cada seção é uma foto que ocupa a tela inteira, com um título curto e um texto corrido.
  - Os títulos não são enormes: o luxo vem da contenção.
- **Material do lugar como fundo.** O mármore vermelho e verde e a pedra do restaurante viram textura de seção. A identidade sai do espaço físico, não de um tema pronto.
- **Pessoas em preto e branco.** O chef e o arquiteto aparecem em retratos P&B, cada um com uma seção própria contando quem fez o quê.
- **Letras:** uma grotesca condensada nos títulos, um texto pequeno quase datilografado e o logo em pincelada.
- **Galeria de cartões altos:** fotos verticais de pratos e drinks, lado a lado, como uma vitrine.

### Animações (o que acontece ao rolar)
1. **Título que se monta letra por letra.** As letras surgem fora de ordem, espalhadas, e completam a frase. Depois o parágrafo aparece suave.
2. **Fundo que fica parado enquanto o texto passa por cima.** Depois ele escurece e troca pela foto da próxima seção.
3. **Cartões que sobem do pé da tela.** A fileira de fotos altas nasce baixinha e cresce até a altura toda, um cartão depois do outro.
4. **Retratos com zoom lento** e escurecidos, com o texto aparecendo por cima.
5. **Faixa de material** (mármore e pedra) que desliza com a foto de um prato em cima.

### O que eles fazem mal (e a MACH faz melhor)
- **Pesado:** é Wix, com uma página de quase 600 KB e muitos scripts. A MACH entrega sites leves.
- **Texto pequeno e escuro demais**, difícil de ler no celular. A MACH confere o contraste de cada texto.
- **Sem botão de reserva na primeira tela.** A reserva fica escondida no menu e num app externo. A MACH põe a ação principal à vista.
- **Parágrafos longos** em cima das fotos.

### Como a MACH reaproveita
- **Para restaurantes, bares e hamburguerias à noite:**
  - fundo escuro, fotos quentes escurecidas e um botão claro de pedido ou reserva logo na abertura;
  - foi o caminho da One Burguer.
- **Título letra por letra:**
  - virar uma receita nossa, com letras surgindo fora de ordem e um leve desfoque;
  - usar com moderação, só em títulos de seção.
- **Material do lugar como textura:**
  - pedir ao cliente uma foto da bancada, do piso ou da parede;
  - funciona em restaurante, ateliê, barbearia e marcenaria;
  - é o antídoto contra a "cara de template".
- **Cartões que sobem do pé da tela:** para cardápios e galerias.
- **Seção "quem faz" em P&B:** para negócios em que a pessoa é a marca, como cake designer, chef, tatuador ou arquiteto.
- **Seletor de idioma (PT, EN, ES):** para negócios de turista, como pousadas e restaurantes em área turística.
