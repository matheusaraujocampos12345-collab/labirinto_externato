// i26 — Boneco 05: "Cardápio em PDF não vende" (≈25 s), com voz de IA. Mesma base do i25 (estúdio cheio,
// monitores que mudam com a fala, etiquetas 3D, câmera por frase). Gancho com movimento e dor desde o 1º quadro:
// a tela gigante mostra um cardápio em PDF minúsculo e borrado, baixando devagar; a pinça amplia e pixeliza; o
// boneco aperta os olhos com a lupa, o celular treme e ele desiste. Cenas: 1) o cardápio abre como página e rola
// liso; 2) "valor? chama no direct" vira foto e preço lado a lado, e uma etiqueta de preço 3D vira de "R$ ?" para
// "R$ 120"; 3) cada item tem "Pedir": o toque abre a conversa com o pedido escrito, que é enviado; checklist da MACH;
// "Comenta CARDÁPIO". Empresa fictícia (Doceria Laço), preços inventados, ícone de conversa genérico (sem logo).
// Tempos, legenda e boca: instagram/reels/voz/i26/.
import * as THREE from 'three';
import { RoomEnvironment } from '/video-anuncio/vendor/RoomEnvironment.js';
import { clamp, lerp, prog, ease, hash } from '../motor/tempo.js';
import { COR, FONTE, assinatura, vinheta } from '../motor/marca.js';
import { criarBoneco } from '../boneco/boneco.js';
import { foto } from './catalogo.js';

const VOZ = '/instagram/reels/voz/i26/';
const PALAVRA = 'CARDÁPIO';
const TITULOS = ['CARDÁPIO EM PDF NÃO VENDE', '1. ABRE NA PÁGINA', '2. FOTO E PREÇO JUNTOS', '3. PEDIDO DIRETO', 'O CARDÁPIO QUE VENDE', 'COMENTA CARDÁPIO'];
let L = null; // linhas da narração
let BOCA = [];
let SEC = []; // início de cada parte
let EV = {}; // momentos-chave tirados da fala
let DUR = 22.6;

