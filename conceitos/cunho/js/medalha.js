// Medalha 3D da Cunho: disco de latão cunhado, com relevo nas duas faces, aro, argola e fita.
import * as THREE from 'three';

const RAIO = 1;            // 70 mm
const MEIA = 0.034;        // meia espessura do campo (≈ 2,4 mm no total)
const RELEVO = 0.03;       // altura do relevo (≈ 1 mm)
const K_UV = 1000 / 2048;  // o desenho usa raio de 1000 px numa tela de 2048

export const ACABAMENTOS = {
  'ouro-polido': { cor: 0xf2c46b, rugo: 1.0, ao: 0.55, nome: 'Ouro polido' },
  'ouro-velho':  { cor: 0xd7a650, rugo: 1.15, ao: 1.0, nome: 'Ouro velho' },
  'ouro-foto':   { cor: 0xc9a062, rugo: 1.3, ao: 1.0, nome: 'Ouro velho' },
  'prata':       { cor: 0xe6e7ea, rugo: 0.95, ao: 0.7, nome: 'Prata' },
  'bronze':      { cor: 0xc4865a, rugo: 1.1, ao: 0.9, nome: 'Bronze' },
  'niquel-negro':{ cor: 0x5b5d63, rugo: 0.9, ao: 0.8, nome: 'Níquel negro' },
  // etapas do processo
  'latao-cru':   { cor: 0xd9b46a, rugo: 1.35, ao: 0.6, nome: 'Latão cru' },
  'aco':         { cor: 0xa9adb3, rugo: 1.25, ao: 0.9, nome: 'Aço temperado' },
};

function lerAltura(img) {
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data;
  const w = c.width, h = c.height;
  return (u, v) => {   // u, v em 0..1, v de cima para baixo
    const fx = u * (w - 1), fy = v * (h - 1);
    const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1);
    const tx = fx - x0, ty = fy - y0;
    const p = (xx, yy) => d[(yy * w + xx) * 4] / 255;
    return (p(x0, y0) * (1 - tx) + p(x1, y0) * tx) * (1 - ty) + (p(x0, y1) * (1 - tx) + p(x1, y1) * tx) * ty;
  };
}

