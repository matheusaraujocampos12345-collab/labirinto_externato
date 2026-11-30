// Vídeo de apresentação do site da MACH (celular, 1080 × 1920, 30 fps, sem som).
// Mostra a abertura, os serviços, os trabalhos, como funciona, a luz do "O que está incluso",
// as dúvidas, o cartão de embarque do pedido e o jatinho escrevendo MACH no céu.
// Uso, da raiz do repositório:
//   node instagram/reels/motor/capturar.mjs instagram/reels/cenas/i24-captura.mjs
// Posições medidas na tela de 432 × 768 (página com 8515 px).
const POS = { servicos: 1536, trabalhos: 2697, como: 4099, luzIni: 4600, luzFim: 5150, duvidas: 5798, form: 6520, cartao: 7080, ceu: 7400 };

const suave = (x) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));
function chaves(t, pts) {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [t0, y0] = pts[i - 1], [t1, y1] = pts[i];
    if (t <= t1) return y0 + (y1 - y0) * suave((t - t0) / (t1 - t0));
  }
  return pts[pts.length - 1][1];
}
const quadro = (s) => Math.round(s * 30);
const T = { duvida: 28.0, nome: [31.2, 31.4, 31.6], empresa: 32.3, tipo: 33.1 };

async function toque(page, sel) {
  await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const d = document.createElement('div');
    d.className = 'toque';
    d.style.left = `${r.left + r.width / 2}px`;
    d.style.top = `${r.top + r.height / 2}px`;
    document.body.append(d);
    setTimeout(() => d.remove(), 700);
  }, sel);
}
const clicar = (page, sel) => page.evaluate((s) => document.querySelector(s)?.click(), sel);
const escrever = (page, sel, txt) => page.evaluate(([s, v]) => {
  const el = document.querySelector(s);
  el.value = v;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}, [sel, txt]);

export default {
  pasta: 'site-mach',
  pagina: 'index.html',
  largura: 432,
  altura: 768,
  escala: 2.5,
  fps: 30,
  duracao: 42,
  aquecer: 60,
  saida: 'instagram/reels/.quadros/i24-site',
  css: `
    .toque { position: fixed; z-index: 999; width: 46px; height: 46px; margin: -23px 0 0 -23px; border-radius: 50%;
      background: rgba(255, 107, 26, .18); box-shadow: 0 0 0 2px rgba(255, 255, 255, .9), 0 6px 16px rgba(0, 0, 0, .4);
      pointer-events: none; animation: toque .65s ease-out forwards; }
    @keyframes toque { 0% { transform: scale(.4); opacity: 0; } 25% { transform: scale(1); opacity: 1; } 100% { transform: scale(1.45); opacity: 0; } }
  `,
  rolagem: (t) => chaves(t, [
    [0, 0], [3.5, 0], [7.5, 768], [9.0, POS.servicos], [11.0, POS.servicos + 380],
    [12.5, POS.trabalhos], [16.0, POS.trabalhos + 640], [17.5, POS.como], [20.5, POS.como + 60],
    [21.5, POS.luzIni], [26.0, POS.luzFim], [27.2, POS.duvidas], [29.8, POS.duvidas],
    [30.8, POS.form], [34.0, POS.form], [35.5, POS.cartao], [37.0, POS.cartao], [38.5, POS.ceu],
  ]),
  async acao({ page, f }) {
    if (f === quadro(T.duvida) - 5) await toque(page, 'details[name="faq"]:nth-of-type(2) summary');
    if (f === quadro(T.duvida)) await clicar(page, 'details[name="faq"]:nth-of-type(2) summary');
    for (let i = 0; i < T.nome.length; i++) if (f === quadro(T.nome[i])) await escrever(page, '#f-nome', 'Ana'.slice(0, i + 1));
    if (f === quadro(T.empresa)) await escrever(page, '#f-empresa', 'Doceria Laço');
    if (f === quadro(T.tipo) - 5) await toque(page, 'label[for="t-cat"]');
    if (f === quadro(T.tipo)) await clicar(page, '#t-cat');
  },
};
