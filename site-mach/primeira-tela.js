/* ═══ PRIMEIRA TELA (componente isolado) ═══
   Tudo num canvas 2D, sem WebGL e sem biblioteca. A sequência roda por tempo, uma vez por carregamento:
   1. "todos iguais" (0 a 1,4 s): um túnel de páginas-modelo idênticas, em cinza, vem na direção da tela;
      o Λ está apagado e a régua sobe de M 0.40;
   2. o estrondo (1,4 s, o único do site): clarão curto, um anel laranja fino que sai do Λ, as páginas são varridas
      e o Λ acende em laranja. A régua marca M 1.00;
   3. "o seu" (até 2,1 s): entram os anéis de choque, todos em alumínio, e a régua fecha em M 1.20.
   Depois fica o laço calmo: anéis lentos, o Λ flutuando, o brilho no traço e o pulso dos diamantes (CSS).
   A seção não prende a rolagem. Rolar, tocar ou apertar uma tecla antes da hora adianta o estrondo.
   No computador, anéis e Λ reagem de leve ao mouse; no celular, um toque dá um impulso no túnel.
   Com "menos movimento", fica o estado final, parado, com três anéis.
   Para trocar a primeira tela: substitua este arquivo, primeira-tela.css e o bloco do index.html. */
(function () {
  'use strict';
  var sec = document.getElementById('inicio');
  if (!sec) return;
  var palco = sec.querySelector('.pt-palco');
  var cv = sec.querySelector('.pt-aneis');
  var cena = sec.querySelector('.pt-cena');
  var cel = sec.querySelector('.pt-simbolo');
  var elRotulo = sec.querySelector('.pt-rotulo');
  var elMach = sec.querySelector('.pt-mach');
  var elPonteiro = sec.querySelector('.pt-ponteiro');
  var elRegua = sec.querySelector('.pt-regua');
  var elTexto = sec.querySelector('.pt-texto');
  var ctx = cv && cv.getContext ? cv.getContext('2d') : null;
  var acende = function () { sec.classList.add('pt-aceso', 'pt-calmo-ok'); };
  if (!ctx || !cel || !cena || !elRotulo || !elMach || !elPonteiro) { acende(); return; } // fica o estado final, parado
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* o volume do Λ: cópias do traço atrás da frente, cada vez mais fundas e mais escuras */
  var frente = cel.querySelector('.pt-frente');
  var CAMADAS = 10, PASSO = 2.2;
  for (var c = CAMADAS; c >= 1; c--) {
    var cam = frente.cloneNode(true);
    cam.classList.remove('pt-frente');
    cam.classList.add('pt-camada');
    cam.removeAttribute('role');
    cam.removeAttribute('aria-label');
    cam.setAttribute('aria-hidden', 'true');
    var def = cam.querySelector('defs'); if (def) def.remove();
    var ref = cam.querySelector('.pt-reflexo'); if (ref) ref.remove();
    var ch = cam.querySelector('.pt-chamas'); if (ch) ch.remove();
    var kc = c / CAMADAS;
    cam.style.setProperty('--cor', 'rgb(' + Math.round(196 - 96 * kc) + ',' + Math.round(78 - 40 * kc) + ',' + Math.round(14 - 8 * kc) + ')');
    cam.style.transform = 'translateZ(' + (-c * PASSO).toFixed(1) + 'px)';
    cel.insertBefore(cam, frente);
  }
  frente.style.transform = 'translateZ(0.5px)';

  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var suave = function (a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  var empuxo = function (x) { x = clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var planeio = function (x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); };
  var expo = function (x) { return x >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, x)); };

  /* ── a régua ── */
  var txtRotulo = '', txtMach = '';
  function regua(m, rotulo) {
    var t = 'M ' + m.toFixed(2);
    if (t !== txtMach) { txtMach = t; elMach.textContent = t; }
    if (rotulo !== txtRotulo) { txtRotulo = rotulo; elRotulo.textContent = rotulo; }
    elPonteiro.style.transform = 'translateX(' + ((clamp((m - 0.4) / 0.8, 0, 1) - 1) * 100).toFixed(2) + '%)';
  }

  /* ── medidas ── */
  var W = 0, H = 0, dpr = 1, cx = 0, cy = 0, celH = 0, celL = 0, celA = 0, raioFim = 0, leve = false, retrato = true, dY = 0;
  var yRegua = 0, areaLivre = 0;
  // o véu: um desenho guardado (em meia resolução) do que precisa ficar limpo; a cada quadro ele apaga o túnel ali
  var veu = document.createElement('canvas'), vctx = veu.getContext('2d');
  function fazVeu(rp) {
    var e = 0.5, g;
    veu.width = Math.max(1, Math.round(W * e));
    veu.height = Math.max(1, Math.round(H * e));
    vctx.setTransform(e, 0, 0, e, 0, 0);
    vctx.clearRect(0, 0, W, H);
    if (retrato) {
      // celular: da régua para baixo fica tudo limpo; o túnel some aos poucos nos 40 px acima dela
      g = vctx.createLinearGradient(0, yRegua - 48, 0, yRegua - 8);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, '#000');
      vctx.fillStyle = g;
      vctx.fillRect(0, yRegua - 48, W, H - yRegua + 48);
      return;
    }
    // computador: a faixa da régua, no pé, e um bloco esfumado atrás do título, da frase e dos botões
    g = vctx.createLinearGradient(0, yRegua - 32, 0, yRegua + 8);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, '#000');
    vctx.fillStyle = g;
    vctx.fillRect(0, yRegua - 32, W, H - yRegua + 32);
    vctx.fillStyle = '#000';
    vctx.shadowColor = '#000';
    vctx.shadowBlur = 44 * e;
    for (var i = 0; i < elTexto.children.length; i++) {
      var r = elTexto.children[i].getBoundingClientRect();
      vctx.fillRect(r.left - rp.left - 28, r.top - rp.top - 18, r.width + 56, r.height + 36);
    }
    vctx.shadowBlur = 0;
  }
  function passaVeu() {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.drawImage(veu, 0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
  }
  function medir() {
    var tc = cena.style.transform, ts = cel.style.transform;
    cena.style.transform = 'none';
    cel.style.transform = 'none';
    // linhas finas não pedem mais que 1,5x; em aparelho lento, 1x (veja "leve" abaixo)
    dpr = Math.min(window.devicePixelRatio || 1, leve ? 1 : 1.5);
    W = palco.clientWidth;
    H = palco.clientHeight;
    retrato = W < 900;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    var rp = palco.getBoundingClientRect();
    var rc = cena.getBoundingClientRect();
    cx = rc.left - rp.left + rc.width / 2;
    cy = rc.top - rp.top + rc.height * 0.36; // o centro do Λ fica no terço de cima do símbolo
    celH = rc.height * 0.62;
    celL = rc.width;  // largura e altura do símbolo inteiro (Λ e diamantes): as páginas-modelo passam por fora dele
    celA = rc.height;
    // até onde o anel do estrondo cresce: no celular, pouco além da largura da tela (o resto fica atrás do texto);
    // no computador, cerca de 60% da tela. Assim dá para ver o anel saindo do Λ antes de ele sumir.
    raioFim = retrato ? Math.max(cx, W - cx) * 1.6 : Math.min(Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.05, Math.max(W, H) * 0.62);
    // onde começa a régua e quanto de palco sobra acima dela (no celular, é o espaço das páginas-modelo)
    yRegua = elRegua.getBoundingClientRect().top - rp.top;
    areaLivre = yRegua - (parseFloat(getComputedStyle(palco).paddingTop) || 0);
    fazVeu(rp);
    cena.style.transform = tc;
    cel.style.transform = ts;
  }

  /* ── o túnel ── */
  var VAO = 0.55, PERTO = 0.3;
  var NP = 12, LONGE_P = PERTO + NP * VAO, AUREO = 2.39996;   // páginas-modelo: 12 posições em profundidade
  var N = 14, VAO_A = 0.16, LONGE = PERTO + N * VAO_A;         // anéis: mais juntos, cerca de 8 visíveis
  var riscos = [];
  for (var k = 0; k < 46; k++) riscos.push({ a: Math.random() * 6.2832, z: PERTO + Math.random() * (LONGE_P - PERTO), b: 0.6 + Math.random() * 0.9 });
  var percurso = 0, vel = 0.5;

  // estado da sequência: T conta a fase 1; tB conta o tempo desde o estrondo (-1 = ainda não houve)
  var T = 0, tB = -1, direto = false, calmoOk = false, fechou = false, pula = false;

  function retArred(x, y, w, h, r) {
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  // uma página-modelo: todas idênticas, só traço (menu, bloco grande, três quadradinhos e um botão)
  function pagina(px0, py0, w, lw, alfa) {
    var h = retrato ? w * 16 / 9 : w * 10 / 16;
    var x = px0 - w / 2, y = py0 - h / 2;
    ctx.lineWidth = lw;
    ctx.strokeStyle = 'rgba(223,227,231,' + alfa.toFixed(3) + ')';
    ctx.beginPath();
    retArred(x, y, w, h, w * 0.06);
    if (w >= 28) {
      var mh = h * 0.09, q = mh * 0.42;
      ctx.moveTo(x, y + mh); ctx.lineTo(x + w, y + mh);
      ctx.rect(x + w * 0.08, y + (mh - q) / 2, q, q);
      for (var i = 0; i < 3; i++) {
        var tx = x + w * (0.92 - 0.07 - i * 0.1);
        ctx.moveTo(tx, y + mh / 2); ctx.lineTo(tx + w * 0.07, y + mh / 2);
      }
      ctx.rect(x + w * 0.08, y + h * 0.12, w * 0.84, h * 0.4);
      var qw = (w * 0.84 - w * 0.08) / 3;
      for (var j = 0; j < 3; j++) ctx.rect(x + w * 0.08 + j * (qw + w * 0.04), y + h * 0.58, qw, h * 0.18);
      var bh = h * 0.08;
      retArred(x + w * 0.32, y + h * 0.82, w * 0.36, bh, Math.min(bh / 2, w * 0.18));
    }
    ctx.stroke();
  }

  function desenha(t, dt, px, py) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var ccx = cx, ccy = cy + dY; // centro do Λ agora
    var fx = ccx + px * W * 0.05, fy = ccy + py * H * 0.04; // ponto de fuga (paralaxe)
    var base = celH * 0.78;
    var i, z, a;

    // riscos de ar: só com velocidade; sempre radiais; parado não há risco nenhum
    if (vel > 0.6) {
      var forca = clamp((vel - 0.6) / 0.6, 0, 1);
      var esticar = 0.05 + vel * 0.09;
      for (var lote = 0; lote < 2; lote++) {
        ctx.beginPath();
        for (i = lote; i < (leve ? 24 : riscos.length); i += 2) {
          var s = riscos[i];
          if (dt) { s.z -= vel * dt * 1.15; if (s.z < PERTO) { s.z += LONGE_P - PERTO; s.a = Math.random() * 6.2832; } }
          var raio = base * 1.9 * s.b;
          var r1 = raio / s.z, r2 = Math.min(raio / (s.z + esticar), r1 - 24); // pelo menos 24 px
          if (r2 < celH * 0.6) continue;
          var ca = Math.cos(s.a), sa = Math.sin(s.a);
          ctx.moveTo(fx + ca * r2, fy + sa * r2);
          ctx.lineTo(fx + ca * r1, fy + sa * r1);
        }
        ctx.lineWidth = lote ? 1 : 1.4;
        ctx.strokeStyle = 'rgba(223,227,231,' + ((lote ? 0.1 : 0.16) * forca).toFixed(3) + ')';
        ctx.stroke();
      }
    }

    // fase 1: as páginas-modelo (e, por 450 ms depois do estrondo, a varrida delas)
    if (!direto && (tB < 0 || tB < 450)) {
      var v = tB < 0 ? 0 : empuxo(tB / 450);
      var longe = 1 + 0.6 * v, some = 1 - v;
      var voltaP = NP * VAO, feitas = 0;
      // o tamanho das páginas segue a tela (não o Λ), para lerem como páginas mesmo no celular
      // (no celular, também o espaço acima da régua: em tela baixa as páginas encolhem para não se amontoarem)
      var baseP = retrato ? Math.min(W * 0.4, areaLivre * 0.34) : Math.min(W, H) * 0.4, afasta = retrato ? 0.25 : 0.4, achata = retrato ? 1 : 0.8;
      // a caixa do símbolo, com folga: nenhuma página entra nela (o Λ fica livre)
      var meiaL = celL / 2 + 10, cima = celA * 0.36 + 10, baixo = celA * 0.64 + 10;
      for (i = 0; i < NP && feitas < 9; i++) {
        if (leve && (i % 2 || i === 10)) continue; // modo leve: 5 páginas
        var dp = ((i * VAO + percurso) % voltaP + voltaP) % voltaP;
        z = LONGE_P - dp;
        a = suave(LONGE_P, LONGE_P - 2.4, z) * suave(PERTO, PERTO + 0.55, z) * some;
        if (a < 0.02) continue;
        var ang = i * AUREO, co = Math.cos(ang), si = Math.sin(ang) * achata;
        var pw = baseP * 0.8 / z, ph = retrato ? pw * 16 / 9 : pw * 10 / 16;
        // distância mínima para a página passar por fora do símbolo, na direção dela; daí para fora, a perspectiva
        var fora = Math.min((meiaL + pw / 2) / Math.max(0.001, Math.abs(co)), ((si > 0 ? baixo : cima) + ph / 2) / Math.max(0.001, Math.abs(si)));
        var dist = (fora + baseP * afasta / z) * longe;
        pagina(fx + co * dist - px * 60 / (z + 0.4), fy + si * dist - py * 50 / (z + 0.4), pw, Math.max(1, 1.2 / Math.sqrt(z)), 0.38 * a);
        feitas++;
      }
    }

    // fase 3 em diante: os anéis de choque, todos em alumínio
    if (tB >= 0) {
      var global = direto ? 1 : planeio((tB - 100) / 600);
      if (global > 0.01) {
        var volta = N * VAO_A;
        for (i = 0; i < N; i++) {
          var d = ((i * VAO_A + percurso * 0.5) % volta + volta) % volta;
          z = LONGE - d;
          var r = base / z;
          // some quando nasce (longe) e quando passa pela câmera; e não desenha anéis menores que o Λ
          a = suave(LONGE, LONGE - 0.7, z) * suave(PERTO, PERTO + 0.3, z) * suave(celH * 0.5, celH * 0.95, r) * global;
          if (a < 0.02) continue;
          var pulso = 0.5 + 0.5 * Math.sin(t * 2.1 - z * 1.3);
          ctx.lineWidth = Math.max(1, 1.4 / Math.sqrt(z));
          ctx.strokeStyle = 'rgba(223,227,231,' + ((0.12 + 0.16 * pulso) * a).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(fx - px * 70 / (z + 0.4), fy - py * 56 / (z + 0.4), r, 0, 6.2832); ctx.stroke();
        }
      }
    }

    // o estrondo: um anel fino que cresce a partir do Λ, uma vez só (o clarão de 160 ms é do CSS: .pt-clarao)
    if (!direto && tB >= 0 && tB < 700) {
      var u = tB / 700;
      var R = celH * 0.3 + (raioFim - celH * 0.3) * expo(u); // sai rápido do Λ e freia seco no fim
      var queda = u <= 0.55 ? 1 : 1 - (u - 0.55) / 0.45;
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,107,26,' + (0.95 * queda).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(ccx, ccy, R, 0, 6.2832); ctx.stroke();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(223,227,231,' + (0.35 * queda).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(ccx, ccy, R * 0.9, 0, 6.2832); ctx.stroke();
    }
    passaVeu();
  }

  /* ── o Λ: flutua e gira de leve; sobe até 40 px com a rolagem ── */
  var rolado = 0;
  function aplica(t, px, py) {
    var m = calmo ? 0 : 1;
    var giro = -14 + m * (Math.sin(t * 0.5) * 9 + px * 18);
    var incl = 6 + m * (Math.sin(t * 0.7) * 3 - py * 12);
    var rola = m * Math.sin(t * 0.4) * 2;
    dY = -40 * rolado;
    cena.style.transform = 'translate3d(' + (m * px * -12).toFixed(1) + 'px,' + (dY + m * Math.sin(t * 0.9) * 6).toFixed(1) + 'px,0)';
    cel.style.transform = 'rotateY(' + giro.toFixed(2) + 'deg) rotateX(' + incl.toFixed(2) + 'deg) rotateZ(' + rola.toFixed(2) + 'deg)';
  }

  /* ── entrada: rolagem, mouse, toque e teclado ── */
  var visivel = true, rodando = false, ultimoY = window.scrollY, y0 = window.scrollY, ultimoT = 0;
  var empurra = 0, alvoX = 0, alvoY = 0, px = 0, py = 0, ritmoRolagem = 0;
  function le() {
    rolado = clamp(-sec.getBoundingClientRect().top / Math.max(1, sec.offsetHeight), 0, 1);
    if (tB < 0 && sec.getBoundingClientRect().bottom <= 0) { final(); return; } // saiu da tela antes da hora (âncora): sem estrondo
    if (tB < 0 && Math.abs(window.scrollY - y0) > 8) pula = true;
  }

  // modo leve automático: se a média dos quadros 10 a 90 passar de 19 ms, o túnel
  // baixa a resolução e o número de páginas e riscos (o desenho continua o mesmo)
  var amostras = 0, somaAmostras = 0;
  function confereRitmo(dtMs) {
    if (leve || amostras >= 90) return;
    if (amostras >= 10) somaAmostras += dtMs; // os primeiros quadros sempre são lentos
    amostras++;
    if (amostras === 90 && somaAmostras / 80 > 19) { leve = true; medir(); }
  }

  // direto ao estado final, sem estrondo
  function final() {
    direto = true; tB = 5000; fechou = true; calmoOk = true; vel = 0.3; acende();
    regua(1.2, 'ZERO TEMPLATE');
  }
  function estrondo() {
    tB = 0;
    sec.classList.add('pt-aceso', 'pt-clarao');
    regua(1, 'ZERO TEMPLATE');
    elRotulo.classList.add('pt-corte');
  }
  function quadro(agora) {
    if (!visivel) { rodando = false; return; }
    var dt = ultimoT ? Math.min(0.05, (agora - ultimoT) / 1000) : 0.016;
    if (ultimoT && !document.hidden) confereRitmo(agora - ultimoT);
    ultimoT = agora;
    var t = agora / 1000;

    // a sequência, por tempo
    if (tB < 0) {
      T += dt * 1000;
      if (pula || T >= 1400 || sec.classList.contains('pt-aceso')) estrondo();
      else regua(0.4 + 0.58 * empuxo(T / 1400), 'SITE ' + Math.min(47, 41 + Math.floor(6.4 * T / 1400)) + ' · MESMO MODELO');
    } else if (!fechou) {
      tB += dt * 1000;
      if (!calmoOk && tB >= 400) { calmoOk = true; sec.classList.add('pt-calmo-ok'); }
      if (tB >= 700) { fechou = true; regua(1.2, 'ZERO TEMPLATE'); }
      else regua(1 + 0.2 * planeio(tB / 700), 'ZERO TEMPLATE');
    } else if (tB < 5000) tB += dt * 1000;

    // rolagem: velocidade em px/s vira aceleração do túnel
    var y = window.scrollY;
    var vy = Math.abs(y - ultimoY) / Math.max(dt, 0.001);
    ultimoY = y;
    ritmoRolagem += (clamp(vy / 1400, 0, 1) - ritmoRolagem) * (1 - Math.exp(-dt * 6));
    empurra *= Math.exp(-dt * 2.2);
    if (tB < 0) vel = 0.5 + 2.1 * empuxo(T / 1400);
    else vel += (0.3 + ritmoRolagem * 3 + empurra - vel) * (1 - Math.exp(-dt * 4));
    percurso += vel * dt;
    var kk = 1 - Math.exp(-dt * 3);
    px += (alvoX - px) * kk;
    py += (alvoY - py) * kk;
    aplica(t, px, py);
    desenha(t, dt, px, py);
    requestAnimationFrame(quadro);
  }
  function acorda() { if (!rodando && visivel && !calmo) { rodando = true; ultimoT = 0; ultimoY = window.scrollY; requestAnimationFrame(quadro); } }
  // "menos movimento": um quadro parado, com três anéis em alumínio
  function parado() {
    aplica(0, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var raios = [0.85, 1.3, 1.9], alfas = [0.28, 0.2, 0.12];
    ctx.lineWidth = 1;
    for (var i = 0; i < 3; i++) {
      ctx.strokeStyle = 'rgba(223,227,231,' + alfas[i] + ')';
      ctx.beginPath(); ctx.arc(cx, cy + dY, celH * raios[i], 0, 6.2832); ctx.stroke();
    }
    passaVeu();
  }

  sec.classList.add('pt-js');
  medir();
  le();
  if (calmo) { direto = true; tB = 5000; fechou = true; acende(); parado(); }
  else {
    // página aberta já rolada (âncora ou volta do navegador), ou sem o script do <head>: direto ao estado final, sem estrondo
    var ancora = location.hash.length > 1 && location.hash !== '#inicio' && location.hash !== '#topo';
    if (ancora || sec.getBoundingClientRect().bottom <= 0 || !document.documentElement.classList.contains('pt-vai')) {
      final();
    } else regua(0.4, 'SITE 41 · MESMO MODELO');
    pula = false;
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      alvoX = e.clientX / window.innerWidth - 0.5;
      alvoY = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
    palco.addEventListener('pointerdown', function (e) {
      if (tB < 0) { pula = true; acorda(); return; } // antes da hora, o toque adianta o estrondo
      if (e.pointerType === 'mouse') return;
      var r = palco.getBoundingClientRect();
      alvoX = ((e.clientX - r.left) / r.width - 0.5) * 0.7;
      alvoY = ((e.clientY - r.top) / r.height - 0.5) * 0.5;
      empurra = Math.min(empurra + 1.6, 2.4); // depois, um toque dá um impulso no túnel
      acorda();
    }, { passive: true });
    palco.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') { alvoX = 0; alvoY = 0; } }, { passive: true });
    palco.addEventListener('pointercancel', function () { alvoX = 0; alvoY = 0; }, { passive: true });
    window.addEventListener('keydown', function () { if (tB < 0) pula = true; });
    acorda();
  }
  window.addEventListener('scroll', function () { le(); acorda(); }, { passive: true });
  var espera;
  window.addEventListener('resize', function () {
    clearTimeout(espera);
    espera = setTimeout(function () { medir(); if (calmo) parado(); else { le(); acorda(); } }, 120);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { medir(); if (calmo) parado(); });
  window.addEventListener('load', function () { medir(); if (calmo) parado(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visivel = en[0].isIntersecting; acorda(); }).observe(sec);
  }
})();