// Face em grade polar: anéis do centro até a borda, com o relevo deslocando os vértices.
const LEVE = new URLSearchParams(location.search).has('leve');
function face(altura, lado, aneis = LEVE ? 110 : 340, setores = LEVE ? 300 : 900) {
  const pos = [], uv = [], nor = [], idx = [];
  const s = lado === 'f' ? 1 : -1;
  const ponto = (x, y) => {
    const u = 0.5 + x * K_UV * (lado === 'f' ? 1 : -1);
    const v = 0.5 + y * K_UV;
    const h = altura(0.5 + x * K_UV * (lado === 'f' ? 1 : -1), 1 - v);
    pos.push(x, y, s * (MEIA + RELEVO * h));
    uv.push(u, v);
    nor.push(0, 0, s);
  };
  ponto(0, 0);
  for (let i = 1; i <= aneis; i++) {
    const r = RAIO * i / aneis;
    for (let j = 0; j < setores; j++) {
      const a = j / setores * Math.PI * 2;
      ponto(r * Math.cos(a), r * Math.sin(a));
    }
  }
  const at = (i, j) => 1 + (i - 1) * setores + (j % setores);
  for (let j = 0; j < setores; j++) {
    const t = [0, at(1, j), at(1, j + 1)];
    s > 0 ? idx.push(...t) : idx.push(t[0], t[2], t[1]);
  }
  for (let i = 1; i < aneis; i++) {
    for (let j = 0; j < setores; j++) {
      const a = at(i, j), b = at(i, j + 1), c = at(i + 1, j), d = at(i + 1, j + 1);
      if (s > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

// Borda: perfil arredondado ligando o aro da frente ao do verso.
function borda() {
  // a face já desce até z = ±MEIA na borda; aqui só a parede lateral, levemente abaulada
  const perfil = [];
  const n = 16;
  for (let i = 0; i <= n; i++) {
    const t = i / n;               // 0 = frente, 1 = verso
    const ang = Math.PI * (t - 0.5);
    perfil.push(new THREE.Vector2(RAIO + Math.cos(ang) * 0.006, -Math.sin(ang) * MEIA));
  }
  const g = new THREE.LatheGeometry(perfil, 240);
  g.rotateX(Math.PI / 2);          // eixo do torno vira o eixo z
  return g;
}

function texturaFita() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 2048;
  const x = c.getContext('2d');
  x.fillStyle = '#7d1212'; x.fillRect(0, 0, 256, 2048);
  // faixas laterais douradas
  x.fillStyle = '#c99a45'; x.fillRect(18, 0, 10, 2048); x.fillRect(228, 0, 10, 2048);
  x.fillStyle = '#0d0b09'; x.fillRect(96, 0, 64, 2048);
  x.save(); x.translate(128, 0); x.rotate(Math.PI / 2);
  x.fillStyle = '#e9d6a6'; x.font = '600 34px "Instrument Sans", sans-serif'; x.textBaseline = 'middle';
  for (let y = 60; y < 2048; y += 420) x.fillText('C U N H O', y, 0);
  x.restore();
  // trama do cetim
  const img = x.getImageData(0, 0, 256, 2048);
  for (let i = 0; i < img.data.length; i += 4) {
    const k = ((i / 4) % 256) % 3 === 0 ? 1.06 : 0.97;
    img.data[i] *= k; img.data[i + 1] *= k; img.data[i + 2] *= k;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Fita em V: duas tiras de cetim que sobem da argola.
function fita() {
  const grupo = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    map: texturaFita(), roughness: 0.42, metalness: 0, sheen: 1, sheenRoughness: 0.35,
    sheenColor: new THREE.Color(0xffd9c0), side: THREE.DoubleSide,
  });
  [-1, 1].forEach(lado => {
    const g = new THREE.PlaneGeometry(0.42, 4.2, 8, 120);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i) + 2.1;   // 0..4.2 de baixo para cima
      const curva = Math.sin(y * 0.9) * 0.05 + x * 0.12 * lado;
      p.setXYZ(i, x + lado * y * 0.34, y, -0.06 - y * 0.05 + curva);
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat);
    m.position.set(0, RAIO + 0.12, 0);
    grupo.add(m);
  });
  grupo.visible = false;
  return grupo;
}

export async function criarMedalha(carregar) {
  const tl = new THREE.TextureLoader();
  const tex = (url, srgb = false) => new Promise((ok, erro) => tl.load(url, t => {
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = 16; ok(t); carregar?.();
  }, undefined, erro));
  const img = url => new Promise((ok, erro) => { const i = new Image(); i.onload = () => { ok(i); carregar?.(); }; i.onerror = erro; i.src = url; });

  const [fAlt, vAlt, fNor, vNor, fOrm, vOrm] = await Promise.all([
    img('midia/medalha/f-altura.png'), img('midia/medalha/v-altura.png'),
    tex('midia/medalha/f-normal.webp'), tex('midia/medalha/v-normal.webp'),
    tex('midia/medalha/f-orm.webp'), tex('midia/medalha/v-orm.webp'),
  ]);

  const base = {
    metalness: 1, color: new THREE.Color(ACABAMENTOS['ouro-velho'].cor),
    roughness: 1, envMapIntensity: 1.25,
  };
  const matF = new THREE.MeshStandardMaterial({ ...base, normalMap: fNor, roughnessMap: fOrm, metalnessMap: fOrm, aoMap: fOrm, aoMapIntensity: 1 });
  const matV = new THREE.MeshStandardMaterial({ ...base, normalMap: vNor, roughnessMap: vOrm, metalnessMap: vOrm, aoMap: vOrm, aoMapIntensity: 1 });
  const matB = new THREE.MeshStandardMaterial({ ...base, roughness: 0.22 });
  [matF, matV].forEach(m => { m.normalScale.set(1, 1); });

  const grupo = new THREE.Group();
  const corpo = new THREE.Group();
  grupo.add(corpo);
  const frente = new THREE.Mesh(face(lerAltura(fAlt), 'f'), matF);
  const verso = new THREE.Mesh(face(lerAltura(vAlt), 'v'), matV);
  const lado = new THREE.Mesh(borda(), matB);
  corpo.add(frente, verso, lado);

  // pescoço e argola
  const pesc = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 0.1, 40), matB);
  pesc.position.set(0, RAIO + 0.03, 0);
  const argola = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.026, 24, 64), matB);
  argola.position.set(0, RAIO + 0.15, 0);
  argola.rotation.y = Math.PI / 2;
  corpo.add(pesc, argola);

  const aFita = fita();
  corpo.add(aFita);

  const mats = [matF, matV, matB];
  let atual = 'ouro-velho';
  function acabamento(nome, mistura = 1) {
    const a = ACABAMENTOS[nome];
    atual = nome;
    mats.forEach(m => {
      m.color.set(a.cor);
      m.roughness = m === matB ? 0.22 * a.rugo : a.rugo;
      if (m.aoMap) m.aoMapIntensity = a.ao;
    });
  }
  acabamento('ouro-velho');

  // desenho de arte (etapa 01): troca o metal por traço claro sobre fundo escuro
  const matArte = new THREE.MeshBasicMaterial({ color: 0xe9dcc0 });
  const arte = { ligada: false };
  function modoArte(ligar) {
    if (arte.ligada === ligar) return;
    arte.ligada = ligar;
    frente.material = ligar ? matArteF : matF;
  }
  // textura do desenho feita a partir da normal: só os contornos
  const matArteF = new THREE.ShaderMaterial({
    uniforms: { mapa: { value: fNor } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform sampler2D mapa; varying vec2 vUv;
      void main(){ vec3 n = texture2D(mapa, vUv).xyz * 2. - 1.;
        float linha = smoothstep(0.08, 0.35, length(n.xy));
        vec3 papel = vec3(0.075, 0.07, 0.065);
        gl_FragColor = vec4(mix(papel, vec3(0.93,0.86,0.72), linha), 1.); }`,
  });

  return {
    grupo, corpo, frente, verso, fita: aFita,
    acabamento, modoArte,
    get atual() { return atual; },
    // na foto: ouro mais escuro e menos saturado, como o metal real sob o sol
    luzFoto(sim) {
      mats.forEach(m => { m.envMapIntensity = sim ? 0.95 : 1.25; });
      if (sim && atual !== 'ouro-foto') acabamento('ouro-foto');
      if (!sim && atual === 'ouro-foto') acabamento('ouro-velho');
    },
    relevo(sinal) { matF.normalScale.set(sinal, sinal); matV.normalScale.set(sinal, sinal); },
  };
}
