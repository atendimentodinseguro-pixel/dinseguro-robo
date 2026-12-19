// Teste do ANZR_ACHA: achar o contato do Zap pelo telefone antes de criar. Telefones INVENTADOS.
import fs from 'node:fs';
const nomes = ['zrGet', 'kvGet1438', 'kvPut1438', 'log', 'nvConv'];
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') +
  '\nexport { zrAchaContato, zrAnuncioContato };\nexport function __stub(n, f) { switch (n) {' + nomes.map(n => `case '${n}': ${n} = f; break;`).join(' ') + '} }\n';
const tmp = new URL('./.tmp_anzr_acha.mjs', import.meta.url).pathname; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x !== undefined ? JSON.stringify(x) : ''); } };
let KV = {}, LOGS = [], Q = [], RESP = () => ({ http: 404, j: null });
W.__stub('kvGet1438', async (e, k) => KV[k] || null); W.__stub('kvPut1438', async (e, k, v) => { KV[k] = v; }); W.__stub('log', async (e, k, t) => { LOGS.push(t); });
W.__stub('zrGet', async (e, q) => { Q.push(q); return RESP(q); });
const ID = 'aaaaaaaaaaaaaaaaaaaaaaaa';
// 1) busca ?search= com o fim de 8 dígitos acha o contato salvo sem o 9
RESP = q => /search=85303040$/.test(q) ? { http: 200, j: { contacts: [{ _id: 'bbbbbbbbbbbbbbbbbbbbbbbb', phones: ['558199999999'] }, { _id: ID, phones: ['558185303040'] }] } } : { http: 200, j: { contacts: [] } };
T('acha pelo fim de 8 dígitos (contato salvo sem o 9)', (await W.zrAchaContato({}, '5581985303040')) === ID, Q);
T('log da busca 1 vez por formato por dia', LOGS.filter(l => /ANZR_ACHA: busca de contato search/.test(l)).length === 1, LOGS);
// 2) formato {items:[{id, phones:[{phone}]}]} e ?phone=
Q = []; RESP = q => /phone=/.test(q) ? { http: 200, j: { items: [{ id: ID, phones: [{ phone: '5521959053270' }] }] } } : { http: 400, j: { error: true } };
T('acha pelo ?phone= com phones [{phone}]', (await W.zrAchaContato({}, '5521959053270')) === ID, Q);
// 3) nada parecido → '' (não pega contato de outro telefone)
RESP = () => ({ http: 200, j: { contacts: [{ _id: ID, phones: ['5511999999999'] }] } });
T('não pega contato de outro telefone', (await W.zrAchaContato({}, '5521959053270')) === '');
// 4) zrAnuncioContato: sem conversa → acha o contato e faz o PUT (não tenta criar)
W.__stub('nvConv', async () => null); const CHAM = [];
globalThis.fetch = async (u, o) => { CHAM.push((o && o.method || 'GET') + ' ' + String(u).replace(/^https?:\/\/[^/]+/, '')); return { ok: true, status: 200, json: async () => ({}), text: async () => '' }; };
RESP = q => /search=/.test(q) && /85303040/.test(q) ? { http: 200, j: { contacts: [{ _id: ID, phones: ['558185303040'] }] } } : /\/v2\/contacts\/aaaa/.test(q) ? { http: 200, j: { contact: { _id: ID, additionalFields: {} } } } : { http: 200, j: { contacts: [] } };
const r = await W.zrAnuncioContato({ ZR_API_KEY: 'x' }, '5581985303040', '120252692689060060');
T('contato achado → PUT do anúncio, sem POST', r === '200' && CHAM.some(c => /^PUT \/v2\/contacts\/aaaa/.test(c)) && !CHAM.some(c => /^POST/.test(c)), { r, CHAM });
// 5) ANZR_ACHA=0 volta ao jeito antigo (cria)
CHAM.length = 0; await W.zrAnuncioContato({ ZR_API_KEY: 'x', ANZR_ACHA: '0' }, '5581985303040', '1'); T('ANZR_ACHA=0 desliga a busca', CHAM.some(c => /^POST \/v2\/contacts/.test(c)), CHAM);
// 6) ANZR_EXISTE: POST 400 'Contact already exists' e a 2ª busca acha → PUT, sem 2º POST
{ let busca = 0; CHAM.length = 0; LOGS = [];
  RESP = q => /search=|phone=/.test(q) ? (busca++ >= 5 ? { http: 200, j: { contacts: [{ _id: ID, phones: ['558185303040'] }] } } : { http: 200, j: { contacts: [] } }) : /\/v2\/contacts\/aaaa/.test(q) ? { http: 200, j: { contact: { _id: ID, additionalFields: {} } } } : { http: 404, j: null };
  globalThis.fetch = async (u, o) => { const m = (o && o.method || 'GET'); CHAM.push(m + ' ' + String(u).replace(/^https?:\/\/[^/]+/, '')); if (m === 'POST') return { ok: false, status: 400, json: async () => ({}), text: async () => '{"error":true,"statusCode":400,"message":"Contact already exists","errorCode":3}' }; return { ok: true, status: 200, json: async () => ({}), text: async () => '' }; };
  const r6 = await W.zrAnuncioContato({ ZR_API_KEY: 'x' }, '5581985303040', '9');
  T('já existe + 2ª busca acha → PUT, um POST só', r6 === '200' && CHAM.filter(c => /^POST/.test(c)).length === 1 && CHAM.some(c => /^PUT \/v2\/contacts\/aaaa/.test(c)), { r6, CHAM });
// 7) já existe e a busca não acha → 'já existe', sem 2º POST e sem linha de falha
  CHAM.length = 0; LOGS = []; RESP = q => ({ http: 200, j: { contacts: [] } });
  const r7 = await W.zrAnuncioContato({ ZR_API_KEY: 'x' }, '5581985303040', '9');
  T('já existe + não acha → já existe, sem 2º POST', r7 === 'já existe' && CHAM.filter(c => /^POST/.test(c)).length === 1, { r7, CHAM });
  T('linha do log não vira falha', LOGS.some(l => /ANZR_EXISTE/.test(l)) && !LOGS.some(l => /ANZR_EXISTE/.test(l) && /n[ãa]o consegui|HTTP [45]\d\d|falhou/i.test(l)), LOGS);
// 8) ANZR_EXISTE=0 → jeito antigo (2º POST)
  CHAM.length = 0; await W.zrAnuncioContato({ ZR_API_KEY: 'x', ANZR_EXISTE: '0' }, '5581985303040', '9'); T('ANZR_EXISTE=0 desliga', CHAM.filter(c => /^POST/.test(c)).length === 2, CHAM); }
console.log('ANZR_ACHA:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
