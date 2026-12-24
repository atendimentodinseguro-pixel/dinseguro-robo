// Teste da B871: a cura do anúncio (ANZR_CURA) usa o id do contato guardado (zrcid_<telefone>) antes da busca e de criar.
// Telefones e ids INVENTADOS. uso: node --no-warnings nuvem/teste_b871.mjs
import fs from 'node:fs';
const nomes = ['zrGet', 'log', 'nvConv', 'avisaNtfy', 'zrAchaContato'];
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') +
  '\nexport { zrAnuncioContato, cidGaveta871, anzrCura, ZR_ANUNCIO_CAMPO };\nexport function __stub(n, f) { switch (n) {' + nomes.map(n => `case '${n}': ${n} = f; break;`).join(' ') + '} }\n';
const tmp = new URL('./.tmp_b871.mjs', import.meta.url).pathname; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x !== undefined ? JSON.stringify(x) : ''); } };
const CAMPO = W.ZR_ANUNCIO_CAMPO, AD = '120200000000000871';
const ID = 'aaaaaaaaaaaaaaaaaaaaaaaa', ID2 = 'bbbbbbbbbbbbbbbbbbbbbbbb';
const F9 = '5531900000871', SEM9 = '553100000871';   // o mesmo telefone com e sem o 9
// D1 de mentira: kv, cnt e a tabela anuncio (para a cura)
let KV = {}, CNT = {}, AN = [], LIDAS = [], LOGS = [], AVISOS = [], CHAM = [], GETS = [], BUSCAS = 0;
const DB = { prepare(sql) { let b = []; const o = {
  bind(...a) { b = a; return o; },
  async first() { if (/SELECT v FROM kv WHERE k = \?1/.test(sql)) { LIDAS.push(b[0]); return KV[b[0]] != null ? { v: KV[b[0]] } : null; } return null; },
  async all() { if (/FROM anuncio a LEFT JOIN kv/.test(sql)) { const [desde, max, antes, lote] = b; return { results: AN.filter(a => a.t > desde).filter(a => { const k = KV['anzr_' + a.fone]; if (!k) return true; const j = JSON.parse(k); return !j.ok && (j.n || 0) < max && (j.t || 0) < antes; }).slice(0, lote).map(a => ({ fone: a.fone, v: a.v, kv: KV['anzr_' + a.fone] || null })) }; } return { results: [] }; },
  async run() { if (/INSERT OR REPLACE INTO kv/.test(sql)) KV[b[0]] = b[1]; else if (/INSERT INTO cnt/.test(sql)) CNT[b[1]] = (CNT[b[1]] || 0) + (b[2] || 1); return { meta: { changes: 1 } }; } }; return o; } };
let CONTATOS = {};   // id → contato que o Zap devolve
W.__stub('log', async (e, k, t) => { LOGS.push(k + ': ' + t); });
W.__stub('avisaNtfy', async (e, t, d) => { AVISOS.push(t + ' | ' + d); return true; });
W.__stub('nvConv', async () => null);                                   // sem conversa (encerrada)
W.__stub('zrAchaContato', async () => { BUSCAS++; return ''; });        // a busca por telefone da API não acha
W.__stub('zrGet', async (e, q) => { GETS.push(q); const m = /^\/v2\/contacts\/([0-9a-f]{24})$/.exec(q); if (m && CONTATOS[m[1]]) return { http: 200, j: { contact: CONTATOS[m[1]] } }; return { http: 404, j: null }; });
// o Zap: criar contato que já existe → 400 'Contact already exists'; PUT → 200
globalThis.fetch = async (u, o) => { const m = (o && o.method) || 'GET'; CHAM.push(m + ' ' + String(u).replace(/^https?:\/\/[^/]+/, '') + (o && o.body ? ' ' + o.body : '')); if (m === 'POST') return { ok: false, status: 400, json: async () => ({}), text: async () => '{"error":true,"statusCode":400,"message":"Contact already exists","errorCode":3}', clone() { return this; } }; return { ok: true, status: 200, json: async () => ({}), text: async () => '', clone() { return this; } }; };
const zera = () => { LIDAS = []; LOGS = []; AVISOS = []; CHAM = []; GETS = []; BUSCAS = 0; };
const env = () => ({ DB, ZR_API_KEY: 'x' });
const posts = () => CHAM.filter(c => /^POST /.test(c)).length, puts = () => CHAM.filter(c => /^PUT /.test(c));

