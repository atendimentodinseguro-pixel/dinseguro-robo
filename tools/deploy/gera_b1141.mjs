// gera a B1141 (prazo do CLT e do FGTS no pedido de dados: 60 minutos, não 24 horas) · uso: node tools/deploy/gera_b1141.mjs
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };
t(String.raw`✅ O valor será creditado em sua conta em até 24 horas!',`, String.raw`✅ O valor será creditado em sua conta em até ' + (String((((typeof ENV892 === 'undefined' ? null : ENV892) || {}).B1141) || '1') === '0' ? '24 horas' : '60 minutos') + '!',   /* B1141 (Stefany 28/12 10:20: 'O prazo nosso de liberação CLT é 60 minutos […] CLT, FGTS, a aprovação é muito rápida mesmo'): o pedido de dados do CLT dizia 'em até 24 horas'; um cliente reclamou do prazo e o agente defendeu as 24 horas. B1141 = 0 volta ao texto antigo */`);
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1141.json', import.meta.url).pathname, JSON.stringify(H)); console.log('trechos: ' + H.length + ' · tamanho ' + s.length);
