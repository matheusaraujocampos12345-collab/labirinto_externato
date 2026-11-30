/* Modelo de prévia MACH Estúdio · pousadas e chalés. Todo o conteúdo do cliente vem de js/cliente.js (window.CLIENTE). */
(function () {
  'use strict';
  const C = window.CLIENTE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const suave = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const zap = (txt) => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(txt)}`;
  const letras = (txt, atraso = 0) => [...txt].map((ch, k) => (ch === ' ' ? ' ' : `<span class="letra" style="--k:${k};--atraso:${atraso}ms">${esc(ch)}</span>`)).join('');
  const T = C.textos || {};

  // ---------- textos fixos ----------
  document.title = `${C.nome} · ${C.local_curto || C.local}`;
  $('[data-descricao]').setAttribute('content', T.chamada || '');
  const marcaHtml = `<span>${esc(C.nome_curto)}<small>${esc(C.tipo)}</small></span>`; // no topo, o nome escrito (o logo vai no rodapé)
  $('[data-marca]').innerHTML = marcaHtml;
  $('[data-rodape-marca]').innerHTML = C.logo ? `<img src="${C.logo}" alt=""><span>${esc(C.nome)}</span>` : `<span>${esc(C.nome)}</span>`;
  $('[data-local]').textContent = C.local;
  $('[data-local-rodape]').textContent = C.local;
  $('[data-chamada]').textContent = T.chamada || '';
  $('[data-sobre-texto]').textContent = T.sobre || '';
  $('[data-destaques-titulo]').textContent = T.destaques_titulo || 'O que espera por você.';
  if (T.galeria_titulo) $('[data-galeria-titulo]').textContent = T.galeria_titulo;
  if (T.reserva_titulo) $('[data-reserva-titulo]').textContent = T.reserva_titulo;
  $('[data-reserva-sub]').textContent = T.reserva_sub || 'Escolha as datas e a mensagem chega pronta no WhatsApp.';
  $('[data-obs]').placeholder = T.obs_exemplo || 'Ex.: chegada mais tarde';
  $$('[data-arroba]').forEach((el) => { el.textContent = `@${C.instagram}`; });
  $$('[data-insta]').forEach((a) => { a.href = `https://www.instagram.com/${C.instagram}/`; });
  $$('[data-zap-numero]').forEach((a) => { a.textContent = C.whatsapp_texto; });
  $$('[data-zap-duvida]').forEach((a) => { a.href = zap(C.mensagens.duvida); });
  if (C.pet) $('[data-pet-campo]').hidden = false;

  // ---------- tarefas por tempo (funcionam com o relógio falso da gravação) ----------
  const tarefas = [];
  const animar = (dur, passo, atraso = 0) => new Promise((ok) => { tarefas.push({ ini: null, atraso, dur, passo, ok }); pedir(); });

  // ---------- abertura ----------
  const heroi = $('[data-heroi]');
  const H = C.fotos.heroi;
  const textoHeroi = `
    <div class="heroi-texto">
      <p class="rotulo sobe" style="--atraso:100ms">${esc(C.tipo)} · ${esc(C.local_curto || C.local)}</p>
      <h1 class="heroi-nome">${letras(C.nome_curto, 200)}</h1>
      ${T.frase_heroi ? `<p class="heroi-frase sobe" style="--atraso:700ms">${esc(T.frase_heroi)}</p>` : ''}
      <div class="heroi-botoes sobe" style="--atraso:900ms"><a class="botao botao-acento" href="#reserva">Consultar datas <svg><use href="#i-seta"/></svg></a>${C.heroi === 'arco' ? '' : '<a class="botao botao-claro" href="#sobre">Conhecer</a>'}</div>
    </div>`;
  const modo = reduzir && C.heroi === 'janela' ? 'cortina' : C.heroi;
  heroi.classList.add(`heroi-${modo}`);
  if (modo === 'janela') {
    heroi.innerHTML = `<div class="heroi-fixo">
      <div class="heroi-foto"><img src="${H[0]}" alt="" fetchpriority="high"></div>
      ${C.atmosfera === 'nevoa' ? '<canvas class="nevoa" data-nevoa aria-hidden="true"></canvas>' : ''}
      ${textoHeroi}
      <div class="janela" aria-hidden="true"><div class="folha folha-e" data-folha="e"></div><div class="folha folha-d" data-folha="d"></div></div>
      <span class="fresta" data-fresta aria-hidden="true"></span>
      <div class="placa" data-placa aria-hidden="true"><p class="rotulo">${esc(C.tipo)}</p><b>${esc(C.nome_curto)}</b></div>
      <p class="heroi-dica" data-dica><span>role para abrir</span><i></i></p>
    </div>`;
  } else if (modo === 'arco') {
    heroi.innerHTML = `${textoHeroi}<figure class="arco">${H.map((s, i) => `<img src="${s}" alt="" class="${i ? '' : 'ativa'}">`).join('')}</figure>`;
  } else {
    heroi.innerHTML = `<div class="heroi-fixo"><div class="heroi-foto">${H.map((s, i) => `<img src="${s}" alt="" class="${i ? '' : 'ativa'}">`).join('')}</div>
      ${C.atmosfera === 'nevoa' ? '<canvas class="nevoa" data-nevoa aria-hidden="true"></canvas>' : ''}${textoHeroi}</div>`;
  }
  const folhaE = $('[data-folha="e"]'), folhaD = $('[data-folha="d"]'), fresta = $('[data-fresta]'), placa = $('[data-placa]'), dica = $('[data-dica]');
  const fotoHeroi = $('.heroi-foto img', heroi);
  const textoEl = $('.heroi-texto', heroi);
  let abertoAuto = 0, abertoMostrado = 0;
  function desenhaJanela(t) {
    if (modo !== 'janela') return;
    const r = heroi.getBoundingClientRect();
    const q = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
    const a = reduzir ? 1 : Math.max(abertoAuto + 0.015 * Math.sin(t / 900), suave(0, 0.55, q));
    abertoMostrado = a;
    folhaE.style.transform = `translateX(${(-a * 6).toFixed(2)}%) rotateY(${(-a * 108).toFixed(2)}deg)`;
    folhaD.style.transform = `translateX(${(a * 6).toFixed(2)}%) rotateY(${(a * 108).toFixed(2)}deg)`;
    fresta.style.opacity = (1 - suave(0.02, 0.3, a)).toFixed(3);
    placa.style.opacity = (1 - suave(0.3, 0.5, a)).toFixed(3);
    dica.style.opacity = (1 - suave(0.4, 0.6, a)).toFixed(3);
    const kb = (t / 1000) % 40;
    fotoHeroi.style.transform = `scale(${(1.28 - 0.2 * a + 0.004 * kb).toFixed(4)}) translateY(${(q * 4).toFixed(2)}%)`;
    textoEl.classList.toggle('mostra', a > 0.5);
  }
  function trocaFotos(seletor, intervalo) { // troca de foto em loop (arco e cortina)
    const fotos = $$(seletor, heroi);
    if (fotos.length < 2 || reduzir) return;
    let k = 0;
    const passo = () => animar(intervalo, () => {}).then(() => { fotos[k].classList.remove('ativa'); k = (k + 1) % fotos.length; void fotos[k].offsetWidth; fotos[k].classList.add('ativa'); passo(); });
    passo();
  }

  // névoa da serra: manchas claras que andam devagar
  const nevoa = $('[data-nevoa]');
  let nx = null, NW = 0, NH = 0, DPR = 1;
  const manchas = [];
  function medeNevoa() {
    if (!nevoa) return;
    nx = nevoa.getContext('2d');
    DPR = Math.min(2, devicePixelRatio || 1);
    NW = nevoa.offsetWidth; NH = nevoa.offsetHeight;
    nevoa.width = NW * DPR; nevoa.height = NH * DPR;
    if (!manchas.length) for (let i = 0; i < 9; i++) manchas.push({ x: Math.random(), y: 0.45 + Math.random() * 0.5, r: 0.25 + Math.random() * 0.3, v: 0.004 + Math.random() * 0.008, a: 0.05 + Math.random() * 0.08 });
  }
  function desenhaNevoa(dt) {
    if (!nx) return;
    nx.setTransform(DPR, 0, 0, DPR, 0, 0);
    nx.clearRect(0, 0, NW, NH);
    for (const m of manchas) {
      m.x += m.v * dt; if (m.x - m.r > 1.2) m.x = -m.r;
      const cx = m.x * NW, cy = m.y * NH, rr = m.r * Math.max(NW, NH);
      const g = nx.createRadialGradient(cx, cy, 0, cx, cy, rr);
      g.addColorStop(0, `rgba(255,255,255,${m.a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      nx.fillStyle = g; nx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
    }
  }

  // ---------- números e destaques ----------
  $('[data-numeros]').innerHTML = (C.numeros || []).map((n, i) => `<li data-revela style="--i:${i}"><b data-conta="${n.valor}" data-pre="${esc(n.prefixo || '')}" data-suf="${esc(n.sufixo || '')}">${esc(n.prefixo || '')}${n.valor}${esc(n.sufixo || '')}</b><span>${esc(n.rotulo)}</span></li>`).join('');
  if (!(C.numeros || []).length) $('[data-numeros]').remove();
  $('[data-destaques]').innerHTML = (C.destaques || []).map((d, i) => `<li class="destaque" data-revela style="--i:${i % 3}"><svg aria-hidden="true"><use href="#d-${d.icone}"/></svg><h3>${esc(d.titulo)}</h3><p>${esc(d.texto)}</p></li>`).join('');
  if (!(C.destaques || []).length) $('[data-destaques-secao]').remove();
  function contaNumero(el) {
    const alvo = Number(el.dataset.conta);
    if (!Number.isFinite(alvo) || reduzir) return;
    animar(1400, (t) => { el.textContent = `${el.dataset.pre}${Math.round((1 - Math.pow(1 - t, 3)) * alvo)}${el.dataset.suf}`; });
  }

  // ---------- um dia por aqui ----------
  const dia = $('[data-dia]');
  const D = C.dia || [];
  const CEUS = { manha: ['#CFE0E6', '#F5ECDF'], 'meio-dia': ['#B9D9EE', '#F7F2E6'], tarde: ['#EFB487', '#F7DDB9'], noite: ['#0E1729', '#26304A'] };
  if (D.length >= 3) {
    dia.hidden = false;
    $('[data-dia-fotos]').innerHTML = D.map((d, i) => `<img src="${d.foto}" alt="${esc(d.alt || '')}" class="${i ? '' : 'ativa'}" loading="lazy" decoding="async">`).join('');
    $('[data-dia-pontos]').innerHTML = D.map(() => '<li></li>').join('');
    // estrelas
    const ce = $('[data-estrelas]'), cx = ce.getContext('2d');
    const pintaEstrelas = () => { ce.width = ce.offsetWidth; ce.height = ce.offsetHeight; for (let i = 0; i < 120; i++) { cx.fillStyle = `rgba(255,255,255,${(0.3 + Math.random() * 0.7).toFixed(2)})`; cx.beginPath(); cx.arc(Math.random() * ce.width, Math.random() * ce.height * 0.6, Math.random() * 1.3, 0, 6.3); cx.fill(); } };
    requestAnimationFrame(pintaEstrelas);
  } else dia.remove();
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mistura = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`; };
  let diaAtual = -1;
  function desenhaDia() {
    if (!D.length || !dia.isConnected) return;
    const r = dia.getBoundingClientRect();
    if (r.top > innerHeight || r.bottom < 0) return;
    const p = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
    const n = D.length, pos = p * (n - 1);
    const k = Math.min(n - 1, Math.round(pos));
    const a = Math.floor(Math.min(pos, n - 1.001)), t = suave(0, 1, pos - a);
    const ca = CEUS[D[a].ceu] || CEUS.manha, cb = CEUS[D[Math.min(n - 1, a + 1)].ceu] || CEUS.manha;
    const fixo = $('.dia-fixo', dia);
    fixo.style.setProperty('--ceu', `linear-gradient(180deg, ${mistura(ca[0], cb[0], t)}, ${mistura(ca[1], cb[1], t)})`);
    const noite = D.map((d) => (d.ceu === 'noite' ? 1 : 0));
    const vn = noite[a] + (noite[Math.min(n - 1, a + 1)] - noite[a]) * t;
    fixo.style.setProperty('--noite', vn.toFixed(3));
    fixo.style.setProperty('--dia', (1 - vn).toFixed(3));
    fixo.style.color = vn > 0.5 ? '#F4F1EA' : '';
    // o sol atravessa o céu; a lua aparece no fim
    const w = fixo.clientWidth, h = fixo.clientHeight;
    const sx = 0.08 + 0.84 * clamp(pos / Math.max(1, n - 1.2), 0, 1);
    const sol = $('[data-sol]'), lua = $('[data-lua]');
    sol.style.transform = `translate(${(sx * w).toFixed(0)}px, ${(h * (0.2 + 0.5 * Math.pow((sx - 0.5) * 2, 2))).toFixed(0)}px)`;
    lua.style.transform = `translate(${(w * 0.8).toFixed(0)}px, ${(h * 0.14).toFixed(0)}px)`;
    if (k !== diaAtual) {
      diaAtual = k;
      $$('[data-dia-fotos] img', dia).forEach((im, i) => { if (i === k) { im.classList.remove('ativa'); void im.offsetWidth; } im.classList.toggle('ativa', i === k); });
      $$('[data-dia-pontos] li', dia).forEach((li, i) => li.classList.toggle('feito', i <= k));
      $('[data-dia-hora]').textContent = D[k].hora;
      const fr = $('[data-dia-frase]');
      fr.style.opacity = 0;
      setTimeout(() => { fr.innerHTML = `“${esc(D[k].texto)}”${D[k].fonte ? `<cite>${esc(D[k].fonte)}</cite>` : ''}`; fr.style.opacity = 1; }, reduzir ? 0 : 220);
    }
  }

  // ---------- galeria com paralaxe ----------
  const grade = $('[data-galeria]');
  const G = C.fotos.galeria || [];
  const nCol = matchMedia('(min-width: 900px)').matches ? 3 : 2;
  const colunas = Array.from({ length: nCol }, () => []);
  G.forEach((g, i) => colunas[i % nCol].push(g));
  grade.innerHTML = colunas.map((col, c) => `<div class="coluna" data-coluna="${c}">${col.map((g) => `<figure data-revela><img src="${g.src}" alt="${esc(g.alt || '')}" width="${g.w || ''}" height="${g.h || ''}" loading="lazy" decoding="async">${g.legenda ? `<figcaption>${esc(g.legenda)}</figcaption>` : ''}</figure>`).join('')}</div>`).join('');
  if (!G.length) $('[data-galeria-secao]').remove();
  const VEL = [-0.05, 0.06, -0.09];
  function desenhaGaleria() {
    const r = grade.getBoundingClientRect();
    if (r.top > innerHeight || r.bottom < 0) return;
    const m = r.top + r.height / 2 - innerHeight / 2;
    $$('[data-coluna]', grade).forEach((col, i) => { col.style.transform = `translateY(${(m * VEL[i % 3]).toFixed(1)}px)`; });
  }

  // ---------- reserva ----------
  if (C.fotos.reserva) $('[data-reserva-fundo]').style.backgroundImage = `url("${C.fotos.reserva}")`;
  const ficha = $('[data-ficha]'), balao = $('[data-balao]'), enviar = $('[data-enviar]'), noites = $('[data-noites]');
  const chegada = $('[data-chegada]'), saida = $('[data-saida]');
  const pessoas = { adultos: 2, criancas: 0 };
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const deIso = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null; };
  const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const br = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()} (${SEMANA[d.getDay()]})`;
  (function datasIniciais() { // próxima sexta a domingo
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const sexta = new Date(hoje); sexta.setDate(hoje.getDate() + ((5 - hoje.getDay() + 7) % 7 || 7));
    const domingo = new Date(sexta); domingo.setDate(sexta.getDate() + 2);
    chegada.min = iso(hoje); saida.min = iso(hoje);
    chegada.value = iso(sexta); saida.value = iso(domingo);
  })();
  function mensagem() {
    const f = new FormData(ficha);
    const campo = (k) => String(f.get(k) || '').trim();
    const a = deIso(chegada.value), b = deIso(saida.value);
    let t = `${C.mensagens.pedido}\n`;
    if (a) t += `\nChegada: ${br(a)}`;
    if (b) t += `\nSaída: ${br(b)}`;
    const n = a && b ? Math.round((b - a) / 864e5) : 0;
    if (n > 0) t += ` · ${n} ${n === 1 ? 'noite' : 'noites'}`;
    t += `\nHóspedes: ${pessoas.adultos} ${pessoas.adultos === 1 ? 'adulto' : 'adultos'}${pessoas.criancas ? `, ${pessoas.criancas} ${pessoas.criancas === 1 ? 'criança' : 'crianças'}` : ''}`;
    if (C.pet && f.get('pet')) t += '\nVou levar meu pet';
    if (campo('obs')) t += `\nObservação: ${campo('obs')}`;
    if (campo('nome')) t += `\nNome: ${campo('nome')}`;
    return { t, n };
  }
  const CURTA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const mostraChegada = $('[data-mostra-chegada]'), mostraSaida = $('[data-mostra-saida]');
  const curta = (d) => (d ? `${CURTA[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}` : 'escolher');
  [chegada, saida].forEach((el) => el.addEventListener('click', () => { try { el.showPicker(); } catch (e) { /* o navegador abre sozinho */ } }));
  function atualiza() {
    mostraChegada.textContent = curta(deIso(chegada.value));
    mostraSaida.textContent = curta(deIso(saida.value));
    const { t, n } = mensagem();
    noites.textContent = n > 0 ? `${n} ${n === 1 ? 'noite' : 'noites'}` : '—';
    balao.textContent = t;
    const hora = document.createElement('span'); hora.className = 'balao-hora'; hora.textContent = 'agora ✓✓';
    balao.append(hora);
    enviar.href = zap(t);
  }
  ficha.addEventListener('input', () => {
    const a = deIso(chegada.value), b = deIso(saida.value);
    if (a && (!b || b <= a)) { const d = new Date(a); d.setDate(a.getDate() + 1); saida.value = iso(d); }
    atualiza();
  });
  ficha.addEventListener('change', atualiza);
  $$('[data-contador]', ficha).forEach((c) => c.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const k = c.dataset.contador;
    pessoas[k] = clamp(pessoas[k] + (b.hasAttribute('data-mais') ? 1 : -1), k === 'adultos' ? 1 : 0, 20);
    c.querySelector('output').textContent = pessoas[k];
    atualiza();
  }));
  atualiza();

  // ---------- Instagram ----------
  $('[data-vitrine]').innerHTML = (C.vitrine || []).map((v, i) => `<a href="${v.post}" target="_blank" rel="noopener" data-revela style="--i:${i % 6}"><img src="${v.foto}" alt="${esc(v.alt || '')}" loading="lazy" decoding="async"></a>`).join('');

  // ---------- revelar ----------
  const reveladores = $$('[data-revela]');
  if ('IntersectionObserver' in window && !reduzir) {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('visivel'); io.unobserve(en.target);
      const n = en.target.querySelector('[data-conta]'); if (n) contaNumero(n);
    }), { rootMargin: '0px 0px -10% 0px' });
    reveladores.forEach((el) => io.observe(el));
  } else reveladores.forEach((el) => el.classList.add('visivel'));

  // ---------- laço ----------
  const topo = $('[data-topo]'), flutua = $('[data-flutua]'), reserva = $('#reserva'), fundoReserva = $('[data-reserva-fundo]');
  let pedido = 0, ultimoT = 0, ultimoY = scrollY;
  const naTela = (el) => { if (!el || !el.isConnected) return false; const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
  function quadro(agora) {
    pedido = 0;
    const dt = ultimoT ? Math.min(0.05, (agora - ultimoT) / 1000) : 0.016;
    ultimoT = agora;
    let continuar = false;
    for (let i = tarefas.length - 1; i >= 0; i--) {
      const tf = tarefas[i];
      if (tf.ini === null) tf.ini = agora;
      if (agora - tf.ini < tf.atraso) { continuar = true; continue; }
      const t = clamp((agora - tf.ini - tf.atraso) / tf.dur, 0, 1);
      tf.passo(t);
      if (t >= 1) { tarefas.splice(i, 1); tf.ok(); } else continuar = true;
    }
    const y = scrollY;
    const fimHeroi = heroi.offsetTop + heroi.offsetHeight - innerHeight * 0.6;
    topo.classList.toggle('rolou', y > fimHeroi || modo === 'arco');
    topo.classList.toggle('some', y > ultimoY + 2 && y > innerHeight);
    if (y < ultimoY - 2) topo.classList.remove('some');
    flutua.classList.toggle('on', y > innerHeight * 0.9 && !naTela(reserva));
    if (naTela(heroi)) {
      desenhaJanela(agora);
      if (nevoa && !reduzir) desenhaNevoa(dt);
      continuar = continuar || !reduzir;
    }
    if (!reduzir) {
      desenhaDia();
      desenhaGaleria();
      if (naTela(reserva)) fundoReserva.style.setProperty('--py', ((reserva.getBoundingClientRect().top - innerHeight / 2) * -0.08).toFixed(1));
    }
    ultimoY = y;
    if (continuar) pedir();
  }
  function pedir() { if (!pedido) pedido = requestAnimationFrame(quadro); }
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', () => { medeNevoa(); pedir(); });

  // ---------- começo ----------
  const comecar = () => {
    medeNevoa();
    if (modo === 'janela') {
      if (!reduzir) animar(1800, (t) => { abertoAuto = 0.24 * (1 - Math.pow(1 - t, 3)); }, 500);
      else textoEl.classList.add('mostra');
    } else {
      requestAnimationFrame(() => textoEl.classList.add('mostra'));
      trocaFotos(modo === 'arco' ? '.arco img' : '.heroi-foto img', 4500);
    }
    if (reduzir) desenhaDia();
    pedir();
  };
  if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]).then(comecar);
  else comecar();
  window.PREVIA = { atualiza, pessoas }; // usado na gravação do vídeo
})();
