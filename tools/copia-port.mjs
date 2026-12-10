// Copia nuvem/port.js para dentro do nuvem/worker.js (entre as marcas PORT-INICIO e PORT-FIM). Uso: node tools/copia-port.mjs
import fs from 'node:fs';
const P = new URL('../nuvem/port.js', import.meta.url).pathname, W = new URL('../nuvem/worker.js', import.meta.url).pathname;
const s = fs.readFileSync(P, 'utf8'), corpo = s.slice(0, s.lastIndexOf("if (typeof module !== 'undefined') module.exports")); let t = fs.readFileSync(W, 'utf8');
const i = t.indexOf('/* PORT-INICIO'), j = t.indexOf('/* PORT-FIM */'); if (i < 0 || j < i) throw new Error('marcas PORT-INICIO / PORT-FIM não encontradas no worker.js');
t = t.slice(0, t.indexOf('\n', i) + 1) + corpo + t.slice(j); fs.writeFileSync(W, t); console.log('copiado:', corpo.split('\n').length - 1, 'linhas');
