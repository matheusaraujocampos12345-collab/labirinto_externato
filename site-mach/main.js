/* MACH Estúdio — site oficial (sem back-end)
   ─────────────────────────────────────────────
   CONFIGURAÇÃO */
const CONFIG = {
  whatsapp: '5511939045618',   // DDI + DDD + número, só dígitos
  instagram: 'mach.sites',
  mostrarEquus: true,          // false = some tudo da Equus
  // PREÇO E PRAZO: quem decide é o dono. Vazio = a frase não aparece. Nunca inventar.
  precoApartir: 'R$ 600',      // respondido pelo dono em 07/12
  prazoMedio: '1 a 2 semanas', // respondido pelo dono em 07/12
  // Perguntas que só entram no ar quando o dono escrever a resposta (resposta vazia = não aparece).
  duvidasExtras: [
    { p: 'Tem mensalidade?', r: 'Tem, e o valor depende do que o seu site precisa. Fica combinado no orçamento.' },
    { p: 'Quem atualiza preço e cardápio depois?', r: 'A MACH. Todo o suporte está incluso no valor.' },
    { p: 'Como eu pago?', r: 'Por Pix ou link de pagamento. Pagar metade antes de começar é opcional.' },
  ],
};

/* SEU RAMO: três perguntas que o cliente manda no WhatsApp e o que o site mostra no lugar.
   O dono ajusta aqui o que não oferecer. */
const RAMOS = {
  hamburgueria: {
    rotulo: 'Hamburgueria',
    pares: [
      ['Tem lanche sem carne?', 'Ingredientes de cada lanche, com os sem carne marcados.'],
      ['Qual é a promoção de hoje?', 'Promoção do dia em destaque, logo no começo.'],
      ['Dá para retirar aí?', 'Retirada explicada, com endereço e mapa.'],
    ],
    botao: 'Quero um site para a minha hamburgueria',
    msg: 'Oi, MACH. Tenho uma hamburgueria e quero um orçamento de site.',
  },
  arena: {
    rotulo: 'Arena esportiva',
    pares: [
      ['Tem horário hoje à noite?', 'Grade de horários por quadra e o pedido de reserva já escrito.'],
      ['Quanto é a hora?', 'Tabela de preços por quadra e horário.'],
      ['Onde fica?', 'Mapa e rota no mesmo lugar.'],
    ],
    botao: 'Quero um site para a minha arena',
    msg: 'Oi, MACH. Tenho uma arena esportiva e quero um orçamento de site.',
  },
  pousada: {
    rotulo: 'Pousada',
    pares: [
      ['Tem vaga no feriado?', 'Pedido de reserva com as datas já escritas.'],
      ['Como são os quartos?', 'Fotos de cada quarto, em tela cheia.'],
      ['Aceita pet?', 'Regras da casa respondidas na página.'],
    ],
    botao: 'Quero um site para a minha pousada',
    msg: 'Oi, MACH. Tenho uma pousada e quero um orçamento de site.',
  },
  eventos: {
    rotulo: 'Espaço de eventos',
    pares: [
      ['Cabe quantas pessoas?', 'Capacidade de cada salão, com fotos.'],
      ['Tem data livre?', 'Pedido de visita com a data já escrita.'],
      ['O que está incluso?', 'Lista do que entra em cada pacote.'],
    ],
    botao: 'Quero um site para o meu espaço',
    msg: 'Oi, MACH. Tenho um espaço de eventos e quero um orçamento de site.',
  },
  confeitaria: {
    rotulo: 'Confeitaria',
    pares: [
      ['Faz bolo para sábado?', 'Prazo de encomenda explicado antes da conversa.'],
      ['Quais sabores tem?', 'Sabores e tamanhos com foto.'],
      ['Como eu peço?', 'Pedido montado e enviado pronto no WhatsApp.'],
    ],
    botao: 'Quero um site para a minha confeitaria',
    msg: 'Oi, MACH. Tenho uma confeitaria e quero um orçamento de site.',
  },
  medalhas: {
    rotulo: 'Medalhas e troféus',
    pares: [
      ['Tem pedido mínimo?', 'Quantidade mínima e prazo à vista.'],
      ['Faz com a minha arte?', 'Modelos com foto e o caminho para enviar a arte.'],
      ['Manda orçamento?', 'Pedido com modelo e quantidade já escritos.'],
    ],
    botao: 'Quero um site para a minha empresa',
    msg: 'Oi, MACH. Trabalho com medalhas e troféus e quero um orçamento de site.',
  },
  outro: {
    rotulo: 'Outro',
    pares: [
      ['Vocês atendem o meu ramo?', 'Atendemos. Site institucional, página de vendas, portfólio ou catálogo.'],
      ['Por onde começa?', 'Por uma conversa. Você conta o que vende.'],
      // o preço vem do CONFIG: sem preço lá, a resposta fica só com a segunda frase
      ['Quanto custa?', (String(CONFIG.precoApartir || '').trim() ? 'A partir de ' + String(CONFIG.precoApartir).trim() + '. ' : '') + 'O valor fecha no orçamento, antes de começar.'],
    ],
    botao: 'Quero um site para a minha empresa',
    msg: 'Oi, MACH. Quero um orçamento de site para a minha empresa.',
  },
};

