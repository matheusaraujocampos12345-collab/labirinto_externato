// Abre camadas.html no Chromium, desenha as camadas da medalha e salva cada uma como PNG.
// Uso: node conceitos/cunho/ferramentas/camadas.mjs <pasta-de-saida>
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = require('/opt/node-tools/node_modules/playwright'); }
const { chromium } = playwright;
const aqui = path.dirname(fileURLToPath(import.meta.url));
const saida = process.argv[2] || path.join(aqui, 'camadas');
mkdirSync(saida, { recursive: true });

const nav = await chromium.launch();
const pag = await nav.newPage();
await pag.goto('file://' + path.join(aqui, 'camadas.html'));
const out = await pag.evaluate(() => window.gerar());
for (const [nome, url] of Object.entries(out)) {
  writeFileSync(path.join(saida, nome + '.png'), Buffer.from(url.split(',')[1], 'base64'));
}
await nav.close();
console.log(Object.keys(out).length, 'camadas em', saida);
