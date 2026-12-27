// Teste SEM ENVIO da B1034 (engenheiro 27/12, falha 4587). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1034.mjs (W8SRC=outra cópia)
import fs from 'node:fs';
const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8'); const tmp = '/tmp/worker_b1034_' + process.pid + '.mjs';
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
let r = await vai('cadê o link?', DOIS); T('pedido de link: responde como antes', r.n === 1 && /a\.exemplo\/1/.test(r.t) && /a\.exemplo\/2/.test(r.t), r);
r = await vai('Bom dia  não dá pra envia nada pelo link', DOIS); T('caso real: dificuldade com o link vai ao agente', r.n === 0 && r.r === '' && r.c('dific'), r);
for (const t of ['não consigo enviar pelo link', 'não está indo, envia o link']) { r = await vai(t, UM); T('dificuldade: ' + t, r.n === 0, r); }
for (const t of ['não recebi o link', 'Não achei o link', 'manda o link de novo', 'o link?']) { r = await vai(t, UM); T('pedido continua: ' + t, r.n === 1, r); }
r = await vai('cadê o link?', UM, [nota(AG + '⛔ NUVEM/ROBÔ: não anexar na 980000000, não mandar toque do aumento, não cancelar.', 15)]); T('nota "não mandar toque": agente', r.n === 0 && r.c('nota'), r);
r = await vai('cadê o link?', UM, [nota(AG + '⛔ NUVEM: não mandar link', 1)]); T('nota "não mandar link": agente', r.n === 0, r);
r = await vai('quanto vou receber?', UM, [nota(AG + '⛔ NUVEM: não mandar link', 1)]); T('a nota não segura a pergunta do valor', r.n === 1, r);
r = await vai('cadê o link?', UM, [nota(AG + '⛔ NUVEM: não mandar link', 30)]); T('nota de mais de 24 h não segura', r.n === 1, r);
r = await vai('cadê o link?', UM, [nota(AG + '⛔ NUVEM: não mandar link', 5), nota(AG + '⛔ NUVEM: não cancelar', 1)]); T('vale a ordem mais nova', r.n === 1, r);
r = await vai('cadê o link?', UM, [nota('☁️ NUVEM 10:00 — ⛔ NUVEM: não mandar link', 1)]); T('nota da própria nuvem não conta', r.n === 1, r);
r = await vai('cadê o link?', IGUAIS); T('dois aumentos iguais: agente', r.n === 0 && r.c('dobro'), r);
r = await vai('quanto vou receber?', IGUAIS); T('dois aumentos iguais: não soma em dobro', r.n === 0, r);
r = await vai('Bom dia  não dá pra envia nada pelo link', IGUAIS, [], { B1034: '0' }); T('B1034 = 0: como antes', r.n === 1, r);
console.log('teste_b1034: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
