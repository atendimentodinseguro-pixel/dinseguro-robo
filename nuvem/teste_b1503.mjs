// Teste SEM ENVIO da B1503 (engenheiro 01/01): no 429, a conferência do sem margem espera o tempo que o New Corban pede. Código REAL da nuvem; nomes e números inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1503.mjs (W8SRC=outra cópia do worker)
import fs from 'node:fs'; import os from 'node:os';
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WK = {'); const ARQ = os.tmpdir() + '/w_b1503_' + process.pid + '.mjs'; fs.writeFileSync(ARQ, SRC + '\nexport { semmVivo };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let rel = 0, esp = []; const st0 = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => { esp.push(ms); rel += ms; return st0(f, 0, ...a); };
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i)); } };
// New Corban de mentira: 429 até "livre" ms do relógio falso
let livre = 0, cab = {}, corpo = {}, L = [], outro = 0, n = 0;
globalThis.fetch = async u => { if (!/proposals\?search/.test(String(u))) return new Response('{}', { status: 200 }); n++; const preso = rel < livre; return new Response(JSON.stringify(preso ? corpo : { data: L }), { status: preso ? (outro || 429) : 200, headers: preso ? cab : {} }); };
const P = [{ stage: 'in_progress', customer: { cpf: '52998224725' }, bank_reference: { proposal_number: '125000001' }, dates: { created_at: new Date().toISOString().slice(0, 19).replace('T', ' ') } }];
const roda = async (o, e) => { rel = 0; esp = []; n = 0; livre = o.livre || 0; cab = o.cab || {}; corpo = o.corpo || {}; L = o.L || []; outro = o.outro || 0; const v = await W.semmVivo(Object.assign({ NC_TOKEN: 'x', KV: { async get() { return null; }, async put() {}, async delete() {} } }, e || {}), '5511900000001', '52998224725'); return { v, n, esp }; };
let r = await roda({ livre: 20000, cab: { 'retry-after': '20' } }); T('pausa de 20 s: espera e libera o sem margem', r.v === '' && r.n === 2 && r.esp[0] === 21000, r);
r = await roda({ livre: 20000, cab: { 'retry-after': '20' }, L: P }); T('pausa de 20 s com proposta viva: segura', /125000001/.test(r.v), r);
r = await roda({ livre: 10000, corpo: { retry_after_seconds: 10 } }); T('tempo só no corpo', r.v === '' && r.esp[0] === 11000, r);
r = await roda({ livre: 15000 }); T('sem tempo informado: 15 s + 1', r.v === '' && r.esp[0] === 16000, r);
r = await roda({ livre: 9e9, cab: { 'retry-after': '3600' } }); T('pausa longa: teto de 30 s, 3 leituras, não manda o sem margem', /NÃO CONFIRMADO/.test(r.v) && r.n === 3 && r.esp.join() === '30000,30000', r);
r = await roda({ livre: 9e9, outro: 500 }); T('erro 500: tempos de antes', /NÃO CONFIRMADO/.test(r.v) && r.esp.join() === '1500,3000', r);
r = await roda({ L: P }); T('responde na hora: sem espera', /125000001/.test(r.v) && r.n === 1 && !r.esp.length, r);
r = await roda({ livre: 20000, cab: { 'retry-after': '20' } }, { B1503: '0' }); T('desligada: como antes', /NÃO CONFIRMADO/.test(r.v) && r.esp.join() === '1500,3000', r);
console.log('teste_b1503: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
