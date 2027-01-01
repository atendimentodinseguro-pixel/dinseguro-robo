// Teste SEM ENVIO da B1484 (engenheiro 01/01, falha 6681). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1484.mjs (W8SRC=outra cópia)
import fs from 'node:fs';
const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8'); const tmp = '/tmp/worker_b1484_' + process.pid + '.mjs';
fs.writeFileSync(tmp, src.replace('export default {', 'const WORKER8 = {') + '\nexport { pronta680 };\n'); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 500)); } };
const CV = 'c'.repeat(24), F = '5511900001500', H = 3600000; const dia = new Date(Date.now() - 3 * H - 24 * H).toISOString().slice(0, 19).replace('T', ' ');
const pp = (prod, v, lk) => ({ stage: 'awaiting_formalization', customer: { name: 'MARIA TESTE' }, proposal: { bank: { name: 'Quali' }, product: { name: prod }, released_amount: v, installment_amount: 40 }, bank_reference: { formalization_link: lk }, dates: { created_at: dia } });
const UM = [pp('Aumento Salarial', 1500, 'https://a.exemplo/1')], DOIS = [...UM, pp('Refin da Port', 1000, 'https://a.exemplo/2')], IGUAIS = [...DOIS, pp('Aumento Salarial', 1500, 'https://a.exemplo/3')];
const nota = (tx, h, x) => Object.assign({ autor: 'comentario', createdAt: new Date(Date.now() - h * H).toISOString(), mensagem: { type: 'text', mensagem: tx } }, x || {}); const AG = '🧑‍💻 AGENTE NUVEM 18:18 — retorno feito.\n';
const vai = async (txt, props, ms = [], envX) => { const KV = new Map([['cpf_f_' + F.slice(-11), '11111111111']]), sai = [], cnt = [];
  globalThis.fetch = async u => new Response(JSON.stringify(/\/messages/.test(String(u)) ? { messages: ms } : /\/proposals/.test(String(u)) ? { data: props } : {}), { status: 200 });
  const env = Object.assign({ NC_TOKEN: 'n', ZR_API_KEY: 'k', KV: { async get(k) { return KV.has(k) ? KV.get(k) : null; }, async put(k, v) { KV.set(k, String(v)); }, async delete() {} }, DB: { prepare(q) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { return /\bkv\b/.test(q) && KV.has(a[0]) ? { v: KV.get(a[0]), exp: 9e15 } : null; }, async all() { return { results: [] }; }, async run() { if (/\bcnt\b/.test(q)) cnt.push(a.join()); return { meta: { changes: 1 } }; } }; return o; } } }, envX || {});
  const r = await W.pronta680(env, { fone: F, conv: CV, sid: 's', txt, manda: async t => { sai.push(t); return true; } }); return { r, n: sai.length, t: sai[0] || '', c: k => cnt.some(x => x.includes('b1034_' + k)) }; };
const TR = '⛔ NUVEM: não mandar link nem cobrar a assinatura da 120000000 · não digitar a troca. NÃO fechar.'; let r;
r = await vai('Se tiver uns 70 de margem libera quanto', UM, [nota(AG + TR, 0.1)]); T('caso real: agente', r.n === 0 && r.r === '', r);
r = await vai('Se tiver uns 70 de margem libera quanto', UM); T('suposição sobre margem, sem nota: agente', r.n === 0 && r.c('supoe'), r);
r = await vai('quanto libera?', UM, [nota(AG + TR, 1)]); T('valor com a trava da assinatura: agente', r.n === 0 && r.c('cobra'), r);
for (const t of ['não cobrar assinatura', 'não cobrar a assinatura', 'não pedir a assinatura']) { r = await vai('quanto libera?', UM, [nota(AG + '⛔ NUVEM: ' + t, 1)]); T('trava: ' + t, r.n === 0, r); }
r = await vai('quanto libera?', UM); T('sem nota: responde como antes', r.n === 1 && /1\.500,00/.test(r.t), r);
r = await vai('se eu assinar hoje, quanto vou receber?', UM); T('se eu assinar: responde', r.n === 1, r);
r = await vai('quanto libera?', UM, [nota(AG + '⛔ NUVEM: não mandar link', 1)]); T('só trava de link não segura o valor (B1034)', r.n === 1, r);
r = await vai('quanto libera?', UM, [nota(AG + TR, 30)]); T('trava de mais de 24 h não segura', r.n === 1, r);
r = await vai('quanto libera?', UM, [nota(AG + TR, 5), nota(AG + '⛔ NUVEM: não cancelar', 1)]); T('vale a ordem mais nova', r.n === 1, r);
r = await vai('qual a parcela?', UM, [nota(AG + TR, 1)]); T('parcela não pede assinatura: responde', r.n === 1 && !/assinatura/.test(r.t), r);
r = await vai('Se tiver uns 70 de margem libera quanto', UM, [nota(AG + TR, 0.1)], { B1484: '0' }); T('B1484 = 0: como antes', r.n === 1, r);
console.log('teste_b1484: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
