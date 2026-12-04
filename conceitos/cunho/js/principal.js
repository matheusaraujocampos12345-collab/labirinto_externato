// Cunho: abertura (vídeo real da corrida + foto real da chegada) e o mergulho na medalha 3D até o site.
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { criarMedalha } from './medalha.js';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const suave = t => t * t * (3 - 2 * t);
const faixa = (p, a, b) => clamp((p - a) / (b - a));

// ---------- carga ----------
let total = 0, feitos = 0;
const barra = $('.carga-barra i'), num = $('.carga-num span');
const marca = (peso = 1) => { total += peso; return (parcial = 1) => { feitos += peso * parcial; mostra(); }; };
function mostra() { const v = Math.round(100 * feitos / Math.max(1, total)); barra.style.width = v + '%'; num.textContent = Math.min(99, v); }

async function baixarVideo(url) {
  const fim = marca(6);
  const r = await fetch(url);
  const tam = +r.headers.get('content-length') || 5e6;
  const leitor = r.body.getReader();
  const partes = []; let lidos = 0, avisado = 0;
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    partes.push(value); lidos += value.length;
    const f = Math.min(1, lidos / tam); fim(f - avisado); avisado = f;
  }
  if (avisado < 1) fim(1 - avisado);
  return URL.createObjectURL(new Blob(partes, { type: 'video/mp4' }));
}

// ---------- 3D ----------
const tela = $('#cena');
const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: false, powerPreference: 'high-performance' });
const LEVE = new URLSearchParams(location.search).has('leve');
renderer.setPixelRatio(LEVE ? 0.5 : Math.min(window.devicePixelRatio, 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.setClearColor(0x0b0a08, 1);

const cena = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.01, 200);
const pmrem = new THREE.PMREMGenerator(renderer);

// foto da chegada num plano (10 de altura)
const FOTO_W = 2880, FOTO_H = 1621;
const PH = 10, PW = PH * FOTO_W / FOTO_H;
const MED_PX = { x: 1185 / 3622 * FOTO_W, y: 1798 / 2039 * FOTO_H, r: 176 / 2039 * FOTO_H };
const M = new THREE.Vector3((MED_PX.x / FOTO_W - 0.5) * PW, (0.5 - MED_PX.y / FOTO_H) * PH, 0.12);
const ESC = MED_PX.r / FOTO_H * PH;   // raio da medalha na foto, em unidades do mundo

const fotoMat = new THREE.ShaderMaterial({
  uniforms: {
    nitida: { value: null }, desf: { value: null },
    foco: { value: 0 }, escuro: { value: 0 }, tempo: { value: 0 }, opac: { value: 1 },
  },
  transparent: false, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `
    uniform sampler2D nitida, desf; uniform float foco, escuro, tempo, opac; varying vec2 vUv;
    void main(){
      vec3 a = texture2D(nitida, vUv).rgb, b = texture2D(desf, vUv).rgb;
      vec3 c = mix(a, b, foco);
      // luz do sol que respira devagar
      float luz = 1.0 + 0.025 * sin(tempo * 0.7) + 0.02 * sin(tempo * 1.3 + vUv.x * 3.0);
      c *= luz;
      float v = smoothstep(1.15, 0.35, distance(vUv, vec2(0.5)));
      c *= mix(0.72, 1.0, v);
      c = mix(c, vec3(0.043, 0.039, 0.031), escuro);
      c = mix(vec3(0.043, 0.039, 0.031), c, opac);
      gl_FragColor = vec4(c, 1.0);
    }`,
});
const foto = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), fotoMat);
foto.renderOrder = -1;   // a foto é sempre o fundo: nunca corta a medalha
foto.frustumCulled = false;
cena.add(foto);

const sol = new THREE.DirectionalLight(0xfff1dc, 2.2);
sol.position.set(4, 6, 6);
cena.add(sol);
const brilho = new THREE.PointLight(0xffe2b0, 0, 6, 2);   // reflexo que passa pela medalha
cena.add(brilho);

