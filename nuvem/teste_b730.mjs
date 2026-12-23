// Teste do B730 (cliente com 2 conversas abertas no Zap → vale a conversa onde ele escreveu por último). uso: node --no-warnings nuvem/teste_b730.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const i = src.indexOf('async function nvConv(env, fone)'), j = src.indexOf('/* B730', i); const fn = src.slice(i, j);
const agora = Date.now(); let resp = {};
const zrGet = async (env, u) => { if (/chatId/.test(u)) return { j: resp.lista }; const id = u.split('/')[4]; return { j: { messages: resp.msgs[id] || [] } }; };
const nvConv = new Function('zrGet', 'tCli722', 'sid815', fn + '; return nvConv;')(zrGet, undefined, async (env, c) => c);   // B815: a busca passa a completar o departamento; aqui só se testa a escolha da conversa
const A = { _id: 'aaa', status: 'waiting' }, B = { _id: 'bbb', status: 'open' };
resp = { lista: { conversations: [A, B] }, msgs: { aaa: [{ autor: 'atendente', createdAt: new Date(agora - 60000).toISOString() }], bbb: [{ autor: 'usuario', createdAt: new Date(agora - 3 * 3600000).toISOString() }] } };
T('2 abertas → a que tem mensagem do cliente', (await nvConv({}, '5500999990000'))._id === 'bbb');
resp.msgs.aaa.push({ autor: 'usuario', createdAt: new Date(agora - 600000).toISOString() }); T('o cliente escreveu por último na outra → ela', (await nvConv({}, '5500999990000'))._id === 'aaa');
resp = { lista: { conversations: [A, Object.assign({}, B, { isFechado: true })] }, msgs: { aaa: [], bbb: [{ autor: 'usuario', createdAt: new Date(agora).toISOString() }] } }; T('fechada não conta', (await nvConv({}, '5500999990000'))._id === 'aaa');
resp = { lista: { conversation: B }, msgs: {} }; T('uma só → igual a antes', (await nvConv({}, '5500999990000'))._id === 'bbb');
resp = { lista: { conversations: [A, B] }, msgs: { bbb: [{ autor: 'usuario', createdAt: new Date(agora).toISOString() }] } }; T('NVCONV_MELHOR = 0 → a 1ª como antes', (await nvConv({ NVCONV_MELHOR: '0' }, '5500999990000'))._id === 'aaa');
resp = { lista: {}, msgs: {} }; T('sem conversa → null', (await nvConv({}, '5500999990000')) === null);
console.log(`B730: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
