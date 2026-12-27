// Teste do B768 (exportação do histórico do Botmaker, só leitura, chave temporária). uso: TZ=UTC node --no-warnings nuvem/teste_b768.mjs
import fs from 'node:fs';
import crypto from 'node:crypto';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const i = src.indexOf("if (url.pathname.startsWith('/bm_exp/'))"); const f = src.indexOf("if (!seg || !url.pathname.endsWith('/' + seg))", i);
T('o trecho está no worker, antes da conferência do caminho', i > 0 && f > i);
const bloco = src.slice(i, f);
const hash = (bloco.match(/h768 !== '([0-9a-f]{64})'/) || [])[1] || '';
T('só o hash da chave está no código', hash.length === 64);
// chave de teste: troca o hash do código pelo hash de uma chave conhecida só deste teste
const K = 'a'.repeat(64); const HK = crypto.createHash('sha256').update(K).digest('hex');
const corpo = bloco.replace(hash, HK);
const roda = async (caminho, { metodo = 'GET', env = {}, agora = Date.UTC(2026, 11, 23, 12) } = {}) => {   // relógio fixo dentro do prazo: a rota se fecha sozinha em 27/12/2026 00:00 e o teste usava a hora de verdade
  const chamadas = []; const bmApi = async (e, m, p) => { chamadas.push([m, p]); return { http: 200, j: { items: [{ id: 'x' }], nextPage: null } }; };
  const json = (o, s) => ({ status: s || 200, corpo: o });
  const Resp = function (t, o) { return { status: (o || {}).status || 200, corpo: t }; };
  const D = agora ? Object.assign(function () {}, { now: () => agora, UTC: Date.UTC }) : Date;
  const fn = new Function('url', 'req', 'env', 'json', 'bmApi', 'Response', 'Date', 'crypto', 'TextEncoder', 'return (async () => { ' + corpo + ' return { status: 0, corpo: "passou adiante" }; })()');
  const r = await fn(new URL('https://x.dev' + caminho), { method: metodo }, env, json, bmApi, Resp, D, globalThis.crypto, TextEncoder);
  return { r, chamadas };
};
const P = encodeURIComponent('/messages?from=2026-12-02T00:00:00.000Z&to=2026-12-03T00:00:00.000Z&long-term-search=true');
let x = await roda('/bm_exp/' + K + '?p=' + P);
T('chave certa + /messages → chama o Botmaker com GET', x.r.status === 200 && x.chamadas.length === 1 && x.chamadas[0][0] === 'GET' && x.chamadas[0][1].startsWith('/messages?from=2026-12-02'));
T('devolve http e os itens', x.r.corpo.http === 200 && x.r.corpo.j.items.length === 1);
x = await roda('/bm_exp/' + K + '?p=' + encodeURIComponent('/chats/ABC123'));
T('/chats/<id> liberado', x.r.status === 200 && x.chamadas.length === 1);
x = await roda('/bm_exp/' + 'b'.repeat(64) + '?p=' + P);
T('chave errada → 404 e não chama o Botmaker', x.r.status === 404 && x.chamadas.length === 0);
x = await roda('/bm_exp/curta?p=' + P);
T('chave curta → 404', x.r.status === 404 && x.chamadas.length === 0);
x = await roda('/bm_exp/' + K + '?p=' + encodeURIComponent('/chats-actions/send-messages'));
T('envio de mensagem NÃO liberado', x.r.status === 400 && x.chamadas.length === 0);
x = await roda('/bm_exp/' + K + '?p=' + encodeURIComponent('/intents'));
T('outros caminhos NÃO liberados', x.r.status === 400 && x.chamadas.length === 0);
x = await roda('/bm_exp/' + K + '?p=' + P, { metodo: 'POST' });
T('POST recusado', x.r.status === 400 && x.chamadas.length === 0);
x = await roda('/bm_exp/' + K + '?p=' + P, { env: { BM_EXP: '0' } });
T('BM_EXP = 0 desliga', x.r.status === 404 && x.chamadas.length === 0);
x = await roda('/bm_exp/' + K + '?p=' + P, { agora: Date.UTC(2026, 11, 27, 4) });
T('depois de 27/12/2026 a rota se fecha sozinha', x.r.status === 404 && x.chamadas.length === 0);
x = await roda('/bm_exp/' + K + '?p=' + P, { agora: Date.UTC(2026, 11, 23, 12) });
T('antes do prazo funciona', x.r.status === 200);
x = await roda('/zr/qualquer');
T('outras rotas passam adiante sem mudança', x.r.corpo === 'passou adiante' && x.chamadas.length === 0);
try { new Function(src.replace('export default {', 'const W8={')); T('sintaxe do worker inteiro', true); } catch (e) { T('sintaxe do worker inteiro: ' + e.message, false); }
console.log(`B768: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