let medalha = null;
let envRua = null, envEstudio = null;

// ---------- poses de câmera ----------
function distCobrir() {
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  return Math.min(PH / (2 * t), PW / (2 * camera.aspect * t)) * 0.995;
}
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
function poses() {
  const d0 = distCobrir();
  const s = ESC;
  const larg = camera.aspect;
  // deslocamento lateral para a medalha ficar num lado da tela
  const tg = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  // desloca a câmera para a medalha ficar a 'frac' da metade da tela, para a direita (+) ou esquerda (-)
  const lado = (dist, frac) => frac * dist * tg * larg * s;
  const dH = 6.4, dP = 5.9, dA = 5.2;
  return {
    fotoInteira: { cam: v3(0, 0, d0), alvo: v3(0, 0, 0) },
    fotoPerto: { cam: v3(lerp(0, M.x, 0.62), lerp(0, M.y, 0.6) + 0.55, d0 * 0.46), alvo: v3(lerp(0, M.x, 0.66), lerp(0, M.y, 0.62) + 0.45, 0) },
    medalha: { cam: v3(M.x, M.y + 0.06 * s, M.z + 4.9 * s), alvo: v3(M.x, M.y + 0.06 * s, M.z) },
    dentro: { cam: v3(M.x + 0.02 * s, M.y + 0.05 * s, M.z + 0.2 * s), alvo: v3(M.x + 0.02 * s, M.y + 0.05 * s, M.z) },
    heroi: { cam: v3(M.x - lado(dH, 0.5), M.y - 0.12 * s, M.z + dH * s), alvo: v3(M.x - lado(dH, 0.5), M.y - 0.12 * s, M.z) },
    processo: { cam: v3(M.x + lado(dP, 0.5), M.y + 0.02 * s, M.z + dP * s), alvo: v3(M.x + lado(dP, 0.5), M.y, M.z) },
    processoFita: { cam: v3(M.x + lado(8.2, 0.5), M.y + 1.25 * s, M.z + 8.2 * s), alvo: v3(M.x + lado(8.2, 0.5), M.y + 1.15 * s, M.z) },
    acab: { cam: v3(M.x - lado(dA, 0.42), M.y + 0.02 * s, M.z + dA * s), alvo: v3(M.x - lado(dA, 0.42), M.y, M.z) },
    acabSaida: { cam: v3(M.x - lado(dA, 0.42), M.y - 3.4 * s, M.z + dA * s), alvo: v3(M.x - lado(dA, 0.42), M.y - 3.4 * s, M.z) },
  };
}

