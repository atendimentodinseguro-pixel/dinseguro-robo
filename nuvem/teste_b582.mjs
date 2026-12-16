import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const i = s.indexOf('async function bmApi('); const fim = s.indexOf('\n', i); const src = s.slice(i, fim);
let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; else console.log('FALHOU', m); };
const roda = async (seq, env = {}) => { let k = 0; globalThis.fetch = async () => ({ status: seq[Math.min(k++, seq.length - 1)], json: async () => ({}) }); const _st = globalThis.setTimeout; globalThis.setTimeout = (f) => _st(f, 0); const bmTok = async () => 'x'; const f = eval('(' + src.replace('async function bmApi', 'async function') + ')'); const r = await f(env, 'GET', '/chats/X'); globalThis.setTimeout = _st; return { r, k }; };
{ const { k } = await roda([429, 429, 429, 200]); t(k === 4, '429 em rajada: tenta até 4 vezes no total (' + k + ')'); }
{ const { k } = await roda([429, 200]); t(k === 2, '429 que passa na 2ª: para ali (' + k + ')'); }
{ const { k } = await roda([429, 429, 429, 429], { BM_429: '0' }); t(k === 2, 'BM_429 = 0: como antes, só 1 repetição (' + k + ')'); }
{ const { k } = await roda([401, 401, 200]); t(k === 3, '401 continua igual (' + k + ')'); }
{ const { k } = await roda([200]); t(k === 1, '200 não repete'); }
console.log('teste_b582: ' + ok + '/' + n);