// A — o caso real: sem conversa, id guardado, contato gravado sem o 9 e com o anúncio já lá
KV = { ['zrcid_' + F9]: ID }; CONTATOS = { [ID]: { _id: ID, phones: [SEM9], additionalFields: { [CAMPO]: AD, outro: 'x' } } }; zera();
let r = await W.zrAnuncioContato(env(), F9, AD);
T('A01 anúncio já no contato guardado → já estava', r === 'já estava', r);
T('A02 não tenta criar o contato', posts() === 0, CHAM);
T('A03 não grava nada (já estava)', puts().length === 0, CHAM);
T('A04 não precisou da busca por telefone', BUSCAS === 0, BUSCAS);
T('A05 conta b871_gaveta', CNT.b871_gaveta === 1, CNT);
T('A06 leu o id guardado do telefone', LIDAS.includes('zrcid_' + F9), LIDAS);
// A07 — prova do defeito: com a chave desligada volta o 'já existe'
zera(); r = await W.zrAnuncioContato(Object.assign(env(), { B871: '0' }), F9, AD);
T('A07 B871 = 0 → jeito antigo (já existe, 1 POST, não lê a gaveta)', r === 'já existe' && posts() === 1 && !LIDAS.length && BUSCAS >= 1, { r, CHAM, LIDAS, BUSCAS });

// B — id guardado, anúncio ainda NÃO está no contato → grava só o campo do anúncio, mantendo os outros
CONTATOS = { [ID]: { _id: ID, phones: [{ phone: SEM9 }], additionalFields: { outro: 'x' } } }; zera();
r = await W.zrAnuncioContato(env(), F9, AD);
T('B01 grava o anúncio no contato guardado (200)', r === '200', r);
T('B02 um PUT no contato certo, sem POST', puts().length === 1 && /^PUT \/v2\/contacts\/aaaaaaaaaaaaaaaaaaaaaaaa /.test(puts()[0]) && posts() === 0, CHAM);
{ let b = {}; try { b = JSON.parse(puts()[0].replace(/^PUT \S+ /, '')); } catch (e) {} T('B03 o PUT leva o anúncio e mantém os outros campos', b.additionalFields && b.additionalFields[CAMPO] === AD && b.additionalFields.outro === 'x', b); }
T('B04 linha no registro do anúncio', LOGS.some(l => /^anuncio: 0871 anúncio 120200000000000871 no contato do Zap \(HTTP 200\)/.test(l)), LOGS);

// C — id guardado na chave do telefone SEM o 9 (cliente chega com o 9)
KV = { ['zrcid_' + SEM9]: ID }; CONTATOS = { [ID]: { id: ID, phone: SEM9, additionalFields: { [CAMPO]: AD } } }; zera();
r = await W.zrAnuncioContato(env(), F9, AD);
T('C01 acha pela chave sem o 9', r === 'já estava' && posts() === 0, { r, LIDAS });
// e o contrário: telefone chega sem o 9, guardado com o 9
KV = { ['zrcid_' + F9]: ID }; CONTATOS = { [ID]: { _id: ID, phones: [F9], additionalFields: { [CAMPO]: AD } } }; zera();
r = await W.zrAnuncioContato(env(), SEM9, AD);
T('C02 telefone sem o 9 acha a chave com o 9', r === 'já estava' && posts() === 0, { r, LIDAS });

// D — segurança: o id guardado é de OUTRO telefone → não usa (não grava nele); segue como antes
KV = { ['zrcid_' + F9]: ID }; CONTATOS = { [ID]: { _id: ID, phones: ['5531911112222'], additionalFields: {} } }; zera();
r = await W.zrAnuncioContato(env(), F9, AD);
T('D01 contato de outro telefone não é usado', r === 'já existe' && puts().length === 0, { r, CHAM });
T('D02 não conta como achado', CNT.b871_gaveta === 4, CNT);
// D03 — contato sem telefone nenhum lido → não usa
CONTATOS = { [ID]: { _id: ID, additionalFields: {} } }; zera(); r = await W.zrAnuncioContato(env(), F9, AD);
T('D03 contato sem telefone lido não é usado', r === 'já existe' && puts().length === 0, { r, CHAM });
// D04 — o Zap não devolve o contato guardado (apagado) → não usa
CONTATOS = {}; zera(); r = await W.zrAnuncioContato(env(), F9, AD);
T('D04 contato guardado que o Zap não devolve não é usado', r === 'já existe' && puts().length === 0, { r, CHAM });
// D05 — o Zap devolve OUTRO id no lugar → não usa
CONTATOS = { [ID]: { _id: ID2, phones: [SEM9], additionalFields: {} } }; zera(); r = await W.zrAnuncioContato(env(), F9, AD);
T('D05 resposta com outro id não é usada', r === 'já existe' && puts().length === 0, { r, CHAM });
// D06 — valor guardado que não é id → ignora
KV = { ['zrcid_' + F9]: 'lixo' }; CONTATOS = { [ID]: { _id: ID, phones: [SEM9], additionalFields: {} } }; zera(); r = await W.zrAnuncioContato(env(), F9, AD);
T('D06 valor guardado inválido é ignorado', r === 'já existe' && !GETS.some(g => /lixo/.test(g)), { r, GETS });
// D07 — telefone parecido (só os 7 últimos iguais) não vale
KV = { ['zrcid_' + F9]: ID }; CONTATOS = { [ID]: { _id: ID, phones: ['553110000871'], additionalFields: {} } }; zera(); r = await W.zrAnuncioContato(env(), F9, AD);
T('D07 telefone que só parece não vale', r === 'já existe' && puts().length === 0, { r });