// ---------- rolagem ----------
const abertura = $('#abertura');
const video = $('#corrida');
const falas = $$('.fala');
let P = poses();
let quadros = [];
function topo(el) { return el.getBoundingClientRect().top + scrollY; }
function montarQuadros() {
  P = poses();
  const a0 = topo(abertura), aT = abertura.offsetHeight - innerHeight;
  const A = p => a0 + aT * p;
  const proc = $('#processo'), acab = $('#acabamentos'), quem = $('.para-quem');
  const etapas = $$('.etapa');
  const meioEtapa = e => topo(e) + e.offsetHeight / 2 - innerHeight / 2;
  quadros = [
    { y: A(0), ...P.fotoInteira, foco: 0, escuro: 0, foto: 1 },
    { y: A(0.58), ...P.fotoInteira, foco: 0, escuro: 0, foto: 1 },
    { y: A(0.78), ...P.fotoPerto, foco: 0.05, escuro: 0.05, foto: 1 },
    { y: A(0.9), ...P.medalha, foco: 1, escuro: 1, foto: 1 },
    { y: A(0.985), ...P.dentro, foco: 1, escuro: 1, foto: 0 },
    { y: topo($('#inicio')) + innerHeight * 0.02, ...P.heroi, foco: 1, escuro: 1, foto: 0 },
    { y: meioEtapa(etapas[0]), ...P.processo, foco: 1, escuro: 1, foto: 0 },
    { y: meioEtapa(etapas[3]), ...P.processo, foco: 1, escuro: 1, foto: 0 },
    { y: meioEtapa(etapas[4]), ...P.processoFita, foco: 1, escuro: 1, foto: 0 },
    { y: topo(acab) + innerHeight * 0.15, ...P.acab, foco: 1, escuro: 1, foto: 0 },
    { y: topo(acab) + acab.offsetHeight - innerHeight * 0.9, ...P.acab, foco: 1, escuro: 1, foto: 0 },
    { y: topo(quem) + innerHeight * 0.1, ...P.acabSaida, foco: 1, escuro: 1, foto: 0 },
  ];
  ScrollTrigger.refresh();
}
function estadoEm(y) {
  if (y <= quadros[0].y) return { ...quadros[0], i: 0, t: 0 };
  for (let i = 0; i < quadros.length - 1; i++) {
    const a = quadros[i], b = quadros[i + 1];
    if (y <= b.y) {
      const t = suave(faixa(y, a.y, b.y));
      return {
        cam: a.cam.clone().lerp(b.cam, t), alvo: a.alvo.clone().lerp(b.alvo, t),
        foco: lerp(a.foco, b.foco, t), escuro: lerp(a.escuro, b.escuro, t), foto: lerp(a.foto, b.foto, t), i, t,
      };
    }
  }
  const u = quadros[quadros.length - 1];
  return { ...u, i: quadros.length - 1, t: 1 };
}

// ---------- vídeo e falas ----------
let pAbertura = 0;
function atualizarAbertura(p) {
  pAbertura = p;
  const pv = faixa(p, 0, 0.56);
  if (video.duration) {
    const alvo = pv * (video.duration - 0.05);
    if (Math.abs(video.currentTime - alvo) > 0.02) video.currentTime = alvo;
  }
  video.style.opacity = 1 - faixa(p, 0.55, 0.6);
  $('.veu').style.opacity = 1 - faixa(p, 0.55, 0.6) * 0.5;
  $('.dica').style.opacity = 1 - faixa(p, 0.005, 0.03);
  const km = 42.195 * Math.pow(pv, 1.6);
  $('#km').textContent = km.toFixed(1).replace('.', ',');
  $('.contador').style.opacity = 1 - faixa(p, 0.54, 0.58);
  falas.forEach(f => {
    const de = +f.dataset.de, ate = +f.dataset.ate;
    const o = Math.min(faixa(p, de, de + 0.02), 1 - faixa(p, ate - 0.02, ate));
    f.style.opacity = o;
    const sobe = (1 - o) * 24;
    f.style.transform = f.classList.contains('fala-grande') ? `translate(-50%, calc(-50% + ${sobe}px))` : `translateY(${sobe}px)`;
  });
  document.body.classList.toggle('no-site', p > 0.97);
}

// ---------- etapas do processo ----------
let etapaAtual = null;
function etapa(nome) {
  if (!medalha || etapaAtual === nome) return;
  etapaAtual = nome;
  $$('.etapa').forEach(e => e.classList.toggle('ativa', e.dataset.etapa === nome));
  medalha.modoArte(nome === 'arte');
  medalha.relevo(nome === 'matriz' ? -1 : 1);
  medalha.fita.visible = nome === 'fita' || nome === 'fora';
  const acab = { arte: 'ouro-velho', matriz: 'aco', cunhagem: 'latao-cru', banho: 'ouro-velho', fita: 'ouro-velho' }[nome];
  if (acab) medalha.acabamento(acab);
  if (nome === 'fora') medalha.acabamento(acabEscolhido);
}

