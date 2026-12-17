// Teste do B619 (aviso neutro do refin que falhou: só 8h–21h e nunca em teste). uso: node --no-warnings nuvem/teste_b619.mjs
import fs from 'node:fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const i = s.indexOf('B619 (Stefany'); const cond = s.slice(s.lastIndexOf("else if (job.estado === 'erro'", i), i);
T('condição achada', cond.length > 50 && cond.length < 1500);
const ex = cond.slice(cond.indexOf('!(String(env.REFIN_AVISO_HORA'), cond.lastIndexOf(') {'));
const f = new Function('env', 'job', 'horaBR', 'dig24', 'return ' + ex + ';');
const d24 = () => true;
T('01h, pedido real → não avisa', !f({}, {}, () => 1, d24));
T('10h, pedido real → avisa', !!f({}, {}, () => 10, d24));
T('10h, TESTE → não avisa', !f({}, { teste: 1 }, () => 10, d24));
T('REFIN_AVISO_HORA=0, 01h → como antes (avisa com DIG_24H)', !!f({ REFIN_AVISO_HORA: '0' }, {}, () => 1, d24));
{ const j = s.indexOf('B619: o aviso de recusa'); const c2 = s.slice(s.lastIndexOf("else if (job.estado === 'erro' && !job.avisouRecusa", j), j); const e2 = c2.slice(c2.indexOf("!(String(env.REFIN_AVISO_HORA"), c2.lastIndexOf(') {')); const g = new Function('env', 'job', 'horaBR', 'return ' + e2 + ';');
  T('recusa 01h → não avisa', !g({}, {}, () => 1)); T('recusa 10h → avisa', !!g({}, {}, () => 10)); T('recusa teste → não avisa', !g({}, { teste: 1 }, () => 10)); T('recusa REFIN_AVISO_HORA=0 → como antes', !!g({ REFIN_AVISO_HORA: '0' }, {}, () => 1)); }
console.log('B619:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