// E — nada guardado → tudo como antes; sem banco → não quebra
KV = {}; zera(); r = await W.zrAnuncioContato(env(), F9, AD);
T('E01 sem id guardado → como antes (busca, cria, já existe)', r === 'já existe' && posts() === 1 && BUSCAS >= 1, { r, CHAM, BUSCAS });
zera(); r = await W.zrAnuncioContato({ ZR_API_KEY: 'x' }, F9, AD);
T('E02 sem banco → como antes, sem erro', r === 'já existe' && posts() === 1, { r });
T('E03 cidGaveta871 sem banco devolve vazio', (await W.cidGaveta871({}, F9)) === '' && (await W.cidGaveta871(null, F9)) === '');
T('E04 telefone curto devolve vazio', (await W.cidGaveta871(env(), '31900')) === '');
// E05 — conversa ABERTA continua mandando: não lê a gaveta
KV = { ['zrcid_' + F9]: ID2 }; CONTATOS = { [ID]: { _id: ID, phones: [SEM9], additionalFields: {} }, [ID2]: { _id: ID2, phones: [SEM9], additionalFields: {} } }; zera();
W.__stub('nvConv', async () => ({ contato: { _id: ID } })); r = await W.zrAnuncioContato(env(), F9, AD);
T('E05 com conversa aberta usa o contato da conversa e não lê a gaveta', r === '200' && /contacts\/aaaaaaaaaaaaaaaaaaaaaaaa /.test(puts()[0] || '') && !LIDAS.some(k => /^zrcid_/.test(k)), { r, CHAM, LIDAS });
W.__stub('nvConv', async () => null);
// E06 — erro na leitura do banco não derruba a rotina
{ const DBq = { prepare() { throw new Error('banco fora'); } }; zera(); r = await W.zrAnuncioContato({ DB: DBq, ZR_API_KEY: 'x' }, F9, AD); T('E06 banco com erro → como antes', r === 'já existe', { r }); }
// E07 — sem anúncio ou sem chave do Zap → nada (igual a antes)
zera(); T('E07 sem anúncio → vazio, nada lido', (await W.zrAnuncioContato(env(), F9, '')) === '' && !LIDAS.length && !CHAM.length);

// G — a cura inteira (ANZR_CURA): cliente parado na 12ª volta com 'já existe'
const ag = Date.now();
AN = [{ fone: F9, t: ag - 3 * 3600000, v: JSON.stringify({ sid: 's', source_id: AD, ctwa_clid: 'c' }) }];
KV = { ['zrcid_' + F9]: ID, ['anzr_' + F9]: JSON.stringify({ n: 11, t: ag - 30 * 60000, ult: 'já existe' }) }; CONTATOS = { [ID]: { _id: ID, phones: [SEM9], additionalFields: { [CAMPO]: AD } } }; zera();
let n = await W.anzrCura(env());
T('G01 a cura fecha como certo', n === 1 && JSON.parse(KV['anzr_' + F9]).ok === 1, KV['anzr_' + F9]);
T('G02 sem aviso à Stefany', AVISOS.length === 0, AVISOS);
T('G03 sem linha de erro', !LOGS.some(l => /^erro: /.test(l)), LOGS);
T('G04 registro diz que já estava certo', LOGS.some(l => /^anuncio: 0871 ANZR_CURA: anúncio 120200000000000871 no contato do Zap já estava certo \(conferido\)/.test(l)), LOGS);
// G05 — prova do defeito na cura: chave desligada → 12ª volta falha e avisa
KV = { ['zrcid_' + F9]: ID, ['anzr_' + F9]: JSON.stringify({ n: 11, t: ag - 30 * 60000, ult: 'já existe' }) }; zera();
n = await W.anzrCura(Object.assign(env(), { B871: '0' }));
T('G05 B871 = 0 → aviso falso de antes', AVISOS.length === 1 && /ANÚNCIO SEM CONTATO NO ZAP/.test(AVISOS[0]) && JSON.parse(KV['anzr_' + F9]).n === 12, { AVISOS, k: KV['anzr_' + F9] });
// G06 — sem id guardado a cura continua avisando na 12ª (o aviso verdadeiro não some)
KV = { ['anzr_' + F9]: JSON.stringify({ n: 11, t: ag - 30 * 60000, ult: 'já existe' }) }; zera();
n = await W.anzrCura(env());
T('G06 sem id guardado o aviso continua saindo', AVISOS.length === 1 && JSON.parse(KV['anzr_' + F9]).n === 12, { AVISOS });

console.log('B871:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