// ---------- acabamentos ----------
let acabEscolhido = 'ouro-velho';
let giroUsuario = 0, giroAlvo = 0, inclina = 0;
$$('.amostras button').forEach(b => b.addEventListener('click', () => {
  $$('.amostras button').forEach(o => { o.classList.toggle('ativo', o === b); o.setAttribute('aria-checked', o === b); });
  acabEscolhido = b.dataset.acab;
  medalha?.acabamento(acabEscolhido);
  brilhar();
}));
$('.virar').addEventListener('click', () => { giroAlvo += Math.PI; brilhar(); });
(() => {
  const area = $('#acabamentos');
  let arrastando = false, x0 = 0, g0 = 0;
  area.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; arrastando = true; x0 = e.clientX; g0 = giroAlvo; area.setPointerCapture(e.pointerId); });
  area.addEventListener('pointermove', e => { if (arrastando) giroAlvo = g0 + (e.clientX - x0) * 0.008; });
  area.addEventListener('pointerup', () => { arrastando = false; });
  area.style.cursor = 'grab';
})();
let tBrilho = -10;
function brilhar() { tBrilho = relogio.getElapsedTime(); }

let mouseX = 0, mouseY = 0;
addEventListener('pointermove', e => { mouseX = e.clientX / innerWidth - 0.5; mouseY = e.clientY / innerHeight - 0.5; });

// ---------- laço de desenho ----------
const relogio = new THREE.Clock();
const camAtual = { cam: new THREE.Vector3(), alvo: new THREE.Vector3(), pronto: false };
let ySuave = 0;
function quadro() {
  requestAnimationFrame(quadro);
  if (!medalha || !quadros.length) return;
  const t = relogio.getElapsedTime();
  ySuave = scrollY;
  const e = estadoEm(ySuave);
  if (!camAtual.pronto) { camAtual.cam.copy(e.cam); camAtual.alvo.copy(e.alvo); camAtual.pronto = true; }
  camAtual.cam.lerp(e.cam, 0.16); camAtual.alvo.lerp(e.alvo, 0.16);
  // respiração de câmera na mão
  const resp = v3(Math.sin(t * 0.6) * 0.012, Math.sin(t * 0.83) * 0.01, 0).multiplyScalar(camAtual.cam.distanceTo(camAtual.alvo) * 0.3);
  camera.position.copy(camAtual.cam).add(resp).add(v3(mouseX * 0.04, -mouseY * 0.03, 0).multiplyScalar(ESC));
  camera.lookAt(camAtual.alvo);

  fotoMat.uniforms.foco.value = e.foco;
  fotoMat.uniforms.escuro.value = e.escuro;
  fotoMat.uniforms.tempo.value = t;
  fotoMat.uniforms.opac.value = e.foto;
  foto.visible = e.foto > 0.001;

  // luz: rua enquanto a foto existe, estúdio no site
  const naFoto = ySuave < quadros[4].y - 2;
  cena.environment = naFoto ? envRua : envEstudio;
  sol.intensity = naFoto ? 1.4 : 1.2;
  renderer.toneMappingExposure = naFoto ? 0.92 : 1.15;
  medalha.luzFoto(naFoto);

  // movimento da medalha
  const g = medalha.grupo;
  const pendurada = 1 - faixa(ySuave, quadros[2].y, quadros[3].y);
  const balanco = Math.sin(t * 1.15) * 0.05 + Math.sin(t * 0.47) * 0.03;
  giroUsuario = lerp(giroUsuario, giroAlvo, 0.08);
  const noSite = !naFoto;
  const voltaLenta = noSite ? Math.sin(t * 0.35) * 0.45 + mouseX * 0.5 : 0;
  g.rotation.y = pendurada * (0.32 + balanco * 2.2) + voltaLenta + giroUsuario;
  g.rotation.x = pendurada * -0.18 + (noSite ? mouseY * 0.25 : 0);
  g.rotation.z = pendurada * (0.06 + balanco * 0.6);
  // a medalha pendurada gira em torno da argola, não do centro
  g.position.copy(M).add(v3(0, (1 - Math.cos(g.rotation.z)) * ESC, 0));

  // reflexo que atravessa a medalha
  const dt = t - tBrilho;
  const passada = dt < 1.4 ? dt / 1.4 : (t * 0.12) % 1;
  brilho.intensity = dt < 1.4 ? 30 : (naFoto ? 6 : 10);
  brilho.position.set(M.x + lerp(-2.5, 2.5, passada) * ESC, M.y + lerp(1.8, -1.2, passada) * ESC, M.z + 1.2 * ESC);
  brilho.distance = 6 * ESC;

  // etapas pelo meio da tela
  const meio = innerHeight / 2;
  let ativa = null;
  $$('.etapa').forEach(el => { const r = el.getBoundingClientRect(); if (r.top < meio && r.bottom > meio) ativa = el.dataset.etapa; });
  const acab = $('#acabamentos').getBoundingClientRect();
  if (acab.top < innerHeight * 0.6) ativa = 'fora';
  if (!ativa) ativa = $('#processo').getBoundingClientRect().top > meio ? 'banho' : 'fita';
  etapa(ativa);

  tela.style.opacity = ySuave < quadros[1].y - innerHeight * 0.3 ? 0 : 1;
  renderer.render(cena, camera);
}