const volta = (x) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2); // passa um pouco e volta
const suave = (a, b, x) => {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const secao = (t) => {
  let i = 0;
  while (i + 1 < SEC.length && t >= SEC[i + 1]) i++;
  return i;
};
const linhaEm = (t) => {
  let i = 0;
  while (i + 1 < L.length && t >= L[i + 1].ini - 0.12) i++;
  return i;
};
function tPedaco(li, palavra) {
  const p = L[li].pedacos.find((c) => c.texto.includes(palavra));
  return p ? p.t : L[li].ini;
}
function preparaTempos(dados) {
  L = dados.linhas;
  DUR = dados.duracao;
  // partes: 0 gancho (linha 0), 1 abre na página (1–2), 2 foto e preço (3–4), 3 pedido direto (5–6), 4 MACH (7), 5 comenta (8)
  SEC = [0, L[1].ini - 0.4, L[3].ini - 0.4, L[5].ini - 0.4, L[7].ini - 0.4, L[8].ini - 0.4];
  EV = {
    pdf: tPedaco(0, 'PDF'),
    desiste: tPedaco(0, 'desiste'),
    zoom: tPedaco(0, 'zoom'),
    abre: tPedaco(1, 'abre'),
    pagina: tPedaco(1, 'página'),
    baixar: L[2].ini,
    pinca: tPedaco(2, 'pinça'),
    preco: tPedaco(3, 'preço'),
    perguntar: tPedaco(4, 'perguntar'),
    custa: tPedaco(4, 'custa'),
    pedido: tPedaco(5, 'pedido'),
    escolheu: L[6].ini,
    tocou: tPedaco(6, 'tocou'),
    whats: tPedaco(6, 'WhatsApp'),
    resolve: tPedaco(7, 'transforma'),
    site: tPedaco(8, PALAVRA),
  };
}
function bocaEm(t) {
  const f = t * 30, i = Math.floor(f), k = f - i;
  return lerp(BOCA[i] ?? 0, BOCA[i + 1] ?? 0, k);
}

// ── poses ───────────────────────────────────────────────────────
const NEUTRA = { e: { ombro: [0, 0, 0.14], cotovelo: [-0.12, 0, 0] }, d: { ombro: [0, 0, -0.14], cotovelo: [-0.12, 0, 0] }, cabeca: [0, 0, 0] };
const P = {
  neutra: NEUTRA,
  explica: { e: { ombro: [-0.2, 0, 0.3], cotovelo: [-0.9, 0, 0] }, d: { ombro: [-0.35, 0, -0.35], cotovelo: [-1.2, 0, 0] }, cabeca: [0, 0.1, 0] },
  aponta: { e: { ombro: [-0.35, 0, 1.15], cotovelo: [-0.35, 0, 0] }, d: { ombro: [0, 0, -0.12], cotovelo: [-0.2, 0, 0] }, cabeca: [0, 0.38, 0] },
  relogio: { e: { ombro: [-0.95, 0, -0.42], cotovelo: [-1.55, 0, 0] }, d: { ombro: [0, 0, -0.12], cotovelo: [-0.2, 0, 0] }, cabeca: [0.38, 0.28, 0] },
  ombros: { e: { ombro: [-0.15, 0, 0.6], cotovelo: [-1.45, 0, 0] }, d: { ombro: [-0.15, 0, -0.6], cotovelo: [-1.45, 0, 0] }, cabeca: [0.08, 0, 0.16] },
  lupa: { e: { ombro: [-0.55, 0, 1.0], cotovelo: [-0.55, 0, 0] }, d: { ombro: [-0.1, 0, -0.2], cotovelo: [-0.5, 0, 0] }, cabeca: [0.05, 0.45, 0] },
  limpa: { e: { ombro: [-0.85, 0, 1.25], cotovelo: [-0.75, 0, 0] }, d: { ombro: [0, 0, -0.12], cotovelo: [-0.2, 0, 0] }, cabeca: [0, 0.35, 0] },
  joinha: { e: { ombro: [0, 0, 0.18], cotovelo: [-0.2, 0, 0] }, d: { ombro: [-0.25, 0, -0.4], cotovelo: [-2.15, 0, 0] }, cabeca: [-0.05, -0.1, 0] },
  bracos: { e: { ombro: [-0.3, 0, 1.0], cotovelo: [-0.5, 0, 0] }, d: { ombro: [-0.3, 0, -1.0], cotovelo: [-0.5, 0, 0] }, cabeca: [-0.12, 0, 0] },
};
function trilha() {
  return [
    [0, 'lupa'], [EV.desiste - 0.1, 'ombros'],
    [SEC[1], 'explica'], [EV.abre - 0.1, 'aponta'], [EV.pinca, 'joinha'],
    [SEC[2], 'explica'], [EV.preco - 0.1, 'aponta'], [EV.custa - 0.15, 'ombros'], [EV.custa + 0.55, 'neutra'],
    [SEC[3], 'explica'], [EV.pedido - 0.1, 'aponta'], [EV.whats - 0.1, 'joinha'],
    [SEC[4], 'bracos'], [EV.resolve + 0.3, 'joinha'],
    [SEC[5], 'aponta'], [L[8].fim - 0.4, 'explica'],
  ];
}
function lerpPose(a, b, k) {
  const out = { e: {}, d: {} };
  for (const lado of ['e', 'd']) for (const parte of ['ombro', 'cotovelo']) {
    const pa = a[lado]?.[parte] ?? NEUTRA[lado][parte], pb = b[lado]?.[parte] ?? NEUTRA[lado][parte];
    out[lado][parte] = pa.map((v, i) => lerp(v, pb[i], k));
  }
  out.cabeca = (a.cabeca ?? [0, 0, 0]).map((v, i) => lerp(v, (b.cabeca ?? [0, 0, 0])[i], k));
  return out;
}
function poseEm(t) {
  const T = trilha();
  let i = 0;
  while (i + 1 < T.length && t >= T[i + 1][0]) i++;
  const ant = i > 0 ? P[T[i - 1][1]] : P[T[i][1]];
  return lerpPose(ant, P[T[i][1]], ease.inOutCubic(prog(t, T[i][0], T[i][0] + 0.35)));
}

// ── desenhos em canvas (tela do celular gigante, monitores, letreiro, etiquetas) ──
const TW = 460, TH = 920;
function barraStatus(g, escura) {
  g.fillStyle = escura ? '#1B1E22' : COR.aluminio;
  g.font = FONTE.texto(20, 500);
  g.fillText('10:30', 30, 40);
  g.fillRect(370, 26, 52, 18);
}
function comentarios(g, t) {
  g.fillStyle = '#0E1115';
  g.fillRect(0, 0, TW, TH);
  barraStatus(g);
  g.fillStyle = COR.aluminio;
  g.font = FONTE.texto(26, 500);
  g.textAlign = 'center';
  g.fillText('Comentários', 230, 100);
  g.textAlign = 'left';
  g.fillStyle = 'rgba(223,227,231,0.1)';
  g.fillRect(0, 124, TW, 2);
  [['ana.doces', 'olha o meu!'], ['barbearia.ze', PALAVRA]].forEach(([quem, c], i) => {
    const y = 190 + i * 110;
    g.fillStyle = 'rgba(223,227,231,0.18)';
    g.beginPath();
    g.arc(56, y, 26, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = COR.nevoa;
    g.font = FONTE.texto(20, 500);
    g.fillText(quem, 100, y - 8);
    g.fillStyle = c === PALAVRA ? COR.laranja : COR.aluminio;
    g.font = FONTE.texto(24, c === PALAVRA ? 600 : 400);
    g.fillText(c, 100, y + 24);
  });
  const digitado = PALAVRA.slice(0, Math.floor(clamp((t - EV.site) / 0.5) * PALAVRA.length + 0.001));
  const publicado = t >= EV.site + 0.75;
  if (publicado) {
    const y = 410;
    g.globalAlpha = ease.outCubic(prog(t, EV.site + 0.75, EV.site + 1.0));
    g.fillStyle = COR.laranja;
    g.beginPath();
    g.arc(56, y, 26, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = COR.nevoa;
    g.font = FONTE.texto(20, 500);
    g.fillText('você', 100, y - 8);
    g.fillStyle = COR.laranja;
    g.font = FONTE.texto(24, 600);
    g.fillText(PALAVRA, 100, y + 24);
    g.globalAlpha = 1;
  }
  g.fillStyle = '#1B2026';
  g.beginPath();
  g.roundRect(20, 820, 420, 70, 35);
  g.fill();
  g.font = FONTE.texto(26, publicado ? 400 : 600);
  g.fillStyle = publicado || !digitado ? '#5A626C' : COR.aluminio;
  g.fillText(publicado || !digitado ? 'Adicione um comentário…' : digitado + (Math.floor(t * 4) % 2 ? '|' : ''), 46, 864);
}
function brilhinho(g, x, y, r) {
  g.beginPath();
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4, rr = k % 2 ? r * 0.28 : r;
    k ? g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)) : g.moveTo(x + rr * Math.cos(a), y + rr * Math.sin(a));
  }
  g.closePath();
  g.fill();
}
function deslizaPara(g, t, t0, de, para) {
  const k = ease.inOutCubic(prog(t, t0, t0 + 0.4));
  g.save();
  g.translate(k * TW * 0.4, 0);
  de();
  g.restore();
  if (k > 0) {
    g.save();
    g.translate(-(1 - k) * TW, 0);
    para();
    g.restore();
  }
}
// ícone de conversa genérico (balão com três pontinhos), sem o logo do aplicativo
function balaozinho(g, x, y, r, cor = '#FFFFFF') {
  g.save();
  g.strokeStyle = cor;
  g.fillStyle = cor;
  g.lineWidth = Math.max(2, r * 0.16);
  g.lineJoin = 'round';
  g.beginPath();
  g.roundRect(x - r * 0.62, y - r * 0.52, r * 1.24, r * 0.86, r * 0.3);
  g.moveTo(x - r * 0.32, y + r * 0.34);
  g.lineTo(x - r * 0.44, y + r * 0.62);
  g.lineTo(x - r * 0.06, y + r * 0.34);
  g.stroke();
  for (let k = -1; k <= 1; k++) {
    g.beginPath();
    g.arc(x + k * r * 0.3, y - r * 0.09, r * 0.085, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}
// doce desenhado (sem banco de imagens): fundo quente, prato e o bolo de cada tipo
function doce(g, x, y, w, h, tipo) {
  g.save();
  g.beginPath();
  g.roundRect(x, y, w, h, 14);
  g.clip();
  const gr = g.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, ['#3A2A22', '#2F2C22', '#33261C', '#3A2626', '#2E2420'][tipo % 5]);
  gr.addColorStop(1, '#100C0A');
  g.fillStyle = gr;
  g.fillRect(x, y, w, h);
  const cx = x + w / 2, base = y + h * 0.8, bw = w * 0.62, bh = h * 0.36;
  g.fillStyle = 'rgba(223,227,231,0.85)';
  g.beginPath();
  g.ellipse(cx, base + h * 0.02, w * 0.42, h * 0.07, 0, 0, Math.PI * 2);
  g.fill();
  if (tipo === 4) {
    // brigadeiros
    for (let k = 0; k < 5; k++) {
      const bx = cx + (k - 2) * w * 0.15, by = base - h * 0.08 - (k % 2) * h * 0.1;
      g.fillStyle = '#3B2218';
      g.beginPath();
      g.arc(bx, by, w * 0.085, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255,220,180,0.5)';
      for (let s = 0; s < 4; s++) g.fillRect(bx - w * 0.05 + hash(k * 9 + s) * w * 0.09, by - h * 0.06 + hash(k * 7 + s) * h * 0.08, 3, 2);
    }
    g.restore();
    return;
  }
  const corMassa = ['#4A2A1C', '#F1E3B0', '#B98A58', '#F3D3D3'][tipo], corTopo = ['#2E180F', '#F7F1DC', '#7A5532', '#FFF4F0'][tipo];
  g.fillStyle = corMassa;
  g.beginPath();
  g.roundRect(cx - bw / 2, base - bh, bw, bh, 8);
  g.fill();
  g.fillStyle = 'rgba(0,0,0,0.18)';
  g.fillRect(cx - bw / 2, base - bh * 0.5, bw, 4);
  // cobertura escorrendo
  g.fillStyle = corTopo;
  g.beginPath();
  g.moveTo(cx - bw / 2, base - bh + 6);
  for (let k = 0; k <= 8; k++) {
    const px = cx - bw / 2 + (bw * k) / 8;
    g.lineTo(px, base - bh + (k % 2 ? 14 + hash(tipo * 5 + k) * 14 : 6));
  }
  g.lineTo(cx + bw / 2, base - bh - 6);
  g.lineTo(cx - bw / 2, base - bh - 6);
  g.closePath();
  g.fill();
  // enfeite de cima
  const enfeite = ['#C9874A', '#9CC25A', '#E0B07A', '#E2383B'][tipo];
  for (let k = 0; k < 3; k++) {
    g.fillStyle = enfeite;
    g.beginPath();
    g.arc(cx + (k - 1) * bw * 0.28, base - bh - 10, w * 0.045, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

const ITENS = [
  ['Bolo de brigadeiro', 'Chocolate belga, 20 fatias.', 'R$ 120'],
  ['Torta de limão', 'Merengue maçaricado.', 'R$ 95'],
  ['Bolo de nozes', 'Doce de leite e nozes.', 'R$ 140'],
  ['Bolo de morango', 'Chantilly e morangos.', 'R$ 130'],
  ['Brigadeiros, cento', 'Ao leite e meio amargo.', 'R$ 90'],
];

// a página do PDF, desenhada uma vez numa resolução baixa (é ela que pixeliza na pinça)
let PDF = null;
function pdfPagina() {
  if (PDF) return PDF;
  const c = document.createElement('canvas');
  c.width = 120;
  c.height = 170;
  const g = c.getContext('2d');
  g.fillStyle = '#FBFAF7';
  g.fillRect(0, 0, 120, 170);
  g.fillStyle = '#3A2A22';
  g.font = '700 9px sans-serif';
  g.fillText('DOCERIA LAÇO', 30, 14);
  g.font = '700 6px sans-serif';
  g.fillText('CARDÁPIO 2025 · VÁLIDO ATÉ…', 22, 23);
  for (let col = 0; col < 2; col++) {
    for (let k = 0; k < 14; k++) {
      const y = 34 + k * 9.5;
      g.fillStyle = k % 5 === 0 ? '#7A4A2A' : '#8A8A8A';
      g.fillRect(6 + col * 58, y, k % 5 === 0 ? 30 : 22 + hash(k * 3 + col) * 18, k % 5 === 0 ? 3 : 2);
      if (k % 5) {
        g.fillStyle = '#B04A2A';
        g.font = '5px sans-serif';
        g.fillText(`${40 + Math.round(hash(k + col * 20) * 100)},00`, 46 + col * 58, y + 3);
      }
    }
  }
  g.fillStyle = '#C9C2B6';
  g.fillRect(6, 160, 108, 1);
  PDF = c;
  return PDF;
}

// gancho: o PDF minúsculo e borrado, baixando devagar; a pinça amplia e pixeliza; o celular fecha o arquivo
// op: zoom (1 a ~6), px (tamanho do "pixel"), foco ([0..1, 0..1] ponto ampliado), dedos (0 a 1, separação), baixou (0 a 1), fecha (0 a 1)
function pdfViewer(g, t, op = {}) {
  g.fillStyle = '#3A3E44';
  g.fillRect(0, 0, TW, TH);
  const pag = pdfPagina();
  const z = op.zoom ?? 1;
  const fecha = op.fecha ?? 0;
  // página: no zoom 1 ocupa um quarto da largura (minúscula)
  const larg = 118 * z * (1 - 0.85 * ease.inCubic(fecha)), alt = (larg * 170) / 120;
  const [fx, fy] = op.foco ?? [0.5, 0.5];
  const cx = TW / 2 - (fx - 0.5) * larg * (1 - 1 / Math.max(1, z * 0.5)), cy = 300 - (fy - 0.5) * alt * (1 - 1 / Math.max(1, z * 0.5));
  const px = Math.max(1, op.px ?? 1);
  const pq = document.createElement('canvas');
  pq.width = Math.max(4, Math.round(120 / px));
  pq.height = Math.max(4, Math.round(170 / px));
  pq.getContext('2d').drawImage(pag, 0, 0, pq.width, pq.height);
  g.save();
  g.globalAlpha = 1 - ease.inCubic(fecha);
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.fillRect(cx - larg / 2 + 6, cy - alt / 2 + 8, larg, alt);
  g.imageSmoothingEnabled = px <= 1.2;
  g.filter = z < 1.6 ? 'blur(1.2px)' : 'none';
  g.drawImage(pq, cx - larg / 2, cy - alt / 2, larg, alt);
  g.filter = 'none';
  g.imageSmoothingEnabled = true;
  g.restore();
  // dedos da pinça
  if (op.dedos > 0) {
    const d = 40 + 150 * op.dedos;
    for (const s of [-1, 1]) {
      g.fillStyle = 'rgba(255,255,255,0.28)';
      g.strokeStyle = 'rgba(255,255,255,0.8)';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(TW / 2 + s * d * 0.7, 330 + s * d * 0.45, 34, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
  }
  // carregando de novo a cada zoom
  if (op.gira > 0) {
    g.strokeStyle = `rgba(223,227,231,${op.gira})`;
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(TW / 2, 300, 34, t * 7, t * 7 + 4.2);
    g.stroke();
    g.lineCap = 'butt';
  }
  // barra do leitor de PDF, com o download parado
  g.fillStyle = '#23262B';
  g.fillRect(0, 0, TW, 150);
  barraStatus(g);
  g.fillStyle = COR.aluminio;
  g.font = FONTE.texto(20, 600);
  g.fillText('cardapio_final_v3 (2).pdf', 30, 92);
  g.fillStyle = 'rgba(223,227,231,0.15)';
  g.beginPath();
  g.roundRect(30, 112, 400, 10, 5);
  g.fill();
  const b = clamp(op.baixou ?? 0);
  g.fillStyle = COR.aluminio;
  g.beginPath();
  g.roundRect(30, 112, Math.max(10, 400 * b), 10, 5);
  g.fill();
  g.fillStyle = COR.nevoa;
  g.font = FONTE.mono(16, 500);
  g.fillText(`baixando… ${Math.round(b * 100)}% de 8,4 MB`, 30, 144);
  if (fecha > 0) {
    g.globalAlpha = ease.outCubic(prog(fecha, 0.4, 1));
    g.fillStyle = COR.nevoa;
    g.font = FONTE.texto(26, 500);
    g.textAlign = 'center';
    g.fillText('Arquivo fechado.', TW / 2, 310);
    g.textAlign = 'left';
    g.globalAlpha = 1;
  }
}

// a página do cardápio, que rola; op: rolar (px), precos (0 a 1), direct (0 a 1: "valor? chama no direct"),
// pedir (0 a 1: botão em cada item), escolhido (índice), toque (0 a 1), entra (0 a 1: a página sobe)
const ALTURA_PAG = 1420;
function paginaCardapio(g, t, op = {}) {
  g.fillStyle = '#0E1115';
  g.fillRect(0, 0, TW, TH);
  g.save();
  g.translate(0, (1 - ease.outCubic(clamp(op.entra ?? 1))) * TH - (op.rolar ?? 0));
  foto(g, 0, 0, TW, 420, 7, { raio: 0 });
  const sombra = g.createLinearGradient(0, 180, 0, 420);
  sombra.addColorStop(0, 'rgba(14,17,21,0)');
  sombra.addColorStop(1, 'rgba(14,17,21,0.96)');
  g.fillStyle = sombra;
  g.fillRect(0, 0, TW, 420);
  g.fillStyle = COR.aluminio;
  g.font = FONTE.expandida(18, 500);
  g.letterSpacing = '4px';
  g.fillText('DOCERIA LAÇO', 30, 92);
  g.letterSpacing = '0px';
  g.font = FONTE.titulo(54, 300);
  g.fillText('Cardápio', 30, 330);
  g.fillText('de festa.', 30, 392);
  ITENS.forEach(([nome, desc, preco], i) => {
    const y = 450 + i * 186;
    const esc = op.escolhido === i;
    g.fillStyle = esc ? 'rgba(255,107,26,0.08)' : '#151A20';
    g.beginPath();
    g.roundRect(16, y, TW - 32, 168, 18);
    g.fill();
    if (esc) {
      g.strokeStyle = COR.laranja;
      g.lineWidth = 3;
      g.stroke();
    }
    doce(g, 30, y + 14, 140, 140, i);
    g.fillStyle = COR.aluminio;
    g.font = FONTE.texto(24, 600);
    g.fillText(nome, 188, y + 46);
    g.fillStyle = COR.nevoa;
    g.font = FONTE.texto(18, 400);
    g.fillText(desc, 188, y + 76);
    // preço: primeiro "valor? chama no direct", depois o número
    const pr = clamp(op.precos ?? 0), dr = clamp(op.direct ?? 0) * (1 - pr);
    if (dr > 0) {
      g.globalAlpha = dr;
      g.fillStyle = '#5A626C';
      g.font = FONTE.texto(18, 500);
      g.fillText('valor? chama no direct', 188, y + 116);
      g.globalAlpha = 1;
    }
    if (pr > 0) {
      const k = volta(clamp(pr * 1.4 - i * 0.08));
      g.save();
      g.translate(188, y + 120);
      g.scale(Math.max(0.01, k), Math.max(0.01, k));
      g.fillStyle = COR.aluminio;
      g.font = FONTE.mono(30, 600);
      g.fillText(preco, 0, 0);
      g.restore();
    }
    // botão "Pedir" em cada item
    if (op.pedir > 0) {
      const k = volta(clamp(op.pedir * 1.4 - i * 0.08));
      const bx = TW - 140, by = y + 104;
      g.save();
      g.translate(bx + 52, by + 22);
      g.scale(Math.max(0.01, k), Math.max(0.01, k));
      g.fillStyle = '#25D366';
      g.beginPath();
      g.roundRect(-52, -22, 104, 44, 22);
      g.fill();
      balaozinho(g, -28, 1, 15, '#062B14');
      g.fillStyle = '#062B14';
      g.font = FONTE.texto(19, 700);
      g.textBaseline = 'middle';
      g.fillText('Pedir', -10, 2);
      g.textBaseline = 'alphabetic';
      g.restore();
      if (esc && op.toque > 0 && op.toque < 1) {
        g.strokeStyle = `rgba(255,255,255,${1 - op.toque})`;
        g.lineWidth = 5;
        g.beginPath();
        g.arc(bx + 52, by + 22, 20 + 60 * ease.outCubic(op.toque), 0, Math.PI * 2);
        g.stroke();
      }
    }
  });
  g.restore();
  barraStatus(g);
}
// a conversa abre com o pedido já escrito; op.enviado (0 a 1), op.toque (0 a 1, no botão de enviar)
function conversa(g, t, op = {}) {
  g.fillStyle = '#0D1418';
  g.fillRect(0, 0, TW, TH);
  g.fillStyle = 'rgba(223,227,231,0.03)';
  for (let k = 0; k < 40; k++) g.fillRect(hash(k) * TW, 140 + hash(k + 50) * 620, 6, 6);
  g.fillStyle = '#1C252B';
  g.fillRect(0, 0, TW, 136);
  barraStatus(g);
  g.fillStyle = '#E9D9B8';
  g.beginPath();
  g.arc(64, 96, 26, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#0A0C0F';
  g.font = FONTE.texto(19, 700);
  g.textAlign = 'center';
  g.fillText('DL', 64, 103);
  g.textAlign = 'left';
  g.fillStyle = '#E9EDEF';
  g.font = FONTE.texto(24, 600);
  g.fillText('Doceria Laço', 104, 92);
  g.fillStyle = '#8696A0';
  g.font = FONTE.texto(17, 400);
  g.fillText('online', 104, 118);
  const msg = ['Olá! Vim pelo cardápio do site.', 'Quero 1 bolo de brigadeiro', '(R$ 120) para sábado.'];
  const env = clamp(op.enviado ?? 0);
  g.fillStyle = '#1C252B';
  g.beginPath();
  g.roundRect(16, TH - 168, 350, 140, 30);
  g.fill();
  if (env < 0.05) {
    if (op.destaca > 0) {
      g.strokeStyle = `rgba(255,107,26,${op.destaca})`;
      g.lineWidth = 4;
      g.beginPath();
      g.roundRect(16, TH - 168, 350, 140, 30);
      g.stroke();
    }
    g.fillStyle = '#E9EDEF';
    g.font = FONTE.texto(20, 400);
    msg.forEach((m, k) => g.fillText(m, 38, TH - 124 + k * 34));
  } else {
    g.fillStyle = '#5E6A72';
    g.font = FONTE.texto(20, 400);
    g.fillText('Mensagem', 38, TH - 90);
  }
  const pulsa = op.toque > 0 && op.toque < 1 ? 1 + 0.16 * Math.sin(Math.PI * op.toque) : 1;
  g.save();
  g.translate(410, TH - 98);
  g.scale(pulsa, pulsa);
  g.fillStyle = '#25D366';
  g.beginPath();
  g.arc(0, 0, 36, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#062B14';
  g.beginPath();
  g.moveTo(-13, -15);
  g.lineTo(17, 0);
  g.lineTo(-13, 15);
  g.lineTo(-7, 0);
  g.closePath();
  g.fill();
  g.restore();
  if (op.toque > 0 && op.toque < 1) {
    g.strokeStyle = `rgba(255,255,255,${1 - op.toque})`;
    g.lineWidth = 5;
    g.beginPath();
    g.arc(410, TH - 98, 30 + 60 * ease.outCubic(op.toque), 0, Math.PI * 2);
    g.stroke();
  }
  if (env > 0) {
    const k = ease.outCubic(env);
    const y = lerp(TH - 170, 210, k);
    g.globalAlpha = clamp(env * 3);
    g.fillStyle = '#145C4B';
    g.beginPath();
    g.roundRect(70, y, 370, 150, 18);
    g.fill();
    g.fillStyle = '#E9EDEF';
    g.font = FONTE.texto(20, 400);
    msg.forEach((m, n) => g.fillText(m, 92, y + 42 + n * 32));
    g.fillStyle = '#8FB7AE';
    g.font = FONTE.texto(15, 400);
    g.fillText('10:31', 330, y + 136);
    if (env > 0.8) {
      g.strokeStyle = '#53BDEB';
      g.lineWidth = 3;
      for (const dx of [0, 9]) {
        g.beginPath();
        g.moveTo(380 + dx, y + 128);
        g.lineTo(386 + dx, y + 134);
        g.lineTo(398 + dx, y + 120);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  }
}
// MACH: o cardápio pronto, com a notificação do pedido chegando
function finalCardapio(g, t, op = {}) {
  paginaCardapio(g, t, { rolar: 400 + 40 * Math.sin((t - SEC[4]) * 0.9), precos: 1, pedir: 1 });
  if (op.notif > 0) {
    const y = -130 + 190 * volta(clamp(op.notif));
    g.fillStyle = 'rgba(0,0,0,0.4)';
    g.beginPath();
    g.roundRect(20, y + 8, 420, 112, 22);
    g.fill();
    g.fillStyle = '#F1F2F3';
    g.beginPath();
    g.roundRect(16, y, 428, 112, 22);
    g.fill();
    g.fillStyle = '#25D366';
    g.beginPath();
    g.arc(66, y + 56, 28, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(54, y + 57);
    g.lineTo(63, y + 66);
    g.lineTo(80, y + 46);
    g.stroke();
    g.lineCap = 'butt';
    g.fillStyle = '#1B1E22';
    g.font = FONTE.texto(23, 600);
    g.fillText('Novo pedido', 110, y + 48);
    g.fillStyle = '#5A626C';
    g.font = FONTE.texto(18, 400);
    g.fillText('1 bolo de brigadeiro · R$ 120', 110, y + 78);
  }
}
function desenharTela(g, t) {
  const i = secao(t);
  if (i === 0) {
    // gancho: duas pinças, cada uma amplia e pixeliza mais; no "desiste" o arquivo fecha
    const p1 = ease.inOutCubic(prog(t, 0.3, 1.2)), p2 = ease.inOutCubic(prog(t, 1.45, 2.25));
    const zoom = 1 + 1.7 * p1 + 3.2 * p2;
    const px = 1 + 1.6 * p1 + 4.5 * p2;
    const dedos = t < 1.35 ? Math.sin(Math.PI * prog(t, 0.2, 1.3)) : Math.sin(Math.PI * prog(t, 1.35, 2.35));
    const gira = (t > 1.15 && t < 1.55 ? 1 : 0) + (t > 2.2 && t < EV.zoom ? 1 : 0);
    pdfViewer(g, t, {
      zoom, px, dedos, gira,
      foco: [0.5 + 0.35 * p2, 0.5 + 0.3 * p2],
      baixou: 0.18 + 0.2 * prog(t, 0, 1.2) + 0.04 * prog(t, 1.2, 3),
      fecha: prog(t, EV.zoom - 0.05, EV.zoom + 0.45),
    });
  } else if (i === 1) {
    // a página sobe de uma vez e rola lisa, sem download
    paginaCardapio(g, t, { entra: prog(t, SEC[1] + 0.05, SEC[1] + 0.4), rolar: 470 * ease.inOutSine(prog(t, SEC[1] + 0.6, SEC[2] - 0.2)) });
  } else if (i === 2) {
    paginaCardapio(g, t, { rolar: 400, direct: prog(t, SEC[2] + 0.1, SEC[2] + 0.35), precos: prog(t, EV.preco, EV.preco + 0.7) });
  } else if (i === 3) {
    const tToque = EV.tocou - 0.05;
    const pag = (toque) => paginaCardapio(g, t, { rolar: 400, precos: 1, pedir: prog(t, EV.pedido - 0.1, EV.pedido + 0.6), escolhido: t > EV.escolheu - 0.1 ? 0 : -1, toque });
    if (t < tToque + 0.35) pag(prog(t, tToque, tToque + 0.5));
    else {
      deslizaPara(g, t, tToque + 0.35, () => pag(0), () => conversa(g, t, {
        destaca: ease.outCubic(prog(t, tToque + 0.7, tToque + 0.9)) * (t < EV.whats + 0.1 ? 1 : 0),
        toque: prog(t, EV.whats, EV.whats + 0.4),
        enviado: prog(t, EV.whats + 0.2, EV.whats + 0.6),
      }));
    }
  } else if (i === 4) finalCardapio(g, t, { notif: prog(t, SEC[4] + 0.4, SEC[4] + 0.85) });
  else comentarios(g, t);
}

// monitores da parede: cada um com um assunto; nas partes 1 a 5 todos seguem o tema da fala
const MW = 256, MH = 160;
function monitor(g, n, t) {
  const s = secao(t);
  g.fillStyle = '#0D1014';
  g.fillRect(0, 0, MW, MH);
  g.fillStyle = 'rgba(223,227,231,0.1)';
  g.fillRect(0, 0, MW, 16);
  for (let k = 0; k < 3; k++) {
    g.fillStyle = 'rgba(223,227,231,0.3)';
    g.beginPath();
    g.arc(10 + k * 10, 8, 3, 0, Math.PI * 2);
    g.fill();
  }
  const r = (k) => hash(n * 17 + k);
  if (s === 0) {
    // gancho: cada monitor tenta abrir um PDF e fica carregando
    g.fillStyle = '#F1EFEA';
    g.beginPath();
    g.moveTo(MW / 2 - 34, 30);
    g.lineTo(MW / 2 + 18, 30);
    g.lineTo(MW / 2 + 34, 46);
    g.lineTo(MW / 2 + 34, 112);
    g.lineTo(MW / 2 - 34, 112);
    g.closePath();
    g.fill();
    g.fillStyle = '#5A626C';
    g.font = FONTE.texto(18, 700);
    g.textAlign = 'center';
    g.fillText('PDF', MW / 2, 86);
    g.textAlign = 'left';
    g.strokeStyle = 'rgba(223,227,231,0.85)';
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(MW / 2 + 58, 72, 14, t * 6 + n, t * 6 + n + 4);
    g.stroke();
    g.lineCap = 'butt';
    g.fillStyle = 'rgba(223,227,231,0.15)';
    g.fillRect(30, 130, MW - 60, 8);
    g.fillStyle = COR.aluminio;
    g.fillRect(30, 130, (MW - 60) * (0.15 + 0.25 * r(1) + 0.05 * Math.sin(t + n)), 8);
    return;
  }
  if (s === 1) {
    // a página rolando lisa: foto e linhas
    g.save();
    g.beginPath();
    g.rect(0, 16, MW, MH - 16);
    g.clip();
    const sy = ((t - SEC[1]) * 60 + n * 30) % 240;
    for (let k = 0; k < 6; k++) {
      const y = 26 + k * 60 - sy * 0.6;
      g.fillStyle = '#1B2026';
      g.beginPath();
      g.roundRect(12, y, MW - 24, 50, 8);
      g.fill();
      doce(g, 18, y + 5, 40, 40, (k + n) % 5);
      g.fillStyle = 'rgba(223,227,231,0.5)';
      g.fillRect(70, y + 16, 90 + r(k) * 60, 7);
    }
    g.restore();
    return;
  }
  if (s === 2) {
    // foto e preço lado a lado
    doce(g, 20, 34, 100, 100, n % 5);
    const pr = t >= EV.preco ? volta(prog(t, EV.preco + n * 0.04, EV.preco + 0.35 + n * 0.04)) : 0;
    if (pr > 0) {
      g.save();
      g.translate(136, 96);
      g.scale(pr, pr);
      g.fillStyle = COR.aluminio;
      g.font = FONTE.mono(30, 600);
      g.fillText(ITENS[n % 5][2], 0, 0);
      g.restore();
    } else {
      g.fillStyle = 'rgba(223,227,231,0.6)';
      g.font = FONTE.titulo(48, 300);
      g.fillText('R$ ?', 136, 100);
    }
    return;
  }
  if (s === 3) {
    // o pedido escrito e enviado
    const env = t >= EV.whats + 0.2;
    g.fillStyle = env ? '#145C4B' : '#1C252B';
    g.beginPath();
    g.roundRect(env ? 40 : 16, env ? 30 : 72, 200, 76, 14);
    g.fill();
    g.fillStyle = 'rgba(233,237,239,0.75)';
    for (let k = 0; k < 3; k++) g.fillRect((env ? 56 : 32), (env ? 46 : 88) + k * 18, [150, 120, 130][k], 7);
    if (env) {
      g.strokeStyle = '#53BDEB';
      g.lineWidth = 3;
      for (const dx of [0, 8]) {
        g.beginPath();
        g.moveTo(206 + dx, 96);
        g.lineTo(211 + dx, 101);
        g.lineTo(221 + dx, 90);
        g.stroke();
      }
    }
    return;
  }
  if (s === 4) {
    // Λ e um sinal de certo
    g.strokeStyle = COR.laranja;
    g.lineWidth = 10;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(MW / 2 - 40, 130);
    g.lineTo(MW / 2, 40);
    g.lineTo(MW / 2 + 40, 130);
    g.stroke();
    return;
  }
  if (s === 5) {
    for (let k = 0; k < 3; k++) {
      const y = ((k * 50 - t * 40 + n * 13) % 150 + 150) % 150 + 18;
      g.fillStyle = 'rgba(223,227,231,0.2)';
      g.beginPath();
      g.arc(24, y + 10, 9, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = k === 1 ? COR.laranja : 'rgba(223,227,231,0.6)';
      g.font = FONTE.texto(16, 600);
      g.fillText(k === 1 ? PALAVRA : 'quero!', 42, y + 16);
    }
    return;
  }
  // início: cada monitor com um assunto
  const tipo = n % 5;
  if (tipo === 0) {
    // site rolando
    g.save();
    g.beginPath();
    g.rect(0, 16, MW, MH - 16);
    g.clip();
    const sy = (t * 30 + n * 50) % 200;
    foto(g, 10, 24 - sy, MW - 20, 90, 40 + n, { raio: 4 });
    g.fillStyle = 'rgba(223,227,231,0.18)';
    for (let k = 0; k < 8; k++) g.fillRect(10, 124 + k * 18 - sy, 60 + r(k) * 160, 7);
    g.restore();
  } else if (tipo === 1) {
    // gráfico subindo
    for (let k = 0; k < 7; k++) {
      const h = 20 + (Math.sin(t * 1.5 + k * 0.9 + n) * 0.5 + 0.5) * 90;
      g.fillStyle = k === 6 ? COR.laranja : 'rgba(223,227,231,0.35)';
      g.fillRect(22 + k * 32, MH - 10 - h, 20, h);
    }
  } else if (tipo === 2) {
    // código sendo digitado
    g.font = FONTE.mono(12, 400);
    const linhas = ['<section class="hero">', '  <h1>Bolos</h1>', '  animar(".foto")', '</section>', 'scroll.on(...)', 'gsap.to(card, …)'];
    const ate = Math.floor((t * 2 + n) % 7);
    linhas.slice(0, ate).forEach((l, k) => {
      g.fillStyle = k % 3 === 2 ? COR.laranja : 'rgba(223,227,231,0.7)';
      g.fillText(l, 12, 36 + k * 20);
    });
  } else if (tipo === 3) {
    // número que conta
    g.fillStyle = COR.aluminio;
    g.font = FONTE.mono(46, 500);
    g.textAlign = 'center';
    g.fillText(`${(0.4 + ((t * 0.35 + r(2)) % 1) * 0.8).toFixed(2)}`, MW / 2, 98);
    g.font = FONTE.mono(13, 400);
    g.fillStyle = COR.nevoa;
    g.fillText('MACH', MW / 2, 128);
    g.textAlign = 'left';
  } else {
    // ondas
    g.strokeStyle = 'rgba(223,227,231,0.7)';
    g.lineWidth = 2;
    g.beginPath();
    for (let x = 0; x <= MW; x += 4) {
      const y = 90 + Math.sin(x * 0.05 + t * 3 + n) * 30 * Math.sin(t + x * 0.01);
      x ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
  }
}
function letreiro(g, t) {
  g.fillStyle = '#07080A';
  g.fillRect(0, 0, 1024, 64);
  const frase = 'ABRE NA PÁGINA  ◆  FOTO E PREÇO  ◆  PEDIDO DIRETO  ◆  MACH ESTÚDIO  ◆  ';
  g.font = FONTE.mono(30, 500);
  const w = g.measureText(frase).width;
  const off = (t * 120) % w;
  for (let x = -off; x < 1024; x += w) {
    let cx = x;
    for (const parte of frase.split('◆')) {
      g.fillStyle = COR.aluminio;
      g.fillText(parte, cx, 43);
      cx += g.measureText(parte).width;
      g.fillStyle = COR.laranja;
      g.fillText('◆', cx, 43);
      cx += g.measureText('◆').width;
    }
  }
}
/** etiqueta flutuante (sprite): pílula com ícone opcional (certo, x, relógio, balão) */
function etiqueta(texto, op = {}) {
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  g.font = FONTE.texto(56, 600);
  const icone = op.icone ? 70 : 0;
  c.width = Math.ceil(g.measureText(texto).width + 80 + icone);
  c.height = 120;
  g.font = FONTE.texto(56, 600);
  g.fillStyle = 'rgba(0,0,0,0.45)';
  g.beginPath();
  g.roundRect(8, 14, c.width - 12, 102, 51);
  g.fill();
  g.fillStyle = op.fundo ?? COR.aluminio;
  g.beginPath();
  g.roundRect(2, 4, c.width - 12, 102, 51);
  g.fill();
  const cor = op.texto ?? '#0A0C0F';
  g.strokeStyle = cor;
  g.fillStyle = cor;
  g.lineWidth = 8;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (op.icone === 'certo') {
    g.beginPath();
    g.moveTo(40, 56);
    g.lineTo(56, 72);
    g.lineTo(84, 40);
    g.stroke();
  } else if (op.icone === 'x') {
    g.beginPath();
    g.moveTo(42, 38);
    g.lineTo(78, 74);
    g.moveTo(78, 38);
    g.lineTo(42, 74);
    g.stroke();
  } else if (op.icone === 'relogio') {
    g.lineWidth = 6;
    g.beginPath();
    g.arc(60, 56, 22, 0, Math.PI * 2);
    g.moveTo(60, 56);
    g.lineTo(60, 42);
    g.moveTo(60, 56);
    g.lineTo(70, 62);
    g.stroke();
  } else if (op.icone === 'balao') {
    g.lineWidth = 6;
    g.beginPath();
    g.arc(60, 54, 20, Math.PI * 0.7, Math.PI * 2.45);
    g.lineTo(44, 76);
    g.closePath();
    g.stroke();
  }
  g.textBaseline = 'middle';
  g.fillText(texto, 40 + icone, 58);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  const altura = op.altura ?? 0.42;
  s.scale.set((altura * c.width) / c.height, altura, 1);
  s.userData.base = s.scale.clone();
  s.visible = false;
  return s;
}

// ── a cena 3D ──────────────────────────────────────────────────
let R = null;
function montar() {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(1080, 1920, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  const cena = new THREE.Scene();
  cena.background = new THREE.Color(0x0a0c0f);
  cena.fog = new THREE.Fog(0x0a0c0f, 24, 44);
  const pmrem = new THREE.PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  cena.environmentIntensity = 0.3;
  cena.add(new THREE.HemisphereLight(0xdfe3e7, 0x0a0c0f, 0.55));
  const chave = new THREE.DirectionalLight(0xfff1e6, 1.7);
  chave.position.set(-5, 9, 8);
  cena.add(chave);
  const preenche = new THREE.DirectionalLight(0xbfd0e0, 0.6);
  preenche.position.set(6, 3, 6);
  cena.add(preenche);
  const recorte = new THREE.DirectionalLight(0xff6b1a, 1.2);
  recorte.position.set(7, 4, -4);
  cena.add(recorte);
  const recorte2 = new THREE.DirectionalLight(0xdfe3e7, 0.9);
  recorte2.position.set(-6, 5, -5);
  cena.add(recorte2);

  // chão com grade e anel que pulsa com a voz
  cena.add(new THREE.Mesh(new THREE.CircleGeometry(16, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x101317, roughness: 0.45, metalness: 0.25 })));
  const grade = new THREE.GridHelper(32, 48, 0x232831, 0x181c22);
  grade.position.y = 0.004;
  cena.add(grade);
  const anelMat = new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.3, depthWrite: false });
  const anel = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.03, 64).rotateX(-Math.PI / 2), anelMat);
  anel.position.set(-1.1, 0.01, 0);
  cena.add(anel);
  // parede
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(34, 18), new THREE.MeshStandardMaterial({ color: 0x14181d, roughness: 0.95 }));
  parede.position.set(0, 8, -5);
  cena.add(parede);
  // monitores na parede
  const monitores = [];
  const molduraMat = new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.5, metalness: 0.4 });
  const posMon = [[-3.3, 5.0], [-1.6, 5.0], [0.1, 5.0], [1.8, 5.0], [3.5, 5.0], [-2.45, 6.25], [-0.75, 6.25], [0.95, 6.25], [2.65, 6.25]];
  posMon.forEach(([x, y], n) => {
    const cv = document.createElement('canvas');
    cv.width = MW;
    cv.height = MH;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.94), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    tela.position.set(x, y, -4.86);
    const moldura = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.06, 0.08), molduraMat);
    moldura.position.set(x, y, -4.92);
    cena.add(moldura, tela);
    monitores.push({ cv, tex, n });
  });
  // letreiro de LED
  const ledCv = document.createElement('canvas');
  ledCv.width = 1024;
  ledCv.height = 64;
  const ledTex = new THREE.CanvasTexture(ledCv);
  ledTex.colorSpace = THREE.SRGBColorSpace;
  const led = new THREE.Mesh(new THREE.PlaneGeometry(9, 0.56), new THREE.MeshBasicMaterial({ map: ledTex, toneMapped: false }));
  led.position.set(0.1, 7.35, -4.85);
  cena.add(led);
  // Λ de neon
  const neonMat = new THREE.MeshStandardMaterial({ color: 0x2a140a, emissive: 0xff6b1a, emissiveIntensity: 0.06 });
  const neon = new THREE.Group();
  for (const s of [-1, 1]) {
    const perna = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 2.1, 6, 12), neonMat);
    perna.position.set(0.55 * s, 0, 0);
    perna.rotation.z = 0.48 * s; // Λ
    neon.add(perna);
  }
  neon.position.set(-4.6, 6.0, -4.8);
  neon.scale.setScalar(0.75);
  cena.add(neon);
  const brilhoNeon = new THREE.PointLight(0xff6b1a, 0, 10, 1.6);
  brilhoNeon.position.set(-4.0, 5.5, -3.4);
  cena.add(brilhoNeon);
  // fachos de luz que varrem devagar
  const facho = new THREE.MeshBasicMaterial({ color: 0xfff1e6, transparent: true, opacity: 0.05, depthWrite: false, side: THREE.DoubleSide });
  const fachos = [-1.4, 2.4].map((x) => {
    const g = new THREE.Group();
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.9, 9, 32, 1, true), facho);
    cone.position.y = -4.5;
    g.add(cone);
    g.position.set(x, 9.7, 0.2);
    cena.add(g);
    return g;
  });
  // poeira nos fachos
  const N = 420, pos = new Float32Array(N * 3);
  const base = [];
  for (let i = 0; i < N; i++) base.push([(hash(i * 3) - 0.5) * 9, hash(i * 3 + 1) * 8.5, (hash(i * 3 + 2) - 0.5) * 6 - 0.5]);
  const geoPo = new THREE.BufferGeometry();
  geoPo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const poeira = new THREE.Points(geoPo, new THREE.PointsMaterial({ color: 0xfff1e6, size: 0.045, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  cena.add(poeira);
  // sombra suave sob o boneco
  {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(0,0,0,0.75)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    const sombra = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    sombra.position.set(-1.1, 0.008, 0);
    cena.add(sombra);
  }

  // o boneco
  const B = criarBoneco();
  B.boneco.position.set(-1.1, 0, 0);
  B.boneco.rotation.y = 0.18;
  cena.add(B.boneco);
  // lupa
  const metal = new THREE.MeshStandardMaterial({ color: 0xc9ced3, roughness: 0.25, metalness: 0.9 });
  const lupa = new THREE.Group();
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 12, 40), metal);
  aro.position.set(0, -0.78, 0);
  lupa.add(aro);
  const vidro = new THREE.Mesh(new THREE.CircleGeometry(0.32, 40), new THREE.MeshPhysicalMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.22, roughness: 0.05, side: THREE.DoubleSide }));
  vidro.position.copy(aro.position);
  lupa.add(vidro);
  const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.5, 16), new THREE.MeshStandardMaterial({ color: 0x16181b, roughness: 0.5 }));
  cabo.position.set(0, -0.22, 0);
  lupa.add(cabo);
  lupa.rotation.y = Math.PI / 2;
  lupa.visible = false;
  B.partes.bracoE.mao.add(lupa);

  // celular gigante
  const tela = document.createElement('canvas');
  tela.width = TW;
  tela.height = TH;
  const texTela = new THREE.CanvasTexture(tela);
  texTela.colorSpace = THREE.SRGBColorSpace;
  const quadroCel = new THREE.Group();
  const forma = (w, h, r) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    return s;
  };
  const corpoCel = new THREE.Mesh(new THREE.ExtrudeGeometry(forma(2.1, 4.2, 0.32), { depth: 0.14, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 4, curveSegments: 16 }), new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.35, metalness: 0.4 }));
  corpoCel.position.z = -0.07;
  quadroCel.add(corpoCel);
  const geoTela = new THREE.ShapeGeometry(forma(1.94, 4.04, 0.26), 16);
  const p = geoTela.attributes.position, uv = geoTela.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.94 + 0.5, p.getY(i) / 4.04 + 0.5);
  const telaMesh = new THREE.Mesh(geoTela, new THREE.MeshBasicMaterial({ map: texTela, toneMapped: false }));
  telaMesh.position.z = 0.12;
  quadroCel.add(telaMesh);
  quadroCel.position.set(1.55, 2.45, -0.4);
  quadroCel.rotation.y = -0.22;
  cena.add(quadroCel);

  // etiqueta de preço 3D (parte 2): na frente "R$ ?", no verso "R$ 120"
  const cadeado = new THREE.Group();
  const faceEtiqueta = (txt) => {
    const c = document.createElement('canvas');
    c.width = 420;
    c.height = 200;
    const g = c.getContext('2d');
    g.fillStyle = COR.aluminio;
    g.beginPath();
    g.moveTo(70, 0);
    g.lineTo(420, 0);
    g.lineTo(420, 200);
    g.lineTo(70, 200);
    g.lineTo(0, 100);
    g.closePath();
    g.fill();
    g.fillStyle = '#0A0C0F';
    g.beginPath();
    g.arc(62, 100, 16, 0, Math.PI * 2);
    g.fill();
    g.font = FONTE.titulo(96, 400);
    g.textBaseline = 'middle';
    g.fillText(txt, 106, 106);
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    return new THREE.Mesh(new THREE.PlaneGeometry(1.47, 0.7), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.45, transparent: true }));
  };
  const corpoEtiq = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.7, 0.05), new THREE.MeshStandardMaterial({ color: 0xb9bfc6, roughness: 0.35, metalness: 0.6 }));
  corpoEtiq.position.x = 0.11;
  cadeado.add(corpoEtiq);
  const frente = faceEtiqueta('R$ ?');
  frente.position.z = 0.03;
  cadeado.add(frente);
  const verso = faceEtiqueta('R$ 120');
  verso.position.z = -0.03;
  verso.rotation.y = Math.PI;
  cadeado.add(verso);
  // cordão da etiqueta
  const cordao = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 8, 24), new THREE.MeshStandardMaterial({ color: 0xff6b1a, roughness: 0.6 }));
  cordao.position.set(-0.52, 0.12, 0);
  cadeado.add(cordao);
  cadeado.visible = false;
  cena.add(cadeado);

  // fumaça
  const fumacaMat = new THREE.MeshStandardMaterial({ color: 0xd9dde1, roughness: 1, emissive: 0x1c1f23 });
  const bolha = new THREE.SphereGeometry(1, 24, 16);
  const camera = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.1, 90);
  cena.add(camera);
  const fumacaCam = new THREE.Group();
  for (let i = 0; i < 22; i++) {
    const m = new THREE.Mesh(bolha, fumacaMat);
    m.userData = { x: (hash(i * 3) - 0.5) * 2.6, y: (hash(i * 3 + 1) - 0.5) * 4.2, r: 0.7 + hash(i * 3 + 2) * 0.6, atraso: hash(i * 7) * 0.12 };
    fumacaCam.add(m);
  }
  fumacaCam.position.z = -3.4;
  camera.add(fumacaCam);
  const fumacaFoto = new THREE.Group();
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(bolha, fumacaMat);
    m.userData = { x: (hash(i * 5) - 0.5) * 1.8, y: (hash(i * 5 + 1) - 0.5) * 3.2, r: 0.24 + hash(i * 5 + 2) * 0.24, atraso: hash(i * 11) * 0.15 };
    fumacaFoto.add(m);
  }
  fumacaFoto.position.set(0, 0, 0.35);
  quadroCel.add(fumacaFoto);

  // etiquetas flutuantes de cada parte: [sprite, posição, entra, sai]
  const E = [];
  const add = (s, x, y, z, entra, sai) => {
    s.position.set(x, y, z);
    s.userData.pos = s.position.clone();
    s.userData.entra = entra;
    s.userData.sai = sai;
    cena.add(s);
    E.push(s);
  };
  add(etiqueta('baixando…', { icone: 'relogio', altura: 0.4 }), 1.86, 3.75, 1.2, 0.2, EV.desiste);
  add(etiqueta('zoom… zoom…', { icone: 'x', altura: 0.38 }), 1.0, 1.55, 1.2, 1.25, EV.desiste);
  add(etiqueta('desistiu', { icone: 'x', fundo: COR.laranja, altura: 0.44 }), -0.4, 4.65, 1.2, EV.desiste + 0.1, SEC[1]);
  add(etiqueta('abre na hora', { icone: 'certo', fundo: COR.laranja, altura: 0.38 }), 1.0, 3.8, 1.2, EV.abre, SEC[2]);
  add(etiqueta('sem baixar nada', { icone: 'certo', altura: 0.36 }), 1.1, 1.55, 1.2, EV.baixar + 0.1, EV.pinca);
  add(etiqueta('sem pinça', { icone: 'certo', altura: 0.36 }), 1.1, 1.55, 1.2, EV.pinca + 0.1, SEC[2]);
  add(etiqueta('preço? só no direct', { icone: 'x', altura: 0.4 }), 0.45, 4.6, 1.0, SEC[2] + 0.3, EV.preco + 0.1);
  add(etiqueta('foto e preço', { icone: 'certo', fundo: COR.laranja, altura: 0.38 }), 1.0, 3.8, 1.2, EV.preco + 0.3, EV.custa - 0.3);
  add(etiqueta('ninguém pergunta', { icone: 'certo', altura: 0.16 }), -0.95, 3.0, 1.2, EV.custa, SEC[3]);
  add(etiqueta('pedido direto', { icone: 'certo', fundo: COR.laranja, altura: 0.38 }), 1.0, 3.8, 1.2, EV.pedido + 0.2, EV.whats + 0.6);
  add(etiqueta('um toque', { icone: 'certo', altura: 0.36 }), 1.1, 1.55, 1.2, EV.tocou + 0.1, EV.whats + 0.6);
  const c4 = [EV.resolve, EV.resolve + 0.45, EV.resolve + 0.9];
  add(etiqueta('abre na página', { icone: 'certo', altura: 0.38 }), 0.3, 5.05, 1.0, c4[0], SEC[5]);
  add(etiqueta('foto e preço', { icone: 'certo', altura: 0.38 }), 0.3, 4.5, 1.0, c4[1], SEC[5]);
  add(etiqueta('pedido direto', { icone: 'certo', fundo: COR.laranja, altura: 0.4 }), 0.3, 3.95, 1.0, c4[2], SEC[5]);
  for (let i = 0; i < 4; i++) add(etiqueta(i % 2 ? PALAVRA : 'quero!', { icone: 'balao', fundo: i % 2 ? COR.laranja : COR.aluminio, altura: 0.34 }), 2.8 - i * 0.35, 0.8, 0.8 + i * 0.1, EV.site + 0.9 + i * 0.35, DUR + 1);
  E.slice(-4).forEach((s) => (s.userData.sobe = true));

  R = { renderer, cena, camera, B, lupa, quadroCel, tela, texTela, cadeado, fumacaCam, fumacaFoto, neonMat, brilhoNeon, monitores, ledCv, ledTex, poeira, base, fachos, anel, anelMat, E };
}

