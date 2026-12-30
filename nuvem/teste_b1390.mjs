// Teste SEM ENVIO da B1390 (engenheiro 30/12, falha 6281): FACTA digitada como poupança e o New Corban trocou sozinho para corrente → não redigita. Código REAL, internet de mentira; dados inventados.
// uso: node --no-warnings nuvem/teste_b1390.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import os from 'node:os';
let SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const troca = (a, b) => { if (SRC.split(a).length !== 2) throw new Error('molde: ' + a); SRC = SRC.replace(a, () => b); };
troca('export default {', 'const WK = {'); troca('async function f2Digita(', 'async function f2Digita(env, P) { globalThis.DG.push(JSON.parse(JSON.stringify(P))); }\nasync function velhoDigita('); troca('async function f2Troca(', 'async function f2Troca(env, P, a, b) { P.st = b; return true; }\nasync function velhoTroca(');
const ARQ = os.tmpdir() + '/w_b1390_' + process.pid + '.mjs'; fs.writeFileSync(ARQ, SRC + '\nexport { f2Ajusta, f2AjusteLe };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 500)); } };
let PROP, OBS, CAI = 0; const J = j => new Response(JSON.stringify(j), { status: 200, headers: { 'content-type': 'application/json' } });
globalThis.fetch = async u => { u = String(u); if (/\/observations/.test(u)) { if (CAI) throw new Error('fora'); return J({ data: OBS }); } if (/\/proposals\?/.test(u)) return J({ data: [PROP], meta: {} }); if (/\/proposals\/\d+/.test(u)) return J({ data: PROP }); return J({}); };
const env0 = o => Object.assign({ NC_TOKEN: 'n', KV: { async get() { return null; }, async put() {}, async delete() {}, async list() { return { keys: [] }; } }, DB: { prepare() { const q = { bind() { return q; }, async first() { return null; }, async run() { return { meta: { changes: 1 } }; }, async all() { return { results: [] }; } }; return q; }, async batch() { return []; } } }, o || {});
const obs = (o = {}) => [Object.assign({ source: 'Alteracao', author: null, text: "<strong>Alteração de Proposta:</strong>\n- <strong>Valor Liberado</strong>, de <strong> R$ 10,02</strong> para <strong> R$ 10,01 </strong>.\n- <strong>Tipo de Liberação</strong>, de <strong>'CONTA_POUPANCA'</strong> para <strong>'CONTA_CORRENTE' </strong>." }, o)];
const roda = async (cmd, o = {}, env = {}) => { globalThis.DG = []; CAI = o.cai || 0; OBS = o.obs || obs(); PROP = { id: 77, stage: 'awaiting_formalization', dates: {}, customer: { cpf: '11144477735' }, bank_reference: { proposal_number: '125000001', bank_status: 'PENDENTE FORMALIZACAO' }, proposal: { bank: { name: o.banco || 'FACTA' } }, payment: { type: o.tipo || 'CONTA_CORRENTE', bank_code: 104, branch: '0031', account: '700001234', account_digit: '0' } };
  const r = await W.f2Ajusta(env0(env), { st: 'link', fone: '5511900005912', cpf: '11144477735', banco: o.banco || 'FACTA', lib: '10.000,00', parc: '200,00', proposta: '125000001', propNc: 77, ficha: { beneficio: '1' } }, W.f2AjusteLe('conta=' + cmd), 'agente'); return { r: String(r), dg: globalThis.DG.length }; };
const C = '104 0031 700001234-0 poupança';
let x = await roda(C); T('caso real: não redigita e explica', x.dg === 0 && /JÁ foi digitada nessa conta como POUPANÇA/.test(x.r), x);
x = await roda(C, {}, { B1390: '0' }); T('desligada: redigita, como antes', x.dg === 1 && x.r === '', x);
x = await roda(C, { obs: [] }); T('sem a troca automática nas observações: redigita', x.dg === 1, x);
x = await roda(C, { obs: obs({ author: { id: 1, name: 'Gente' } }) }); T('quem trocou foi gente: redigita', x.dg === 1, x);
x = await roda(C, { cai: 1 }); T('sem leitura das observações: redigita', x.dg === 1, x);
x = await roda('104 0031 700009999-0 poupança'); T('outra conta: redigita', x.dg === 1, x);
x = await roda(C, { banco: 'QUALIBANK' }); T('outro banco: redigita', x.dg === 1, x);
x = await roda('104 0031 700001234-0'); T('sem dizer o tipo: "é a MESMA", como antes', x.dg === 0 && /é a MESMA/.test(x.r), x);
x = await roda('104 0031 700001234-0 corrente', { tipo: 'CONTA_POUPANCA' }); T('poupança → corrente: redigita (B1240)', x.dg === 1, x);
console.log('teste_b1390: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