// ---------- início ----------
async function iniciar() {
  const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); lenis.scrollTo(a.getAttribute('href'), { duration: 2.2 }); }));
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.create({ trigger: abertura, start: 'top top', end: 'bottom bottom', onUpdate: s => atualizarAbertura(s.progress) });

  const fimHdr1 = marca(2), fimHdr2 = marca(2), fimFoto = marca(1), fimMed = marca(6);
  const rgbe = new RGBELoader();
  const hdr = (url, fim) => new Promise((ok, erro) => rgbe.load(url, t => { fim(); ok(pmrem.fromEquirectangular(t).texture); t.dispose(); }, undefined, erro));
  const tl = new THREE.TextureLoader();
  const tex = url => new Promise((ok, erro) => tl.load(url, t => { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; ok(t); }, undefined, erro));
  let passos = 0;
  const [urlVideo, rua, estudio, nitida, desf, med] = await Promise.all([
    baixarVideo('midia/corrida.mp4'),
    hdr('midia/luz/kloofendal_48d_partly_cloudy_puresky.hdr', fimHdr1),
    hdr('midia/luz/studio_small_09.hdr', fimHdr2),
    tex('midia/chegada.jpg').then(t => { fimFoto(0.7); return t; }),
    tex('midia/chegada-desfocada.jpg').then(t => { fimFoto(0.3); return t; }),
    criarMedalha(() => { passos++; fimMed(1 / 6); }),
  ]);
  envRua = rua; envEstudio = estudio;
  fotoMat.uniforms.nitida.value = nitida;
  fotoMat.uniforms.desf.value = desf;
  medalha = med;
  medalha.grupo.scale.setScalar(ESC);
  cena.add(medalha.grupo);

  video.src = urlVideo;
  await new Promise(ok => { if (video.readyState >= 1) ok(); else video.addEventListener('loadedmetadata', ok, { once: true }); });
  video.pause();
  // sem isso o Chrome mantém a capa por cima e a rolagem não mostra a corrida
  video.removeAttribute('poster');

  montarQuadros();
  atualizarAbertura(0);
  renderer.compile(cena, camera);
  num.textContent = 100; barra.style.width = '100%';
  setTimeout(() => document.body.classList.remove('carregando'), 250);
  quadro();
  window.__cunho = { medalha, camera, cena, renderer, quadros, M, ESC };
}

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  if (medalha) montarQuadros();
});

iniciar().catch(err => { console.error(err); $('.carga-num').textContent = 'Não foi possível carregar.'; });