function bolhas(grupo, k) {
  grupo.visible = k > 0.001;
  if (!grupo.visible) return;
  for (const m of grupo.children) {
    const { x, y, r, atraso } = m.userData;
    const kk = clamp((k - atraso) / (1 - atraso));
    const s = r * ease.outCubic(kk);
    m.visible = s > 0.01;
    m.position.set(x * (0.7 + 0.3 * kk), y * (0.7 + 0.3 * kk), 0);
    m.scale.setScalar(Math.max(0.001, s));
  }
}

// planos de câmera: [alvo x, alvo y, distância, giro, altura extra]
const PLANO = {
  geral: [0.3, 2.55, 18, 0, 0.9],
  medio: [-0.55, 3.0, 12, -0.08, 0.6],
  rosto: [-1.0, 3.75, 5.8, 0.1, 0.2],
  tela: [1.45, 2.7, 9.5, -0.12, 0.3],
  baixo: [-0.2, 3.2, 12.5, 0.05, -1.6],
  lado: [0.2, 2.8, 14, 0.42, 0.7],
};
function planoEm(t) {
  // um plano por frase, com troca no meio de algumas
  const li = linhaEm(t);
  const tabela = [
    [['tela', 0], ['medio', EV.desiste - 0.1]],
    [['medio', 0], ['tela', EV.abre - 0.2]],
    [['tela', 0], ['geral', EV.pinca + 0.5]],
    [['geral', 0], ['tela', EV.preco + 0.75]],
    [['tela', 0], ['rosto', EV.custa - 0.3]],
    [['baixo', 0], ['tela', EV.pedido - 0.1]],
    [['tela', 0], ['geral', EV.whats + 0.7]],
    [['geral', 0]],
    [['medio', 0], ['tela', EV.site - 0.25]],
  ][li];
  let nome = tabela[0][0], t0 = li === 0 ? 0 : L[li].ini - 0.12;
  for (const [n, tt] of tabela) if (tt && t >= tt) {
    nome = n;
    t0 = tt;
  }
  if (li > 0 && tabela.length === 1) t0 = L[li].ini - 0.12;
  return { nome, t0 };
}
function camera3d(t) {
  const { nome, t0 } = planoEm(t);
  const [ax, ay, d, g, h] = PLANO[nome];
  const k = t - t0;
  // aproximação lenta durante o plano + "soco" de câmera na palavra em destaque
  const fala = L[linhaEm(t)];
  const tD = fala.destaque ? (fala.pedacos.find((c) => c.texto.includes(fala.destaque))?.t ?? -9) : -9;
  const soco = Math.exp(-Math.pow((t - tD - 0.12) / 0.18, 2)) * 0.07;
  const dd = d * (1 - 0.018 * k - soco);
  const az = g + 0.012 * k + 0.02 * Math.sin(t * 0.8);
  R.camera.position.set(ax + Math.sin(az) * dd, ay + h + 0.08 * Math.sin(t * 0.6), Math.cos(az) * dd);
  R.camera.lookAt(ax, ay, 0);
}

