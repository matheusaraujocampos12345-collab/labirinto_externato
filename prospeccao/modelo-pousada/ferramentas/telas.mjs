// Mede as posições da prévia (tela do vídeo, 432 × 768) e tira as telas em alta (390 × 844 × 3).
// Uso: node telas.mjs <url do index.html> <pasta de entrega> <arquivo de medidas.json>
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, entrega, medidasArq] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--lang=pt-BR'] });
const erros = [];

// 1. medidas na tela do vídeo
{
  const p = await (await b.newContext({ viewport: { width: 432, height: 768 }, isMobile: true, hasTouch: true, locale: 'pt-BR' })).newPage();
  p.on('pageerror', (e) => erros.push(e.message));
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForTimeout(1200);
  const m = await p.evaluate(() => {
    const topo = (s) => { const el = document.querySelector(s); return el ? Math.round(el.getBoundingClientRect().top + scrollY) : null; };
    const alt = (s) => { const el = document.querySelector(s); return el ? el.offsetHeight : null; };
    return { vh: innerHeight, doc: document.documentElement.scrollHeight, heroi: topo('[data-heroi]'), heroiAltura: alt('[data-heroi]'), sobre: topo('#sobre'),
      destaques: topo('[data-destaques-secao]'), destaquesAltura: alt('[data-destaques-secao]'), dia: topo('[data-dia]'), diaAltura: alt('[data-dia]'),
      galeria: topo('[data-galeria-secao]'), galeriaAltura: alt('[data-galeria-secao]'), ficha: topo('[data-ficha]'), balao: topo('[data-balao]') };
  });
  fs.writeFileSync(medidasArq, JSON.stringify(m, null, 1));
  console.log('medidas:', JSON.stringify(m));
}

// 2. telas em alta
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'pt-BR' });
const p = await ctx.newPage();
p.on('pageerror', (e) => erros.push(e.message));
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForTimeout(2500);
const ir = (sel, f = 0, d = 0) => p.evaluate(([s, f, d]) => { const el = document.querySelector(s); if (!el) return false; window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + (el.offsetHeight - innerHeight) * f + d, behavior: 'instant' }); return true; }, [sel, f, d]);
const foto = (n) => p.screenshot({ path: `${entrega}/${n}.png` });
await ir('[data-heroi]', 0.8); await p.waitForTimeout(1800); await foto('tela-1-abertura');
await ir('#sobre', 0, -30); await p.waitForTimeout(2200); await foto('tela-2-sobre');
if (await ir('[data-destaques-secao]', 0, 40)) { await p.waitForTimeout(1600); await foto('tela-3-destaques'); }
if (await ir('[data-dia]', 0.62)) { await p.waitForTimeout(1600); await foto('tela-4-dia'); }
if (await ir('[data-galeria-secao]', 0, 300)) { await p.waitForTimeout(1600); await foto('tela-5-galeria'); }
await p.evaluate(() => {
  document.querySelector('[data-contador="criancas"] [data-mais]').click();
  const n = document.querySelector('input[name="nome"]'); n.value = 'Ana'; n.dispatchEvent(new Event('input', { bubbles: true }));
});
await ir('[data-balao]', 0, -520); await p.waitForTimeout(1200); await foto('tela-6-reserva');
await b.close();
if (erros.length) { console.log('ERROS NA PÁGINA:', erros); process.exit(1); }
console.log('telas prontas');
