// Série · EP. 02: gravação do site de exemplo "Chapa Viva" no celular (1080 × 1920, 30 fps, 21 s).
// Uso, da raiz do repositório:
//   node instagram/reels/motor/capturar.mjs instagram/reels/serie/ep02/captura.mjs
// Posições medidas na tela de 432 × 768: pedido 957, mesa 1789 (fixa até 2864), entrega 3632, trajeto 3892, fim 4325.
const suave = (x) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));
function chaves(t, pts) {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [t0, y0] = pts[i - 1], [t1, y1] = pts[i];
    if (t <= t1) return y0 + (y1 - y0) * suave((t - t0) / (t1 - t0));
  }
  return pts[pts.length - 1][1];
}

export default {
  pasta: 'instagram/reels/serie/ep02/site',
  largura: 432,
  altura: 768,
  escala: 2.5,
  fps: 30,
  duracao: 21,
  aquecer: 60,
  saida: 'instagram/reels/.quadros/s01-ep02-site',
  rolagem: (t) => chaves(t, [
    [0, 0], [2.2, 0], [3.0, 190], [3.6, 190], [4.8, 880], [6.0, 1010], [6.6, 1010],
    [7.8, 1789], [11.4, 2691], [12.2, 2691],
    [13.4, 3490], [13.8, 3490], [18.0, 4080], [18.4, 4080], [19.6, 4325],
  ]),
};