function atualizar3d(t) {
  const { B } = R;
  const boca = bocaEm(t);
  const pose = poseEm(t);
  // cabeça acompanha a voz; balanço do corpo
  pose.cabeca = [pose.cabeca[0] + 0.06 * boca * Math.sin(t * 9), pose.cabeca[1] + 0.03 * Math.sin(t * 1.1), pose.cabeca[2] + 0.025 * Math.sin(t * 1.3)];
  // gancho: aperta os olhos com a lupa (cabeça para a frente) e, no "desiste", balança a cabeça
  if (t < EV.desiste) {
    pose.cabeca[0] += 0.16 * ease.outCubic(prog(t, 0.2, 0.9));
    pose.e.ombro[2] += 0.1 * Math.sin(t * 2.4);
    pose.e.ombro[0] += 0.08 * Math.sin(t * 1.7);
  }
  if (t > EV.desiste && t < EV.desiste + 0.9) pose.cabeca[1] += 0.26 * Math.sin((t - EV.desiste) * 14) * (1 - prog(t, EV.desiste, EV.desiste + 0.9));
  // "quanto custa": a mesma balançada, de leve
  if (t > EV.custa && t < EV.custa + 0.7) pose.cabeca[1] += 0.14 * Math.sin((t - EV.custa) * 14) * (1 - prog(t, EV.custa, EV.custa + 0.7));
  B.animar({ ...pose, boca: Math.min(1, boca * 1.2), respira: t * 2.2 });
  // pulinho quando a MACH entra
  const pulo = Math.sin(Math.PI * prog(t, SEC[4] + 0.05, SEC[4] + 0.5));
  B.boneco.position.y = 0.35 * Math.max(0, pulo);
  B.boneco.rotation.y = 0.18 + 0.06 * Math.sin(t * 0.9);
  R.lupa.visible = t > 0.1 && t < EV.desiste;
  // etiqueta de preço 3D: despenca com "R$ ?", vira para "R$ 120" no "preço" e sobe para fora antes do close na tela
  const t0b = SEC[2] + 0.3;
  const sobe = prog(t, EV.preco + 0.55, EV.preco + 0.95);
  const cad = t > t0b && sobe < 1;
  R.cadeado.visible = cad;
  if (cad) {
    const q = prog(t, t0b, t0b + 0.35);
    R.cadeado.position.set(0.35, lerp(7.2, 2.75, ease.inCubic(q)) + 6 * ease.inCubic(sobe), 1.2);
    const bate = Math.sin(Math.PI * prog(t, t0b + 0.35, t0b + 0.55));
    R.cadeado.scale.set(1 + 0.14 * bate, 1 - 0.14 * bate, 1);
    const vira = ease.inOutCubic(prog(t, EV.preco - 0.05, EV.preco + 0.35));
    R.cadeado.rotation.set(0, -0.25 + Math.PI * vira + 0.05 * Math.sin(t * 2), 0.08 * Math.sin(t * 2.3));
  }
  // o celular treme quando o cliente desiste
  const treme = Math.exp(-Math.max(0, t - EV.desiste) / 0.18) * (t > EV.desiste - 0.05 ? 1 : 0);
  R.quadroCel.rotation.z = 0.045 * treme * Math.sin(t * 55);
  R.quadroCel.position.x = 1.55 + 0.05 * treme * Math.sin(t * 47);
  // telas
  desenharTela(R.tela.getContext('2d'), t);
  R.texTela.needsUpdate = true;
  for (const m of R.monitores) {
    monitor(m.cv.getContext('2d'), m.n, t);
    m.tex.needsUpdate = true;
  }
  letreiro(R.ledCv.getContext('2d'), t);
  R.ledTex.needsUpdate = true;
  // poeira subindo devagar
  const arr = R.poeira.geometry.attributes.position.array;
  R.base.forEach(([x, y, z], i) => {
    arr[i * 3] = x + 0.15 * Math.sin(t * 0.4 + i);
    arr[i * 3 + 1] = (y + t * 0.18) % 8.5;
    arr[i * 3 + 2] = z;
  });
  R.poeira.geometry.attributes.position.needsUpdate = true;
  // fachos varrendo
  R.fachos.forEach((f, i) => {
    f.rotation.z = 0.16 * Math.sin(t * 0.5 + i * 2);
  });
  // anel do chão pulsa com a voz
  R.anelMat.opacity = 0.12 + 0.55 * boca;
  R.anel.scale.setScalar(1 + 0.18 * boca);
  // etiquetas: entram com um "pop", flutuam e saem
  for (const s of R.E) {
    const { entra, sai, pos, base, sobe } = s.userData;
    const a = ease.outCubic(prog(t, entra, entra + 0.22)) * (1 - ease.inCubic(prog(t, sai - 0.2, sai)));
    s.visible = a > 0.01;
    if (!s.visible) continue;
    const pop = 1 + 0.25 * Math.sin(Math.PI * prog(t, entra, entra + 0.3));
    s.scale.set(base.x * a * pop, base.y * a * pop, 1);
    s.position.set(pos.x, pos.y + 0.06 * Math.sin(t * 2 + pos.x * 3) + (sobe ? (t - entra) * 1.1 : 0), pos.z);
    s.material.opacity = sobe ? 1 - prog(t, entra + 1.6, entra + 2.4) : 1;
    s.material.rotation = 0.04 * Math.sin(t * 1.5 + pos.y);
  }
  // fumaça
  let kc = 0;
  for (const tr of SEC.slice(1)) kc = Math.max(kc, 1 - Math.abs(t - tr) / 0.3);
  bolhas(R.fumacaCam, kc > 0 ? ease.inOutSine(clamp(kc)) : 0);
  bolhas(R.fumacaFoto, 0); // sem fumaça no celular: a barra do botão precisa aparecer limpa
  // neon
  const acende = ease.outCubic(prog(t, SEC[4] + 0.1, SEC[4] + 0.5));
  const pisca = t > SEC[4] + 0.1 && t < SEC[4] + 0.45 ? (Math.floor(t * 30) % 3 ? 1 : 0.3) : 1;
  R.neonMat.emissiveIntensity = 0.06 + 2.8 * acende * pisca;
  R.brilhoNeon.intensity = 20 * acende * pisca;
  R.quadroCel.position.y = 2.45 + 0.05 * Math.sin(t * 1.1);
  camera3d(t);
}

