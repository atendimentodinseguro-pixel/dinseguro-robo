// Teste SEM ENVIO da B1340 (engenheiro 30/12): New Corban sem resposta não vira "sem proposta". Código REAL da nuvem; nomes e números inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1340.mjs (W8SRC=outra cópia do worker)
import fs from 'node:fs'; import os from 'node:os';
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WK = {'); const ARQ = os.tmpdir() + '/w_b1340_' + process.pid + '.mjs'; fs.writeFileSync(ARQ, SRC + '\nexport { semmVivo };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
const st0 = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => st0(f, Math.min(ms, 1), ...a);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i)); } };
let R = [], n = 0; globalThis.fetch = async u => { if (!/proposals\?search/.test(String(u))) return new Response('{}', { status: 200 }); const r = R[Math.min(n++, R.length - 1)]; if (r === 'cai') throw new Error('rede'); return new Response(JSON.stringify(typeof r === 'number' ? {} : { data: r }), { status: typeof r === 'number' ? r : 200, headers: { 'content-type': 'application/json' } }); };
const hoje = new Date().toISOString().slice(0, 19).replace('T', ' '), P = [{ stage: 'in_progress', customer: { cpf: '52998224725' }, bank_reference: { proposal_number: '125000001' }, dates: { created_at: hoje } }];
const env = o => Object.assign({ NC_TOKEN: 'x', KV: { async get() { return null; }, async put() {}, async delete() {} } }, o || {}), roda = async (r, o) => { R = r; n = 0; return W.semmVivo(env(o), '5511900000001', '52998224725'); };
T('proposta viva segura', /125000001/.test(await roda([P])) && n === 1); T('sem proposta: segue', (await roda([[]])) === '' && n === 1);
let v = await roda([429, P]); T('429 e depois responde: acha a proposta', /125000001/.test(v) && n === 2, v); v = await roda(['cai', 500, []]); T('duas falhas e depois vazio: segue', v === '' && n === 3, v);
v = await roda([429]); T('429 três vezes: não manda o sem margem', /NÃO CONFIRMADO/.test(v) && /429/.test(v) && n === 3, v); v = await roda(['cai']); T('rede caída: idem', /NÃO CONFIRMADO/.test(v), v);
v = await roda([429], { B1340: '0' }); T('desligada: como antes', v === '' && n === 1, v); v = await roda([429], { NC_TOKEN: '' }); T('sem token: como antes', v === '' && n === 0, v);
console.log('teste_b1340: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
