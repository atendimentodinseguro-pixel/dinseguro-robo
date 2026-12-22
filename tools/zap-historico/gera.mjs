// gera página + PDF de cada cliente (teste no Node; a rodada de verdade é na aba, com as imagens)
import fs from 'fs'; import zlib from 'zlib'; import path from 'path';
const [,, entrada, saida, lim] = process.argv;
globalThis.window = globalThis; globalThis.BMG_AG = Object.fromEntries((process.env.ATENDENTES || '').split(',').filter(Boolean).map(a => [a.trim(), a.trim()])); globalThis.BMG_ORIGEM = 'Zap Responder';
new Function(fs.readFileSync(new URL('./zmg.js', import.meta.url), 'utf8'))();
const B = globalThis.BMG; const d = JSON.parse(zlib.gunzipSync(fs.readFileSync(entrada)).toString('utf8'));
fs.mkdirSync(path.join(saida, 'conversas-html'), { recursive: true }); fs.mkdirSync(path.join(saida, 'conversas-pdf'), { recursive: true });
const usados = new Set(); let pags = 0, n = 0, maior = 0; const t0 = Date.now(); const lista = [];
for (const c of d.convs.slice(0, lim ? +lim : undefined)) {
  let base = B.arq(c.nome, c.tel), arq = base, k = 2; while (usados.has(arq.toLowerCase())) arq = base + ' (' + (k++) + ')'; usados.add(arq.toLowerCase()); c.arq = arq; c.img = {};
  fs.writeFileSync(path.join(saida, 'conversas-html', arq + '.html'), B.html(c)); const p = B.pdf(c); fs.writeFileSync(path.join(saida, 'conversas-pdf', arq + '.pdf'), p.bytes); pags += p.paginas; maior = Math.max(maior, p.paginas); n++;
  lista.push({ arq, n: c.msgs.length, pags: p.paginas, mid: Object.keys(c.midia).length, sess: c.sessoes });
}
fs.writeFileSync(path.join(saida, 'lista-teste.json'), JSON.stringify(lista));
console.log('clientes', n, 'páginas', pags, 'maior', maior, 'ms', Date.now() - t0);
