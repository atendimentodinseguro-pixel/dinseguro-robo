// Teste do B858 — cadastro por produto para cliente com a conversa FECHADA: o contato do Zap é achado pela conversa aberta,
// pelo id guardado (zrcid_<telefone>) ou pela busca por telefone, ANTES de ler o New Corban; sem contato não lê nem repete.
// uso: TZ=UTC node --no-warnings nuvem/teste_b858.mjs
// Roda o código REAL da nuvem com banco de mentira (node:sqlite) e internet de mentira. Sem cliente real.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 24, 0, 50, 0);   // 23/12/2026 21:50 de Brasília
let AGORA = T0; const MIN = 60000, H = 3600000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b858_teste.mjs', SRC.replace('export default {', 'const WORKER858 = {') + '\nexport { cad854, cadPoe854, cadRoda854, cadCid858, cadCampos858, b858On, ZR_CT_854, ZR_CT_741 };\n');
const W = await import('/tmp/worker_b858_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1000)); } };
const CPF = '01234567890', CID = '6b2a00000000000000000858', CID2 = '6b2a0000000000000000aaaa'; let nF = 0; const novoFone = () => '55119700' + String(85800 + (++nF)); const ID = W.ZR_CT_854;
const PP = (num, prod, o = {}) => ({ id: 1, stage: o.stage || 'awaiting_formalization', customer: { cpf: o.cpf || CPF }, proposal: { bank: { name: o.banco || 'FACTA' }, product: { id: prod, name: '' }, covenant: { id: 7000 }, table_name: 'T', released_amount: o.v || 0, financed_amount: 0, installment_amount: o.p || 0, term: o.n == null ? 108 : o.n }, bank_reference: { proposal_number: num }, dates: { created_at: o.cria || '2026-12-22 10:42:00' } });
const db = new DatabaseSync(':memory:'); db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
// o.conv: telefone com conversa aberta (contato CID) · o.acha: lista que a busca por telefone devolve · o.contato: o que o GET do contato devolve (função do id)
function mundo(o = {}) { AGORA = T0; globalThis.__nc822 = { t: 0, n: 0 }; for (const t of ['kv', 'cnt', 'f2', 'aum', 'clt']) db.exec('DELETE FROM ' + t); const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { AF: {}, nc: [], conv: [], busca: [], get: [], put: [], props: o.props || [PP('55000222', 1, { v: 5000, p: 120 })], putHttp: o.putHttp || 200 };
  globalThis.fetch = async (url, op) => { const u = String(url).replace(/^https:\/\/[^/]+/, ''); const m = String((op && op.method) || 'GET'); const R = (j, st) => new Response(JSON.stringify(j), { status: st || 200, headers: { 'content-type': 'application/json' } });
    if (/conversations\/chatId\//.test(u)) { const f = u.split('/').pop(); S.conv.push(f); return (o.conv || []).includes(f) ? R({ conversation: { _id: 'c'.repeat(24), contato: CID, departamento: 'd' } }) : R({}, 404); }
    if (/^\/v2\/contacts\?/.test(u)) { S.busca.push(u.split('?')[1]); return R({ contacts: o.acha || [] }); }
    const mc = /^\/v2\/contacts\/([0-9a-f]{24})$/.exec(u);
    if (mc && m === 'PUT') { S.put.push(mc[1]); if (S.putHttp !== 200) return R({ erro: 1 }, S.putHttp); S.AF = JSON.parse(op.body).additionalFields; return R({ ok: true }); }
    if (mc) { S.get.push(mc[1]); const c = o.contato ? o.contato(mc[1], S) : { _id: mc[1], additionalFields: S.AF }; return c ? R({ contact: c }) : R({}, 404); }
    if (/proposals\?search/.test(u)) { S.nc.push(u); return R({ data: S.props }); } return R({ data: [], messages: [] }); };
  const poe = (tb, fone, st, v, t) => db.prepare('INSERT OR REPLACE INTO ' + tb + ' (fone, st, t, v) VALUES (?, ?, ?, ?)').run(fone, st, t == null ? AGORA : t, JSON.stringify(Object.assign({ fone }, v)));
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? String(r.v) : ''; }; const kvPoe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, v, AGORA + 365 * 864e5);
  const fila = () => db.prepare("SELECT k, v FROM kv WHERE k LIKE 'cadq854:%'").all().map(x => Object.assign({ k: x.k }, JSON.parse(x.v)));
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const erros = async () => { try { return JSON.parse((await env.KV.get('log:erro')) || '[]').map(x => typeof x === 'string' ? x : JSON.stringify(x)); } catch (e) { return [String(await env.KV.get('log:erro'))]; } };
  return { env, S, poe, kv, kvPoe, fila, cnt, erros }; }
const LINHA = 'R$ 5.000,00 · 108x R$ 120,00 · FACTA nº 55000222 · esperando assinatura (22/12)';

// ───────── A. conversa aberta (como já era) ─────────
let F = novoFone(); let M = mundo({ conv: [F] }); let r = await W.cad854(M.env, F, CPF, null);
T('A01 conversa aberta: grava no contato da conversa', /^gravou 2/.test(r) && M.S.AF[ID.novo] === LINHA && M.S.put[0] === CID, { r, af: M.S.AF });
T('A02 …sem usar a busca por telefone', M.S.busca.length === 0, M.S.busca);
T('A03 …o id do contato fica guardado para quando a conversa fechar', M.kv('zrcid_' + F) === CID);
T('A04 …contador b858_conversa', M.cnt('b858_conversa') === 1 && M.cnt('b858_gaveta') === 0 && M.cnt('b858_busca') === 0 && M.cnt('b858_sem') === 0);

// ───────── B. conversa fechada, id guardado ─────────
F = novoFone(); M = mundo(); M.kvPoe('zrcid_' + F, CID2); r = await W.cad854(M.env, F, CPF, null);
T('B01 conversa fechada e id guardado: grava direto no contato guardado', /^gravou 2/.test(r) && M.S.put[0] === CID2 && M.S.AF[ID.novo] === LINHA && /^pode pegar R\$ 5\.000,00/.test(M.S.AF[ID.total]), { r, af: M.S.AF, put: M.S.put });
T('B02 …sem a busca por telefone e com o contador b858_gaveta', M.S.busca.length === 0 && M.cnt('b858_gaveta') === 1 && M.cnt('b858_conversa') === 0);
F = novoFone(); M = mundo(); const F12 = F.slice(0, 4) + F.slice(5); M.kvPoe('zrcid_' + F12, CID2); r = await W.cad854(M.env, F, CPF, null);
T('B03 id guardado com o telefone sem o 9: também vale', /^gravou 2/.test(r) && M.S.put[0] === CID2, { r, put: M.S.put });
F = novoFone(); M = mundo(); M.kvPoe('zrcid_' + F, 'não é id'); r = await W.cad854(M.env, F, CPF, null);
T('B04 marca guardada que não é id de contato: ignorada (cai na busca; sem achar, sem contato)', r === 'sem contato' && M.S.busca.length > 0 && M.S.put.length === 0, { r, b: M.S.busca });

// ───────── C. conversa fechada, sem id guardado: busca pelo telefone ─────────
F = novoFone(); M = mundo({ acha: [{ _id: CID2, phones: [{ phone: F }] }] }); r = await W.cad854(M.env, F, CPF, null);
T('C01 achado pela busca por telefone: grava', /^gravou 2/.test(r) && M.S.put[0] === CID2 && M.S.AF[ID.novo] === LINHA, { r, put: M.S.put });
T('C02 …o id achado fica guardado e o contador é b858_busca', M.kv('zrcid_' + F) === CID2 && M.cnt('b858_busca') === 1);
AGORA += 10 * MIN; M.S.busca.length = 0; M.S.props = [PP('55000222', 1, { v: 5000, p: 120, stage: 'paid' })]; r = await W.cad854(M.env, F, CPF, null);
T('C03 na vez seguinte vale o id guardado (não busca de novo) e a linha é atualizada', /^gravou/.test(r) && M.S.busca.length === 0 && /· PAGA /.test(M.S.AF[ID.novo]) && M.cnt('b858_gaveta') === 1, { r, af: M.S.AF, b: M.S.busca });
F = novoFone(); M = mundo({ acha: [{ _id: CID2, phones: ['5511970099999'] }] }); r = await W.cad854(M.env, F, CPF, null);
T('C04 a busca devolveu contato de OUTRO telefone: não vale', r === 'sem contato' && M.S.put.length === 0 && M.kv('zrcid_' + F) === '', { r });

// ───────── D. sem contato ─────────
F = novoFone(); M = mundo(); r = await W.cad854(M.env, F, CPF, null);
T('D01 sem conversa, sem id guardado e sem achar na busca: sem contato', r === 'sem contato' && M.S.put.length === 0 && M.cnt('b858_sem') === 1, { r });
T('D02 …e o New Corban NÃO é lido', M.S.nc.length === 0, M.S.nc);
F = novoFone(); M = mundo(); await W.cadPoe854(M.env, F, CPF, null); AGORA += 2 * MIN; let n = await W.cadRoda854(M.env);
T('D03 na fila: sem contato sai da fila e não volta em 10 min', n === 1 && M.fila().length === 0, M.fila());
F = novoFone(); M = mundo({ env: { B858: '0' } }); await W.cadPoe854(M.env, F, CPF, null); AGORA += 2 * MIN; n = await W.cadRoda854(M.env);
T('D04 B858 = 0: como antes — lê o New Corban, dá sem contato e volta para a fila em 10 min', n === 1 && M.S.nc.length === 1 && M.fila().length === 1 && M.fila()[0].n === 1 && M.fila()[0].t === AGORA + 10 * MIN && M.S.busca.length === 0, { f: M.fila(), nc: M.S.nc.length, b: M.S.busca.length });
F = novoFone(); M = mundo({ env: { B858: '0' } }); M.kvPoe('zrcid_' + F, CID2); r = await W.cad854(M.env, F, CPF, null);
T('D05 B858 = 0: o id guardado não é usado pelo cadastro', r === 'sem contato' && M.S.put.length === 0, { r });

// ───────── E. travas da gravação ─────────
F = novoFone(); M = mundo({ contato: (id, S) => ({ _id: id, phones: ['5521988887777'], additionalFields: S.AF }) }); M.kvPoe('zrcid_' + F, CID2); r = await W.cad854(M.env, F, CPF, null);
T('E01 o contato guardado tem telefone e não é o do cliente: não grava', r === 'contato de outro telefone' && M.S.put.length === 0, { r });
T('E02 …apaga a marca guardada e registra o erro', M.kv('zrcid_' + F) === '' && (await M.erros()).some(x => /B858 cadastro: o contato guardado é de outro telefone/.test(x)), await M.erros());
F = novoFone(); M = mundo({ contato: (id, S) => ({ _id: id, phones: [{ phone: F.slice(0, 4) + F.slice(5) }], additionalFields: S.AF }) }); M.kvPoe('zrcid_' + F, CID2); r = await W.cad854(M.env, F, CPF, null);
T('E03 telefone do contato sem o 9 (mesmos 8 dígitos finais): é o mesmo cliente, grava', /^gravou 2/.test(r), { r });
F = novoFone(); M = mundo({ contato: (id, S) => ({ _id: id, additionalFields: S.AF }) }); M.kvPoe('zrcid_' + F, CID2); r = await W.cad854(M.env, F, CPF, null);
T('E04 contato sem telefone na leitura: não dá para conferir, grava (o id veio da própria nuvem)', /^gravou 2/.test(r), { r });
F = novoFone(); M = mundo({ contato: () => ({ _id: 'f'.repeat(24), additionalFields: {} }) }); M.kvPoe('zrcid_' + F, CID2); await W.cadPoe854(M.env, F, CPF, null); AGORA += 2 * MIN; n = await W.cadRoda854(M.env);
T('E05 a leitura devolveu outro contato: não grava e tenta de novo em 10 min', M.S.put.length === 0 && M.fila().length === 1 && M.fila()[0].n === 1, { f: M.fila(), put: M.S.put });
F = novoFone(); M = mundo({ contato: () => null }); M.kvPoe('zrcid_' + F, CID2); r = await W.cad854(M.env, F, CPF, null);
T('E06 contato guardado que o Zap não devolve: contato não lido, nada gravado', r === 'contato não lido' && M.S.put.length === 0, { r });
F = novoFone(); M = mundo({ putHttp: 500 }); M.kvPoe('zrcid_' + F, CID2); await W.cadPoe854(M.env, F, CPF, null); AGORA += 2 * MIN; n = await W.cadRoda854(M.env);
T('E07 o Zap recusou a gravação: erro registrado e nova tentativa em 10 min', M.fila().length === 1 && M.fila()[0].n === 1 && (await M.erros()).some(x => /B858 cadastro: HTTP 500/.test(x)), { f: M.fila(), e: await M.erros() });
F = novoFone(); M = mundo({ env: { B741: '0' } }); M.kvPoe('zrcid_' + F, CID2); r = await W.cad854(M.env, F, CPF, null);
T('E08 B741 = 0 (cadastro do contato desligado): não grava nada', M.S.put.length === 0 && !/^gravou/.test(String(r)), { r });

// ───────── F. o que não muda ─────────
F = novoFone(); M = mundo(); M.kvPoe('zrcid_' + F, CID2); M.S.AF = { outro: 'fica', [W.ZR_CT_741.valor || 'x741']: 'antigo' }; r = await W.cad854(M.env, F, CPF, null);
T('F01 campos que já existiam no contato continuam lá', /^gravou 2/.test(r) && M.S.AF.outro === 'fica' && M.S.AF[W.ZR_CT_741.valor || 'x741'] === 'antigo', M.S.AF);
const puts = M.S.put.length; r = await W.cad854(M.env, F, CPF, null);
T('F02 nada mudou: não grava de novo', r === 'igual' && M.S.put.length === puts, { r });
F = novoFone(); M = mundo({ props: [] }); M.kvPoe('zrcid_' + F, CID2); r = await W.cad854(M.env, F, CPF, null);
T('F03 cliente com contato e sem nada para escrever: nada', r === 'nada' && M.S.put.length === 0, { r });
F = novoFone(); M = mundo(); M.kvPoe('zrcid_' + F, CID2); r = await W.cad854(M.env, F, '', null);
T('F04 sem CPF: para antes de procurar o contato', r === 'sem cpf' && M.S.conv.length === 0 && M.S.get.length === 0, { r, c: M.S.conv });
r = await W.cadCampos858(mundo().env, CID2, F, { novo: 'x'.repeat(200), nada: 'fora', total: '  ' });
T('F05 só os campos do cadastro por produto, cortados em 140 caracteres', /^gravou 1/.test(r));
T('F06 a chave B858 nasce ligada e desliga com 0', W.b858On({}) === true && W.b858On({ B858: '0' }) === false && W.b858On({ B858: '1' }) === true);

console.log('B858: ' + ok + ' certos · ' + er + ' errados'); if (er) process.exit(1);