// ── sobreposição 2D ─────────────────────────────────────────────
function faixa(ctx, t) {
  const i = secao(t), t0 = SEC[i], s = TITULOS[i];
  const pop = 1 + 0.12 * (1 - ease.outCubic(prog(t, t0, t0 + 0.2)));
  ctx.save();
  let px = 36;
  ctx.font = FONTE.expandida(px, 500);
  ctx.letterSpacing = '2px';
  while (ctx.measureText(s).width + 72 > 840 && px > 24) ctx.font = FONTE.expandida(--px, 500);
  const w = ctx.measureText(s).width + 72;
  ctx.translate(540, 318);
  ctx.rotate(-0.018);
  ctx.scale(pop, pop);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(-w / 2 + 6, -26, w, 72);
  ctx.fillStyle = COR.aluminio;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -36);
  for (let x = -w / 2; x <= w / 2; x += 24) ctx.lineTo(x, -36 + (hash(Math.round(x)) - 0.5) * 3);
  ctx.lineTo(w / 2, 36);
  for (let x = w / 2; x >= -w / 2; x -= 24) ctx.lineTo(x, 36 + (hash(Math.round(x) + 99) - 0.5) * 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0A0C0F';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, 0, 3);
  for (const sx of [-1, 1]) {
    ctx.save();
    ctx.translate(sx * (w / 2 - 4), -30);
    ctx.rotate(sx * 0.65);
    ctx.fillStyle = 'rgba(214,200,170,0.62)';
    ctx.fillRect(-40, -13, 80, 26);
    ctx.restore();
  }
  ctx.restore();
  // progresso dos 3 erros
  if (i >= 1 && i <= 3) {
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = k + 1 === i ? COR.laranja : k + 1 < i ? COR.aluminio : 'rgba(223,227,231,0.25)';
      ctx.beginPath();
      ctx.roundRect(540 - 66 + k * 46, 376, 38, 8, 4);
      ctx.fill();
    }
  }
}
function numeroGrande(ctx, t) {
  for (const k of [1, 2, 3]) {
    const t0 = SEC[k];
    const a = prog(t, t0 - 0.1, t0 + 0.05) * (1 - prog(t, t0 + 0.45, t0 + 0.75));
    if (a <= 0) continue;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(540, 1010);
    const e = 1.35 - 0.35 * ease.outCubic(prog(t, t0 - 0.1, t0 + 0.25));
    ctx.scale(e, e);
    ctx.font = FONTE.titulo(560, 300);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillText(String(k), 10, 14);
    ctx.fillStyle = COR.laranja;
    ctx.fillText(String(k), 0, 0);
    ctx.restore();
  }
}
function falaAtual(t) {
  for (let li = L.length - 1; li >= 0; li--) {
    const ln = L[li];
    if (t < ln.pedacos[0].t) continue;
    if (t > ln.fim + 0.35) return null;
    let k = 0;
    while (k + 1 < ln.pedacos.length && t >= ln.pedacos[k + 1].t) k++;
    return { li, k };
  }
  return null;
}
function legenda(ctx, t) {
  const f = falaAtual(t);
  if (!f) return;
  const ln = L[f.li], pd = ln.pedacos[f.k];
  const palavras = pd.texto.split(' ');
  ctx.save();
  ctx.font = FONTE.texto(60, 600);
  const larg = palavras.map((p) => ctx.measureText(p).width + 40);
  const total = larg.reduce((a, b) => a + b, 0) + 16 * (palavras.length - 1);
  let x = 540 - total / 2;
  palavras.forEach((p, i) => {
    const k = ease.outCubic(prog(t, pd.t + i * 0.08, pd.t + i * 0.08 + 0.14));
    if (k > 0) {
      ctx.save();
      ctx.translate(x + larg[i] / 2, 1240);
      ctx.rotate(((f.k + i) % 2 ? 1 : -1) * 0.035);
      ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
      const quente = ln.destaque && p === ln.destaque;
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(-larg[i] / 2 + 5, -40 + 7, larg[i], 84);
      ctx.fillStyle = quente ? COR.laranja : COR.aluminio;
      ctx.beginPath();
      ctx.roundRect(-larg[i] / 2, -40, larg[i], 84, 10);
      ctx.fill();
      ctx.fillStyle = '#0A0C0F';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p, 0, 4);
      ctx.restore();
    }
    x += larg[i] + 16;
  });
  ctx.restore();
}
function balaoDM(ctx, t) {
  const t0 = EV.site + 0.9;
  const k = ease.outCubic(prog(t, t0, t0 + 0.25));
  if (k <= 0) return;
  ctx.save();
  ctx.translate(690, 560);
  ctx.rotate(-0.06);
  ctx.scale(k, k);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(-150 + 6, -46 + 8, 300, 92);
  ctx.fillStyle = COR.aluminio;
  ctx.beginPath();
  ctx.roundRect(-150, -46, 300, 92, 46);
  ctx.moveTo(-60, 40);
  ctx.lineTo(-96, 82);
  ctx.lineTo(-20, 44);
  ctx.fill();
  ctx.fillStyle = '#0A0C0F';
  ctx.font = FONTE.expandida(34, 500);
  ctx.letterSpacing = '2px';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NA SUA DM!', 0, 3);
  ctx.restore();
  for (let i = 0; i < 18; i++) {
    const kk = prog(t, t0 + hash(i) * 0.2, t0 + 1.0 + hash(i) * 0.2);
    if (kk <= 0 || kk >= 1) continue;
    const ang = hash(i * 3) * Math.PI * 2, d = 60 + 220 * ease.outCubic(kk);
    ctx.save();
    ctx.globalAlpha = 1 - kk;
    ctx.fillStyle = i % 3 ? COR.aluminio : COR.laranja;
    ctx.translate(690 + Math.cos(ang) * d, 560 + Math.sin(ang) * d * 0.7 + kk * 80);
    ctx.rotate(kk * 8 + i);
    ctx.fillRect(-7, -4, 14, 8);
    ctx.restore();
  }
}

const reel = {
  id: 'i26',
  nome: 'i26-boneco-cardapio',
  duracao: DUR,
  fps: 30,
  async preparar() {
    preparaTempos(await (await fetch(VOZ + 'linhas.json')).json());
    BOCA = await (await fetch(VOZ + 'boca.json')).json();
    reel.duracao = DUR;
    montar();
  },
  desenhar(ctx, t) {
    atualizar3d(t);
    R.renderer.render(R.cena, R.camera);
    ctx.drawImage(R.renderer.domElement, 0, 0, 1080, 1920);
    faixa(ctx, t);
    numeroGrande(ctx, t);
    legenda(ctx, t);
    balaoDM(ctx, t);
    assinatura(ctx, t, { entra: DUR - 1.4 });
    vinheta(ctx, 0.28);
  },
  capa(ctx) {
    reel.desenhar(ctx, 1.9);
  },
};
export default reel;