(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const temIO = 'IntersectionObserver' in window;
  const hash = (n) => {
    let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b);
    x ^= x >>> 13;
    x = Math.imul(x, 0xc2b2ae35);
    x ^= x >>> 16;
    return (x >>> 0) / 4294967296;
  };
  let ramoEscolhido = ''; // só é preenchido quando a pessoa toca num chip de "Seu ramo"; o Pedido usa

  /* ── WhatsApp: todo link com data-zap é montado a partir do CONFIG ── */
  const zapLink = (msg) => { const n = String(CONFIG.whatsapp || '').replace(/\D/g, ''); return 'https://wa.me/' + n + (msg ? '?text=' + encodeURIComponent(msg) : ''); };
  $$('[data-zap]').forEach((a) => { a.href = zapLink(a.dataset.zap); });

  /* ── Equus: liga e desliga (CONFIG.mostrarEquus) ── */
  $$('[data-equus]').forEach((el) => { if (!CONFIG.mostrarEquus) el.remove(); });
  $$('[data-sem-equus]').forEach((el) => { if (CONFIG.mostrarEquus) el.remove(); else el.hidden = false; });

  /* ── preço e prazo: só aparecem quando o dono preencher os dois campos do CONFIG ── */
  const preco = String(CONFIG.precoApartir || '').trim(), prazo = String(CONFIG.prazoMedio || '').trim();
  if (preco && prazo) {
    $$('[data-preco]').forEach((el) => { el.textContent = `Sites a partir de ${preco}. Prazo médio de ${prazo}.`; el.hidden = false; });
    const fp = $('#faq-preco');
    if (fp) fp.textContent = `Sites a partir de ${preco}, com prazo médio de ${prazo}. O valor final sai fechado no orçamento.`;
  }
  /* ── dúvidas extras: só as que têm resposta escrita ── */
  const faq = $('#faq');
  if (faq) {
    (CONFIG.duvidasExtras || []).forEach((d) => {
      if (!d || !String(d.p || '').trim() || !String(d.r || '').trim()) return;
      const det = document.createElement('details'), su = document.createElement('summary'), p = document.createElement('p');
      det.setAttribute('name', 'faq');
      su.textContent = d.p;
      p.textContent = d.r;
      det.append(su, p);
      faq.appendChild(det);
    });
  }

  /* ── uma só escuta de rolagem para tudo o que acompanha a página (progresso e "Como funciona") ── */
  const aoRolar = [];
  let quadroPedido = false;
  const agenda = () => {
    if (quadroPedido) return;
    quadroPedido = true;
    requestAnimationFrame(() => { quadroPedido = false; for (const f of aoRolar) f(); });
  };
  window.addEventListener('scroll', agenda, { passive: true });

  /* ── menu do celular: uma folha que cobre a tela ── */
  const menuBtn = $('#menu-btn'), menu = $('#menu-cel');
  let menuT = 0;
  const menuAberto = () => menuBtn.getAttribute('aria-expanded') === 'true';
  function abreMenu(abrir) {
    clearTimeout(menuT);
    menuBtn.setAttribute('aria-expanded', String(abrir));
    menuBtn.setAttribute('aria-label', abrir ? 'Fechar o menu' : 'Abrir o menu');
    document.documentElement.classList.toggle('menu-aberto', abrir);
    if (abrir) {
      menu.hidden = false;
      void menu.offsetWidth;
      menu.classList.add('aberto');
      menu.scrollTop = 0;
    } else {
      menu.classList.remove('aberto');
      if (reduz) menu.hidden = true;
      else menuT = setTimeout(() => { menu.hidden = true; }, 170);
    }
  }
  menuBtn.addEventListener('click', () => abreMenu(!menuAberto()));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) abreMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (!menuAberto()) return;
    if (e.key === 'Escape') { abreMenu(false); menuBtn.focus(); return; }
    if (e.key !== 'Tab') return;
    // foco preso: Tab circula entre o botão do menu e os itens da folha
    const itens = [menuBtn, ...$$('a', menu)];
    const i = itens.indexOf(document.activeElement);
    e.preventDefault();
    itens[(i < 0 ? 0 : i + (e.shiftKey ? -1 : 1) + itens.length) % itens.length].focus();
  });
  window.addEventListener('resize', () => { if (window.innerWidth >= 1100 && menuAberto()) abreMenu(false); agenda(); });

  /* ── o laranja do menu: o botão "WhatsApp" do topo só fica laranja quando nenhum
        outro botão laranja (abertura, pedido, chamada final das animações) está na tela ── */
  (function zapDoTopo() {
    const alvos = ['#pt-zap', '#b-zap', '#lab-zap'].map((s) => $(s)).filter(Boolean);
    if (!alvos.length || !temIO) { document.body.classList.add('zap-topo'); return; }
    const naTela = new Set();
    const io = new IntersectionObserver((en) => {
      en.forEach((x) => { if (x.isIntersecting) naTela.add(x.target); else naTela.delete(x.target); });
      document.body.classList.toggle('zap-topo', naTela.size === 0);
    }, { rootMargin: '-56px 0px 0px 0px' });
    alvos.forEach((a) => io.observe(a));
  })();

  /* ── progresso da página: a régua sob o menu vai de M 0.40 (topo) a M 1.00 (o pedido chega)
        e fecha em M 1.20 no fim. Nas outras páginas, vai direto de 0.40 a 1.20. ── */
  (function progresso() {
    const barra = $('.progresso i');
    if (!barra) return;
    const valor = $('.topo-mach'), pedido = $('#pedido'), abertura = $('#inicio'), como = $('#como'), topo = $('#topo');
    let yPedido = 0, yFim = 1, yAbertura = 0, yComoA = -1, yComoB = -1, ultimo = '';
    function mede() {
      // enquanto a régua da abertura ou a de "Como funciona" está à vista, o valor do menu fica escondido
      // (duas velocidades diferentes na mesma tela confundem)
      yAbertura = abertura ? abertura.offsetHeight - 80 : 0;
      if (como) {
        const r = como.getBoundingClientRect();
        yComoA = r.top + window.scrollY - window.innerHeight;
        yComoB = r.bottom + window.scrollY - (topo ? topo.offsetHeight : 0);
      }
      yFim = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      yPedido = pedido ? clamp(pedido.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.6, 1, yFim) : 0;
    }
    function atualiza() {
      const y = clamp(window.scrollY, 0, yFim);
      let m;
      if (!pedido) m = 0.4 + 0.8 * (y / yFim);
      else if (y <= yPedido) m = 0.4 + 0.6 * (y / yPedido);
      else m = 1 + 0.2 * ((y - yPedido) / Math.max(1, yFim - yPedido));
      barra.style.transform = 'scaleX(' + ((m - 0.4) / 0.8).toFixed(4) + ')';
      const txt = 'M ' + m.toFixed(2);
      if (valor && txt !== ultimo) { ultimo = txt; valor.textContent = txt; }
      if (valor) valor.classList.toggle('oculto', y < yAbertura || (y > yComoA && y < yComoB));
    }
    aoRolar.push(atualiza);
    const refaz = () => { mede(); atualiza(); };
    window.addEventListener('resize', refaz);
    window.addEventListener('load', refaz);
    if ('ResizeObserver' in window) new ResizeObserver(refaz).observe(document.body);
    refaz();
  })();

  /* ── TRABALHOS: trilho no celular, três colunas no computador.
        Nada pesa na primeira vista: a capa de cada vídeo só é pedida depois da primeira rolagem (ou toque),
        quando o cartão chega perto da tela, e o vídeo só é baixado na hora de tocar.
        Com "menos movimento" ou economia de dados, nenhum vídeo é baixado sem a pessoa tocar no botão.
        No celular toca só o cartão que está inteiro no trilho. ── */
  (function trabalhos() {
    const trilho = $('#trilho');
    if (!trilho) return;
    const cartoes = $$('.trab', trilho), videos = cartoes.map((c) => $('video', c));
    const conta = $('#trab-conta'), ant = $('#trab-ant'), prox = $('#trab-prox');
    const celular = window.matchMedia('(max-width: 899px)');
    const economia = !!(navigator.connection && navigator.connection.saveData);
    const total = cartoes.length, dois = (n) => String(n).padStart(2, '0');
    if (total === 2) trilho.classList.add('duas');
    const fracao = cartoes.map(() => 0), visivel = cartoes.map(() => false);
    let atual = 0, trilhoNaTela = false;

    function escreve() {
      const txt = celular.matches ? dois(atual + 1) + '/' + dois(total) : dois(total) + ' trabalhos';
      if (conta.textContent === txt) return;
      conta.textContent = txt;
      if (!reduz) { conta.classList.remove('corte'); void conta.offsetWidth; conta.classList.add('corte'); }
    }
    function capa(v) { if (!v.getAttribute('poster')) v.poster = v.dataset.poster; }
    function carrega(v) { capa(v); if (!v.getAttribute('src')) { v.src = v.dataset.src; v.preload = 'auto'; } }
    function avalia() {
      videos.forEach((v, i) => {
        const pode = !reduz && !economia && !v._pausadoPeloUsuario;
        // no celular toca um só: o cartão da vez (o mais inteiro no trilho), e só com 60% dele à vista
        const naVez = celular.matches ? (trilhoNaTela && i === atual && fracao[i] >= 0.6) : visivel[i];
        if (pode && naVez) { carrega(v); v.play().catch(() => {}); }
        else if (!naVez && !v.paused) v.pause();
      });
    }
    function setas() {
      if (!ant) return;
      const fim = trilho.scrollWidth - trilho.clientWidth;
      ant.disabled = trilho.scrollLeft <= 2;
      prox.disabled = trilho.scrollLeft >= fim - 2;
    }
    const passo = (dir) => trilho.scrollBy({ left: dir * (cartoes[0].offsetWidth + 16), behavior: reduz ? 'auto' : 'smooth' });
    if (ant) { ant.addEventListener('click', () => passo(-1)); prox.addEventListener('click', () => passo(1)); }
    let trilhoPedido = false;
    trilho.addEventListener('scroll', () => {
      if (trilhoPedido) return;
      trilhoPedido = true;
      requestAnimationFrame(() => { trilhoPedido = false; setas(); });
    }, { passive: true });
    trilho.addEventListener('keydown', (e) => {
      if (e.target !== trilho || !celular.matches) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); passo(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); passo(-1); }
    });

    videos.forEach((v) => {
      const btn = $('.video-btn', v.parentElement);
      const marca = () => {
        const tocando = !v.paused;
        btn.classList.toggle('tocando', tocando);
        btn.setAttribute('aria-label', tocando ? 'Pausar o vídeo' : 'Reproduzir o vídeo');
      };
      v.addEventListener('play', marca);
      v.addEventListener('pause', marca);
      const alterna = () => {
        carrega(v);
        if (v.paused) { v._pausadoPeloUsuario = false; v.play().catch(() => {}); }
        else { v._pausadoPeloUsuario = true; v.pause(); }
      };
      btn.addEventListener('click', alterna);
      v.addEventListener('click', alterna);
    });

    if (temIO) {
      // as capas: perto da tela (300 px), mas só depois do primeiro gesto da pessoa
      const perto = new IntersectionObserver((en) => {
        en.forEach((x) => { if (x.isIntersecting) { capa(x.target); perto.unobserve(x.target); } });
      }, { rootMargin: '300px 0px' });
      const GESTOS = ['scroll', 'pointerdown', 'keydown', 'touchstart'];
      const ligaCapas = () => {
        GESTOS.forEach((n) => window.removeEventListener(n, ligaCapas));
        videos.forEach((v) => perto.observe(v));
      };
      GESTOS.forEach((n) => window.addEventListener(n, ligaCapas, { passive: true }));
      // quanto de cada cartão está dentro do trilho (celular)
      const noTrilho = new IntersectionObserver((en) => {
        en.forEach((x) => { fracao[cartoes.indexOf(x.target)] = x.intersectionRatio; });
        let melhor = 0;
        fracao.forEach((f, i) => { if (f > fracao[melhor] + 0.01) melhor = i; });
        if (fracao[total - 1] >= 0.99 && fracao[melhor] <= fracao[total - 1]) melhor = total - 1; // no fim do trilho, vale o último
        if (melhor !== atual) { atual = melhor; escreve(); }
        avalia();
      }, { root: trilho, threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] });
      // o trilho na tela (celular) e cada vídeo na tela (computador)
      const naTela = new IntersectionObserver((en) => {
        en.forEach((x) => {
          if (x.target === trilho) trilhoNaTela = x.isIntersecting;
          else { visivel[videos.indexOf(x.target)] = x.isIntersecting; if (x.isIntersecting) capa(x.target); } // já na tela: a capa entra na hora
        });
        avalia();
      }, { threshold: 0.35 });
      videos.forEach((v) => naTela.observe(v));
      cartoes.forEach((c) => noTrilho.observe(c));
      naTela.observe(trilho);
    } else videos.forEach(capa);
    // no computador os cartões já aparecem lado a lado: o trilho não é parada de Tab nem pede para deslizar
    function acesso() {
      if (celular.matches) { trilho.tabIndex = 0; trilho.setAttribute('aria-label', 'Trabalhos. Deslize para o lado.'); }
      else { trilho.removeAttribute('tabindex'); trilho.setAttribute('aria-label', 'Trabalhos'); }
    }
    acesso();
    const troca = () => { escreve(); setas(); acesso(); avalia(); };
    if (celular.addEventListener) celular.addEventListener('change', troca);
    escreve();
    setas();
  })();

  /* ══ SEU RAMO · a pergunta do cliente entra, é riscada, e o site responde ══
     O HTML já traz a hamburgueria pronta (é o que aparece sem JavaScript).
     Com "menos movimento", a troca é instantânea e tudo já aparece riscado e respondido. */
  (function seuRamo() {
    const chips = $('#ramo-chips'), painel = $('#ramo-painel'), lista = $('#ramo-pares'), botaoVivo = $('#ramo-zap');
    if (!chips || !painel || !lista) return;
    const listaViva = lista;
    const abas = $$('[role="tab"]', chips);
    const anima = !reduz && temIO;
    let chave = 'hamburgueria', timers = [], jaEntrou = false;
    const limpa = () => { timers.forEach(clearTimeout); timers = []; };
    const depois = (ms, f) => timers.push(setTimeout(f, ms));
    function monta(k, lista = listaViva, botao = botaoVivo) {
      const r = RAMOS[k];
      lista.textContent = '';
      r.pares.forEach(([p, resp]) => {
        const li = document.createElement('li');
        const q = document.createElement('p'), s = document.createElement('span'), a = document.createElement('p');
        q.className = 'ramo-p'; s.textContent = p; q.appendChild(s);
        a.className = 'ramo-r'; a.textContent = resp;
        li.append(q, a);
        lista.appendChild(li);
      });
      botao.textContent = r.botao;
      botao.dataset.zap = r.msg;
      botao.href = zapLink(r.msg);
    }
    // a sequência: perguntas entram a cada 120 ms; 140 ms depois, o risco; em seguida, a resposta
    function sequencia(atraso) {
      $$('li', lista).forEach((li, i) => {
        const t = atraso + i * 120;
        depois(t, () => li.classList.add('q'));
        depois(t + 140, () => li.classList.add('x'));
        depois(t + 340, () => li.classList.add('r'));
      });
    }
    function pronto() { $$('li', lista).forEach((li) => li.classList.add('q', 'x', 'r')); }
    // o painel guarda a altura do ramo mais alto, para a página não pular na troca.
    // A medida é feita numa cópia invisível: o painel de verdade não é remontado (o leitor de tela não relê nada)
    let larguraMedida = 0;
    function medeAltura() {
      const w = painel.clientWidth;
      if (!w || w === larguraMedida) return;
      larguraMedida = w;
      const copia = painel.cloneNode(true);
      copia.removeAttribute('id');
      copia.removeAttribute('aria-live');
      copia.setAttribute('aria-hidden', 'true');
      $$('[id]', copia).forEach((el) => el.removeAttribute('id'));
      copia.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;pointer-events:none;min-height:0;width:' + w + 'px';
      const pai = painel.parentNode;
      const posicao = pai.style.position;
      pai.style.position = 'relative';
      pai.appendChild(copia);
      const l2 = $('ul', copia), b2 = $('a', copia);
      let maior = 0;
      Object.keys(RAMOS).forEach((k) => { monta(k, l2, b2); maior = Math.max(maior, copia.offsetHeight); });
      pai.removeChild(copia);
      pai.style.position = posicao;
      painel.style.minHeight = Math.ceil(maior) + 'px';
    }
    function escolhe(k, foco) {
      if (!RAMOS[k]) return;
      abas.forEach((b) => {
        const on = b.dataset.ramo === k;
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
        if (on) {
          painel.setAttribute('aria-labelledby', b.id);
          if (foco) b.focus();
          if (b.scrollIntoView && chips.scrollWidth > chips.clientWidth) {
            const rc = chips.getBoundingClientRect(), rb = b.getBoundingClientRect();
            if (rb.left < rc.left + 16 || rb.right > rc.right - 16) chips.scrollBy({ left: rb.left - rc.left - 20, behavior: reduz ? 'auto' : 'smooth' });
          }
        }
      });
      ramoEscolhido = RAMOS[k].rotulo;
      document.dispatchEvent(new Event('ramo-escolhido'));
      if (k === chave && jaEntrou) return;
      chave = k;
      limpa();
      if (!anima) { monta(k); return; }
      jaEntrou = true;
      lista.classList.add('sai');
      depois(120, () => { monta(k); lista.classList.remove('sai'); sequencia(20); });
    }
    chips.addEventListener('click', (e) => { const b = e.target.closest('[role="tab"]'); if (b) escolhe(b.dataset.ramo, false); });
    chips.addEventListener('keydown', (e) => {
      const i = abas.indexOf(document.activeElement);
      if (i < 0) return;
      let j = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % abas.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + abas.length) % abas.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = abas.length - 1;
      if (j < 0) return;
      e.preventDefault();
      escolhe(abas[j].dataset.ramo, true);
    });
    if (anima) {
      painel.classList.add('ramo-anima');
      const io = new IntersectionObserver((en) => {
        if (!en[0].isIntersecting) return;
        io.disconnect();
        if (!jaEntrou) { jaEntrou = true; sequencia(0); }
      }, { threshold: 0.35 });
      io.observe(painel);
    }
    medeAltura();
    window.addEventListener('resize', medeAltura);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { larguraMedida = 0; medeAltura(); });
  })();

  /* ══ COMO FUNCIONA · os passos acendem ao descer e o Λ se desenha ao lado ══
     A "linha de leitura" fica a 60% da altura da tela. q vai de 0 a 4 conforme os marcadores
     dos passos cruzam essa linha; cada etapa do desenho usa uma parte de q:
     esboço (passo 1) → traço (2) → cor laranja (3) → diamantes em sequência (4).
     A régua corre de M 0.40 a M 1.00. Só calcula perto da tela. Com "menos movimento", fica tudo aceso. */
  (function comoFunciona() {
    const como = $('#como'), lista = $('#passos');
    if (!como || !lista || reduz || !temIO) return;
    const itens = $$('li', lista), desenho = $('.como-desenho', como);
    const rN = $('.como-n', como), rM = $('.como-m', como);
    como.classList.add('como-anima');
    let ativo = -2, pertoDaTela = false, ultimoM = '';
    const vars = {};
    const poe = (el, nome, v) => {
      const s = v.toFixed(3);
      if (vars[nome] !== s) { vars[nome] = s; el.style.setProperty(nome, s); }
    };
    function atualiza() {
      if (!pertoDaTela) return;
      const linha = window.innerHeight * 0.6;
      const rl = lista.getBoundingClientRect();
      const ys = itens.map((li) => li.getBoundingClientRect().top + 9);
      let q;
      if (linha < ys[0]) q = (linha - ys[0]) / Math.max(1, ys[1] - ys[0]);
      else {
        let i = 0;
        while (i < ys.length - 1 && linha >= ys[i + 1]) i++;
        const fim = i < ys.length - 1 ? ys[i + 1] : rl.bottom;
        q = i + (linha - ys[i]) / Math.max(1, fim - ys[i]);
      }
      q = clamp(q, -1, 4);
      poe(lista, '--p', clamp((linha - rl.top - 9) / Math.max(1, rl.height - 39)));
      poe(desenho, '--a', clamp(q));
      poe(desenho, '--b', clamp(q - 1));
      poe(desenho, '--c', clamp(q - 2));
      const d = clamp(q - 3);
      poe(desenho, '--d1', clamp(d * 3));
      poe(desenho, '--d2', clamp(d * 3 - 1));
      poe(desenho, '--d3', clamp(d * 3 - 2));
      const r = clamp(q, 0, 3);
      poe(desenho, '--r', r / 3);
      const at = q < 0 ? -1 : Math.min(itens.length - 1, Math.floor(q));
      // o valor do rótulo é o mesmo que está marcado no passo da vez (M 0.40, 0.60, 0.80, 1.00)
      const m = 'M ' + (0.4 + 0.2 * Math.max(0, at)).toFixed(2);
      if (m !== ultimoM) { ultimoM = m; rM.textContent = m; }
      if (at !== ativo) {
        ativo = at;
        itens.forEach((li, i) => { li.classList.toggle('ativo', i === at); li.classList.toggle('passou', i < at); });
        rN.textContent = at < 0 ? itens.length + ' passos' : 'Passo ' + (at + 1) + ' de ' + itens.length;
      }
    }
    aoRolar.push(atualiza);
    new IntersectionObserver((en) => { pertoDaTela = en[0].isIntersecting; if (pertoDaTela) agenda(); }, { rootMargin: '25% 0px' }).observe(como);
    pertoDaTela = true;
    atualiza();
  })();

  /* ── blocos entram suaves (só os que começam fora da tela) ── */
  if (!reduz && temIO) {
    const ioB = new IntersectionObserver((en) => {
      en.forEach((x) => { if (x.isIntersecting) { x.target.classList.remove('fora'); ioB.unobserve(x.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    $$('[data-revela]').forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight * 0.95) {
        el.classList.add('fora');
        ioB.observe(el);
      }
    });
  }

  /* ══ PEDIDO · cartão de embarque + WhatsApp / direct ══
     Nenhum campo é obrigatório: com tudo vazio, a mensagem mínima já serve.
     (só existe no index.html; nas outras páginas este bloco não roda) */
  (function pedido() {
    const form = $('#form');
    if (!form) return;
    const campo = (n) => form.elements[n];
    const marcado = (n) => {
      const el = form.querySelector(`input[name="${n}"]:checked`);
      return el ? el.value : '';
    };
    const CODIGOS = { 'Site institucional': 'INS', 'Página de vendas': 'PGV', 'Portfólio': 'PRT', 'Cardápio ou catálogo': 'CAT', 'Ainda não sei': '???' };
    const voo = 'MCH-' + String(1000 + Math.floor(Math.random() * 9000));
    $('#c-voo').textContent = voo;
    const bZap = $('#b-zap'), bDirect = $('#b-direct'), cartao = $('#cartao'), barras = $('#c-barras');

    function dados() {
      return {
        nome: campo('nome').value.trim(),
        empresa: campo('empresa').value.trim(),
        tipo: marcado('tipo'),
        msg: campo('msg').value.trim(),
      };
    }
    function mensagem(d) {
      const linhas = ['Oi, MACH. Quero um orçamento de site.', ''];
      const n = linhas.length;
      if (d.nome) linhas.push(`Nome: ${d.nome}`);
      if (d.empresa) linhas.push(`Empresa: ${d.empresa}`);
      if (ramoEscolhido) linhas.push(`Ramo: ${ramoEscolhido}`);
      if (d.tipo) linhas.push(`Tipo: ${d.tipo}`);
      if (d.msg) linhas.push(`Sobre: ${d.msg}`);
      if (linhas.length > n) linhas.push('');
      linhas.push(`Pedido ${voo}`);
      return linhas.join('\n');
    }
    let semente = '';
    function desenhaBarras(txt) {
      if (txt === semente) return;
      semente = txt;
      let s = 0;
      for (const ch of txt) s = (s * 31 + ch.charCodeAt(0)) | 0;
      let html = '';
      for (let i = 0; i < 40; i++) html += `<i style="width:${1 + Math.floor(hash(s + i * 97) * 3.4)}px"></i>`;
      barras.innerHTML = html;
    }
    function atualizaPedido() {
      const d = dados();
      $('#c-nome').textContent = d.nome || '—';
      $('#c-empresa').textContent = d.empresa || '—';
      $('#c-cod').textContent = CODIGOS[d.tipo] || '???';
      $('#c-tipo').textContent = d.tipo || 'Seu site';
      desenhaBarras(d.nome + voo + d.tipo);
      bZap.href = zapLink(mensagem(d));
      bDirect.href = `https://ig.me/m/${CONFIG.instagram}`;
    }
    form.addEventListener('input', atualizaPedido);
    form.addEventListener('change', atualizaPedido);
    form.addEventListener('submit', (e) => e.preventDefault());
    document.addEventListener('ramo-escolhido', atualizaPedido);

    const toast = $('#toast');
    let toastT = 0;
    function aviso(txt) {
      toast.textContent = txt;
      toast.classList.add('on');
      clearTimeout(toastT);
      toastT = setTimeout(() => toast.classList.remove('on'), 3800);
    }
    function carimba() {
      cartao.classList.remove('carimbado');
      void cartao.offsetWidth;
      cartao.classList.add('carimbado');
    }
    bZap.addEventListener('click', () => {
      atualizaPedido();
      carimba();
      aviso('Abrindo o WhatsApp com a sua mensagem.');
    });
    bDirect.addEventListener('click', () => {
      const texto = mensagem(dados());
      const copiado = () => aviso(`Mensagem copiada. Cole no direct da @${CONFIG.instagram}.`);
      const reserva = () => {
        const ta = document.createElement('textarea');
        ta.value = texto;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        ta.remove();
        if (ok) copiado();
        else aviso(`Abra o direct da @${CONFIG.instagram} e conte sobre o seu projeto.`);
      };
      try {
        navigator.clipboard.writeText(texto).then(copiado, reserva);
      } catch (err) {
        reserva();
      }
      carimba();
    });
    atualizaPedido();
  })();

  /* ══ RODAPÉ · um jatinho escreve MΛCH no céu (uma vez ao entrar na tela; o toque repete) ══ */
  (function jatinho() {
    const ceu = $('#ceu');
    if (!ceu) return;
    const svg = $('svg', ceu), NS = 'http://www.w3.org/2000/svg';
    // O voo, trecho a trecho: 0 = voando sem rastro, 1 = rastro alumínio, 2 = rastro laranja (o Λ da marca)
    const ROTA = [
      ['M-110 255 Q-20 305 60 240', 0],
      ['M60 240 L60 60 L145 172 L230 60 L230 240', 1],
      ['M230 240 Q260 284 290 240', 0],
      ['M290 240 L375 60 L460 240', 2],
      ['M460 240 C520 330 770 150 690 60', 0],
      ['M690 60 L566 60 Q520 60 520 106 L520 194 Q520 240 566 240 L690 240', 1],
      ['M690 240 C745 300 700 15 750 60', 0],
      ['M750 60 L750 240', 1],
      ['M750 240 Q698 200 750 150', 0],
      ['M750 150 L920 150', 1],
      ['M920 150 Q978 108 920 60', 0],
      ['M920 60 L920 240', 1],
      ['M920 240 Q965 312 1130 185', 0],
    ];
    const trechos = [];
    let total = 0;
    const caminho = (d, cls) => {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      if (cls) p.setAttribute('class', cls);
      svg.appendChild(p);
      return p;
    };
    ROTA.forEach(([d, tipo]) => {
      // o rastro são três traços sobrepostos (largo e fraco → fino e forte)
      const rastro = tipo ? ['r3', 'r2', 'r1'].map((c) => caminho(d, c + (tipo === 2 ? ' quente' : ''))) : [];
      const linha = rastro[2] || caminho(d, 'guia');
      const len = linha.getTotalLength();
      rastro.forEach((p) => { p.style.strokeDasharray = len; p.style.strokeDashoffset = len; });
      trechos.push({ linha, rastro, len, em: total });
      total += len;
    });
    const jato = caminho('M16 0 L-12 -11 L-6 0 L-12 11 Z', 'jato');
    let t0 = 0, voando = false, pronto = false, rumo = 0;
    function desenha(dist) {
      for (const g of trechos) {
        if (!g.rastro.length) continue;
        const off = g.len - clamp(dist - g.em, 0, g.len);
        for (const p of g.rastro) p.style.strokeDashoffset = off;
      }
    }
    function voa(agora) {
      if (!voando) return;
      const u = clamp((agora - t0) / 5200), dist = u * total;
      let i = 0;
      while (i < trechos.length - 1 && dist > trechos[i].em + trechos[i].len) i++;
      const g = trechos[i], d = clamp(dist - g.em, 0, g.len);
      const a = g.linha.getPointAtLength(Math.max(0, d - 2)), b = g.linha.getPointAtLength(Math.min(g.len, d + 2));
      const quer = Math.atan2(b.y - a.y, b.x - a.x);
      rumo += Math.atan2(Math.sin(quer - rumo), Math.cos(quer - rumo)) * 0.3;
      const p = g.linha.getPointAtLength(d);
      jato.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(rumo * 57.2958).toFixed(1)}) scale(1.5)`);
      jato.style.opacity = 1;
      desenha(dist);
      if (u < 1) requestAnimationFrame(voa);
      else { voando = false; pronto = true; jato.style.opacity = 0; }
    }
    function decola() {
      if (voando) return;
      desenha(0);
      rumo = 0.5;
      voando = true;
      pronto = false;
      t0 = performance.now();
      requestAnimationFrame(voa);
    }
    if (reduz || !temIO) { desenha(total); return; }
    new IntersectionObserver((en) => { if (en[0].isIntersecting && !pronto) decola(); }, { threshold: 0.55 }).observe(ceu);
    ceu.addEventListener('click', () => { if (!voando) decola(); });
  })();
})();
