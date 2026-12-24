// Teste do B860 — (1) contato de quem está com a conversa FECHADA, pelo caminho que a sonda B859 achou
// (GET /api/v2/conversations/chatId/<telefone>?includeClosed=true), no cadastro por produto e na busca do anúncio;
// (2) proposta velha que nunca andou não entra no cadastro; (3) a sonda sai do relógio.
// uso: TZ=UTC node --no-warnings nuvem/teste_b860.mjs
// Roda o código REAL da nuvem com banco de mentira (node:sqlite) e internet de mentira. Sem cliente real.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 24, 1, 20, 0);   // 23/12/2026 22:20 de Brasília
let AGORA = T0; const MIN = 60000, H = 3600000, DIA = 864e5;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b860_teste.mjs', SRC.replace('export default {', 'const WORKER860 = {') + '\nexport { cad854, cadCid858, cadMonta854, zrAchaContato, zrContatoFechada860, b860On, ZR_CT_854, JOBF };\n');
const W = await import('/tmp/worker_b860_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1000)); } };
const CPF = '01234567890', CID = '6b2a00000000000000000860', CID2 = '6b2a0000000000000000bbbb', CID3 = '6b2a0000000000000000cccc'; let nF = 0; const novoFone = () => '55119700' + String(86000 + (++nF)); const ID = W.ZR_CT_854; const sem9 = f => f.slice(0, 4) + f.slice(5);
const PP = (num, prod, o = {}) => ({ id: 1, stage: o.stage || 'awaiting_formalization', customer: { cpf: o.cpf || CPF }, proposal: { bank: { name: o.banco || 'FACTA' }, product: { id: prod, name: '' }, covenant: { id: 7000 }, table_name: 'T', released_amount: o.v || 0, financed_amount: 0, installment_amount: o.p || 0, term: o.n == null ? 108 : o.n }, bank_reference: { proposal_number: num }, dates: { created_at: o.cria || '2026-12-22 10:42:00', payment_date: o.pago || '', formalization_date: o.ass || '' } });
const db = new DatabaseSync(':memory:'); db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
// o.conv: telefones com conversa ABERTA (contato CID) · o.fechada: { telefone: conversa devolvida com ?includeClosed=true } · o.acha: lista da busca antiga
function mundo(o = {}) { AGORA = T0; globalThis.__nc822 = { t: 0, n: 0 }; for (const t of ['kv', 'cnt', 'f2', 'aum', 'clt']) db.exec('DELETE FROM ' + t); const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { AF: {}, nc: [], abertas: [], fechadas: [], busca: [], put: [], props: o.props || [PP('55000333', 1, { v: 5000, p: 120 })] };
  globalThis.fetch = async (url, op) => { const u = String(url).replace(/^https:\/\/[^/]+/, ''); const m = String((op && op.method) || 'GET'); const R = (j, st) => new Response(JSON.stringify(j), { status: st || 200, headers: { 'content-type': 'application/json' } });
    let mm = /^\/api\/v2\/conversations\/chatId\/(\d+)\?includeClosed=true$/.exec(u); if (mm) { S.fechadas.push(mm[1]); const c = (o.fechada || {})[mm[1]]; return c ? (c.http ? R(c.j || {}, c.http) : R(c)) : R({ error: 'x', statusCode: 404 }, 404); }
    mm = /^\/api\/v2\/conversations\/chatId\/(\d+)$/.exec(u); if (mm) { S.abertas.push(mm[1]); return (o.conv || []).includes(mm[1]) ? R({ conversation: { _id: 'c'.repeat(24), contato: CID, departamento: 'd' } }) : R({}, 404); }
    if (/^\/v2\/contacts\?/.test(u)) { S.busca.push(u.split('?')[1]); return R({ contacts: o.acha || [] }); }
    const mc = /^\/v2\/contacts\/([0-9a-f]{24})$/.exec(u); if (mc && m === 'PUT') { S.put.push(mc[1]); S.AF = JSON.parse(op.body).additionalFields; return R({ ok: true }); } if (mc) return R({ contact: { _id: mc[1], additionalFields: S.AF } });
    if (/proposals\?search/.test(u)) { S.nc.push(u); return R({ data: S.props }); } return R({ data: [], messages: [] }); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? String(r.v) : ''; }; const kvPoe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, v, AGORA + 365 * DIA);
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  return { env, S, kv, kvPoe, cnt }; }
const LINHA = 'R$ 5.000,00 · 108x R$ 120,00 · FACTA nº 55000333 · esperando assinatura (22/12)';

// ───────── A. cadastro por produto: contato pela conversa fechada ─────────
let F = novoFone(); let M = mundo({ fechada: { [F]: { conversation: { _id: 'f'.repeat(24), contato: CID2, chatId: F, isFechado: true } } } }); let r = await W.cad854(M.env, F, CPF, null);
T('A01 conversa fechada e sem id guardado: o contato vem da conversa fechada e a linha é gravada', /^gravou 2/.test(r) && M.S.put[0] === CID2 && M.S.AF[ID.novo] === LINHA, { r, put: M.S.put });
T('A02 …sem cair na busca antiga, com o id guardado e o contador b858_fechada', M.S.busca.length === 0 && M.kv('zrcid_' + F) === CID2 && M.cnt('b858_fechada') === 1 && M.cnt('b858_sem') === 0, { b: M.S.busca, g: M.kv('zrcid_' + F) });
F = novoFone(); M = mundo({ conv: [F], fechada: { [F]: { conversation: { _id: 'f'.repeat(24), contato: CID2 } } } }); r = await W.cad854(M.env, F, CPF, null);
T('A03 conversa aberta vale primeiro: nem pergunta pela fechada', M.S.put[0] === CID && M.S.fechadas.length === 0 && M.cnt('b858_conversa') === 1, { put: M.S.put, f: M.S.fechadas });
F = novoFone(); M = mundo({ fechada: { [F]: { conversation: { _id: 'f'.repeat(24), contato: CID2 } } } }); M.kvPoe('zrcid_' + F, CID3); r = await W.cad854(M.env, F, CPF, null);
T('A04 id guardado vale antes da conversa fechada', M.S.put[0] === CID3 && M.S.fechadas.length === 0 && M.cnt('b858_gaveta') === 1, { put: M.S.put });
F = novoFone(); M = mundo({ fechada: { [sem9(F)]: { conversation: { _id: 'f'.repeat(24), contato: { _id: CID2, name: 'x' }, chatId: sem9(F) } } } }); r = await W.cad854(M.env, F, CPF, null);
T('A05 conversa fechada guardada no telefone sem o 9, com o contato vindo como objeto: acha', /^gravou 2/.test(r) && M.S.put[0] === CID2 && M.S.fechadas.join() === F + ',' + sem9(F), { r, f: M.S.fechadas });
F = novoFone(); M = mundo({ fechada: { [F]: { conversation: { _id: 'f'.repeat(24), contato: CID2, chatId: '5521988887777' } } } }); r = await W.cad854(M.env, F, CPF, null);
T('A06 a conversa devolvida é de OUTRO telefone: não vale (sem contato)', r === 'sem contato' && M.S.put.length === 0 && M.cnt('b858_sem') === 1, { r });
F = novoFone(); M = mundo({ fechada: { [F]: { conversations: [{ _id: 'f'.repeat(24), contato: CID2 }] } } }); r = await W.cad854(M.env, F, CPF, null);
T('A07 resposta em lista (conversations): vale a primeira', /^gravou 2/.test(r) && M.S.put[0] === CID2, { r });
F = novoFone(); M = mundo({ fechada: { [F]: { conversation: { _id: 'f'.repeat(24), contato: 'sem id' } } } }); r = await W.cad854(M.env, F, CPF, null);
T('A08 conversa sem id de contato válido: não vale', r === 'sem contato' && M.S.put.length === 0, { r });
F = novoFone(); M = mundo({ fechada: { [F]: { http: 500, j: { conversation: { _id: 'f'.repeat(24), contato: CID2 } } } } }); r = await W.cad854(M.env, F, CPF, null);
T('A09 resposta com erro do Zap (500), mesmo trazendo corpo: não vale', r === 'sem contato' && M.S.put.length === 0, { r });
F = novoFone(); M = mundo(); r = await W.cad854(M.env, F, CPF, null);
T('A10 nada em lugar nenhum: sem contato, sem ler o New Corban, e a conversa fechada foi perguntada 1 vez por telefone (com e sem o 9)', r === 'sem contato' && M.S.nc.length === 0 && M.S.fechadas.length === 2 && M.S.busca.length > 0, { r, f: M.S.fechadas, b: M.S.busca.length });
F = novoFone(); M = mundo({ env: { B860: '0' }, fechada: { [F]: { conversation: { _id: 'f'.repeat(24), contato: CID2 } } } }); r = await W.cad854(M.env, F, CPF, null);
T('A11 B860 = 0: como na B858 (não pergunta pela conversa fechada)', r === 'sem contato' && M.S.fechadas.length === 0 && M.S.busca.length > 0, { r, f: M.S.fechadas });

// ───────── B. busca de contato do anúncio (zrAchaContato) ─────────
F = novoFone(); M = mundo({ fechada: { [F]: { conversation: { _id: 'f'.repeat(24), contato: CID2, chatId: F } } } }); r = await W.zrAchaContato(M.env, F);
T('B01 busca de contato: acha pela conversa fechada, sem usar o filtro que a API ignora', r === CID2 && M.S.busca.length === 0 && M.cnt('b860_acha') === 1, { r, b: M.S.busca });
M = mundo({ acha: [{ _id: CID3, phones: [{ phone: F }] }] }); r = await W.zrAchaContato(M.env, F);
T('B02 sem conversa nenhuma: continua valendo a busca antiga', r === CID3 && M.S.fechadas.length === 2 && M.S.busca.length > 0, { r });
M = mundo({ env: { B860_ACHA: '0' }, fechada: { [F]: { conversation: { _id: 'f'.repeat(24), contato: CID2 } } }, acha: [{ _id: CID3, phones: [{ phone: F }] }] }); r = await W.zrAchaContato(M.env, F);
T('B03 B860_ACHA = 0: a busca do anúncio fica como era', r === CID3 && M.S.fechadas.length === 0, { r, f: M.S.fechadas });
M = mundo({ env: { B860_ACHA: '0' }, fechada: { [F]: { conversation: { _id: 'f'.repeat(24), contato: CID2 } } } }); r = await W.cad854(M.env, F, CPF, null);
T('B04 …e o cadastro por produto continua usando a conversa fechada', /^gravou 2/.test(r) && M.S.put[0] === CID2, { r });
M = mundo({ env: { B860: '0' }, fechada: { [F]: { conversation: { _id: 'f'.repeat(24), contato: CID2 } } }, acha: [{ _id: CID3, phones: [{ phone: F }] }] }); r = await W.zrAchaContato(M.env, F);
T('B05 B860 = 0: a busca do anúncio também volta ao de antes', r === CID3 && M.S.fechadas.length === 0, { r });
M = mundo({ fechada: { [F]: { conversation: { _id: 'f'.repeat(24), contato: 'sem id' } } } }); r = await W.zrAchaContato(M.env, F);
T('B05b conversa fechada sem id de contato válido: a busca não devolve lixo', r === '', { r });
T('B06 telefone curto: nada', (await W.zrAchaContato(mundo().env, '123')) === '' && (await W.zrContatoFechada860(mundo().env, '123')) === '');

// ───────── C. proposta velha que nunca andou ─────────
const data = dias => { const d = new DataReal(T0 - 3 * H - dias * DIA).toISOString(); return d.slice(0, 10) + ' ' + d.slice(11, 19); }; const OP = { ordem: true, valor: true, velha: true };
let C = W.cadMonta854([PP('1', 1, { v: 29171.95, p: 691.06, n: 96, banco: 'Quali Banking', cria: data(342) })], {}, T0, OP);
T('C01 novo "aguardando assinatura" de 342 dias atrás: não entra (nem linha, nem total)', !C.novo && !C.total, C);
C = W.cadMonta854([PP('1', 1, { v: 29171.95, p: 691.06, n: 96, cria: data(342) })], {}, T0, { ordem: true, valor: true });
T('C02 sem a opção (B860_VELHA = 0): como antes, a linha sai (e a data sem o ano)', /esperando assinatura \(\d\d\/\d\d\)$/.test(C.novo || '') && /^pode pegar R\$ 29\.171,95/.test(C.total || ''), C);
C = W.cadMonta854([PP('1', 1, { v: 1000, p: 30, cria: data(61) }), PP('2', 12, { v: 800, p: 20, cria: data(59) })], {}, T0, OP);
T('C03 limite dos 60 dias: 61 sai, 59 fica', !C.novo && /^R\$ 800,00/.test(C.aumento || '') && /^pode pegar R\$ 800,00 \(aumento\)/.test(C.total || ''), C);
C = W.cadMonta854([PP('1', 1, { v: 1000, p: 30, stage: 'in_progress', cria: data(151) }), PP('2', 12, { v: 800, p: 20, stage: 'in_progress', cria: data(149) })], {}, T0, OP);
T('C04 assinada e em andamento: 151 dias sai, 149 fica', !C.novo && /assinada/.test(C.aumento || ''), C);
C = W.cadMonta854([PP('1', 1, { v: 1000, p: 30, stage: 'paid', cria: data(400), pago: data(395) })], {}, T0, OP);
T('C05 paga de mais de um ano: continua aparecendo como paga, com o ano na data', /· PAGA \d\d\/\d\d\/25$/.test(C.novo || '') && /já pagos R\$ 1\.000,00/.test(C.total || ''), C);
C = W.cadMonta854([PP('1', 1, { v: 1000, p: 30, stage: 'paid', cria: data(100), pago: data(95) })], {}, T0, OP);
T('C06 paga há 95 dias: data sem o ano', /· PAGA \d\d\/\d\d$/.test(C.novo || ''), C);
C = W.cadMonta854([PP('1', 1, { v: 9000, p: 200, cria: data(200) }), PP('2', 1, { v: 3000, p: 70, stage: 'paid', cria: data(250), pago: data(245) })], {}, T0, OP);
T('C07 a velha sem assinatura sai e aparece a paga que estava atrás dela', /^R\$ 3\.000,00 .* PAGA /.test(C.novo || ''), C);
C = W.cadMonta854([PP('1', 1, { v: 9000, p: 200, cria: data(200) })], { novo: { v: 2499.34, p: 56.4, n: 108, b: 'FACTA', t: T0 - 300 * DIA } }, T0, OP);
T('C08 velha sem assinatura + simulação guardada: vale a simulação', /^R\$ 2\.499,34 · 108x R\$ 56,40 · FACTA · simulação /.test(C.novo || ''), C);
C = W.cadMonta854([PP('10', 10, { v: 0, p: 300, banco: 'Banco C6', cria: data(90) }), PP('11', 9, { v: 2000, p: 300, banco: 'Banco C6', cria: data(90) })], {}, T0, OP);
T('C09 troca (port + refin) sem assinatura há 90 dias: também sai', !C.port && !C.total, C);
F = novoFone(); M = mundo({ conv: [F], env: { B862: '0' }, props: [PP('1', 1, { v: 29171.95, p: 691.06, cria: data(342) }), PP('2', 12, { v: 1518.71, p: 34.7, cria: data(2) })] }); r = await W.cad854(M.env, F, CPF, null);   // regra da B860 (tirar a linha); com a B862 ligada a linha fica como histórico (teste_b862)
T('C10 (B862 = 0) na gravação: a linha velha do novo não é escrita e o total fica só com o aumento', /^gravou 2/.test(r) && !M.S.AF[ID.novo] && /^pode pegar R\$ 1\.518,71 \(aumento\)/.test(M.S.AF[ID.total] || ''), { r, af: M.S.AF });
F = novoFone(); M = mundo({ conv: [F], env: { B860_VELHA: '0' }, props: [PP('1', 1, { v: 29171.95, p: 691.06, cria: data(342) })] }); r = await W.cad854(M.env, F, CPF, null);
T('C11 B860_VELHA = 0: a gravação volta a escrever a linha velha', /^gravou 2/.test(r) && /esperando assinatura/.test(M.S.AF[ID.novo] || ''), { r, af: M.S.AF });

// ───────── D. a sonda saiu do relógio ─────────
T('D01 o relógio não chama mais a sonda', !/ctx\.waitUntil\(jobQ\(env, 'sonda859'\)/.test(SRC));
T('D02 a função da sonda continua na tabela de rotinas', typeof W.JOBF.sonda859 === 'function');
T('D03 a chave B860 nasce ligada e desliga com 0', W.b860On({}) === true && W.b860On({ B860: '0' }) === false);

console.log('B860: ' + ok + ' certos · ' + er + ' errados'); if (er) process.exit(1);
