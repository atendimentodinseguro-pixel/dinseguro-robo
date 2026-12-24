// Teste do B857 — complemento do cadastro por produto: simulação que está no pedido do cliente, valor do aumento que o New
// Corban traz zerado, CPF de quem só tem registro de aumento/CLT e o preenchimento dos contatos que já existem (de noite).
// uso: TZ=UTC node --no-warnings nuvem/teste_b857.mjs
// Roda o código REAL da nuvem com banco de mentira (node:sqlite) e internet de mentira. Sem cliente real.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 24, 0, 30, 0);   // 23/12/2026 21:30 de Brasília
let AGORA = T0; const MIN = 60000, H = 3600000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b857_teste.mjs', SRC.replace('export default {', 'const WORKER857 = {') + '\nexport { cadMonta854, cad854, cadPoe854, cadRoda854, cadFundo857, cadFontes857, cadCpf857, b857On, ZR_CT_854, JOBF, aumPoe, cltPoe };\n');
const W = await import('/tmp/worker_b857_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1000)); } };
const CPF = '01234567890', CID = '6b2a00000000000000000857'; let nF = 0; const novoFone = () => '55119700' + String(85700 + (++nF)); const ID = W.ZR_CT_854;
const PP = (num, prod, o = {}) => ({ id: 1, stage: o.stage || 'awaiting_formalization', customer: { cpf: o.cpf || CPF }, proposal: { bank: { name: o.banco || 'FACTA' }, product: { id: prod, name: '' }, covenant: { id: 7000 }, table_name: 'T', released_amount: o.v || 0, financed_amount: 0, installment_amount: o.p || 0, term: o.n == null ? 108 : o.n }, bank_reference: { proposal_number: num }, dates: { created_at: o.cria || '2026-12-22 10:42:00' } });

// ───────── A. o montador ─────────
const SA = { aumento: { v: 1862.36, p: 42, n: 108, b: 'FACTA', t: T0 - 60 * H, num: '55000111' } };
let C = W.cadMonta854([PP('55000111', 12, { v: 0, p: 42 })], SA, T0, { ordem: true, valor: true });
T('A01 aumento que o New Corban traz sem valor: a linha leva o valor do registro da nuvem (mesma proposta)', C.aumento === 'R$ 1.862,36 · 108x R$ 42,00 · FACTA nº 55000111 · esperando assinatura (22/12)' && /^pode pegar R\$ 1\.862,36 \(aumento\) · soma R\$ 42,00/.test(C.total), C);
C = W.cadMonta854([PP('55000111', 12, { v: 0, p: 42 })], SA, T0, { ordem: true });
T('A02 sem a opção (B857 = 0): como na B855 — linha sem valor e sem total', C.aumento === '108x R$ 42,00 · FACTA nº 55000111 · esperando assinatura (22/12)' && !C.total, C);
C = W.cadMonta854([PP('55000999', 12, { v: 0, p: 42 })], SA, T0, { ordem: true, valor: true });
T('A03 o registro da nuvem é de OUTRA proposta: não empresta o valor', C.aumento === '108x R$ 42,00 · FACTA nº 55000999 · esperando assinatura (22/12)', C);
C = W.cadMonta854([PP('55000111', 12, { v: 2000, p: 45 })], SA, T0, { ordem: true, valor: true });
T('A04 proposta que veio com valor: vale o do New Corban', /^R\$ 2\.000,00 · 108x R\$ 45,00 · FACTA nº 55000111/.test(C.aumento), C);
C = W.cadMonta854([PP('55000111', 12, { v: 0, p: 0, n: 0 })], SA, T0, { ordem: true, valor: true });
T('A05 proposta sem valor, sem parcela e sem prazo: tudo vem do registro da nuvem', /^R\$ 1\.862,36 · 108x R\$ 42,00 · FACTA nº 55000111/.test(C.aumento), C);

// ───────── B. a gravação com as fontes da nuvem ─────────
const db = new DatabaseSync(':memory:'); db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) { AGORA = T0; globalThis.__nc822 = { t: 0, n: 0 }; for (const t of ['kv', 'cnt', 'f2', 'aum', 'clt']) db.exec('DELETE FROM ' + t); const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { AF: {}, buscas: [], props: o.props || [] };
  globalThis.fetch = async (url, op) => { const u = String(url).replace(/^https:\/\/[^/]+/, ''); const m = String((op && op.method) || 'GET'); const R = j => new Response(JSON.stringify(j), { status: 200, headers: { 'content-type': 'application/json' } });
    if (/chatId/.test(u)) return R({ conversation: { _id: 'c'.repeat(24), contato: CID, departamento: 'd' } }); if (u === '/v2/contacts/' + CID && m === 'PUT') { S.AF = JSON.parse(op.body).additionalFields; return R({ ok: true }); } if (u === '/v2/contacts/' + CID) return R({ contact: { _id: CID, additionalFields: S.AF } });
    if (/proposals\?search/.test(u)) { S.buscas.push(u); return R({ data: S.props }); } return R({ data: [], messages: [] }); };
  const poe = (tb, fone, st, v, t) => db.prepare('INSERT OR REPLACE INTO ' + tb + ' (fone, st, t, v) VALUES (?, ?, ?, ?)').run(fone, st, t == null ? AGORA : t, JSON.stringify(Object.assign({ fone }, v)));
  const fila = () => db.prepare("SELECT k, v FROM kv WHERE k LIKE 'cadq854:%'").all().map(x => Object.assign({ k: x.k }, JSON.parse(x.v))); const feitos = () => db.prepare("SELECT k FROM kv WHERE k LIKE 'cadb857:%'").all().map(x => x.k.slice(8));
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  return { env, S, poe, fila, feitos, cnt }; }

// o caso do pedido: novo só simulado em 21/12, aumento com proposta e valor zerado no New Corban
let M = mundo({ props: [PP('55000111', 12, { v: 0, p: 42 })] }); let F = novoFone();
M.poe('f2', F, 'zelok', { cpf: CPF, lib: '2.499,34', parc: '56,40', prazo: '108', banco: 'FACTA', tSim: T0 - 53 * H, cliT: T0 - 53 * H });
M.poe('aum', F, 'link', { cpf: CPF, st: 'link', libOf: '1.862,36', parcOf: '42,00', libReal: '1.862,36', parcReal: '42,00', prazo: 108, banco: 'FACTA', tOf: T0 - 53 * H, proposta: '55000111' });
let r = await W.cad854(M.env, F, CPF, null);
T('B01 o caso do pedido: a linha do Novo sai com a simulação de 21/12 que estava no pedido do cliente', /^gravou 3/.test(r) && M.S.AF[ID.novo] === 'R$ 2.499,34 · 108x R$ 56,40 · FACTA · simulação 21/12', { r, af: M.S.AF });
T('B02 …a do Aumento sai com o valor do registro da nuvem', M.S.AF[ID.aumento] === 'R$ 1.862,36 · 108x R$ 42,00 · FACTA nº 55000111 · esperando assinatura (22/12)', M.S.AF);
T('B03 …e o Total soma os dois e a parcela dos dois', M.S.AF[ID.total] === 'pode pegar R$ 4.361,70 (novo 2.499,34 + aumento 1.862,36) · soma R$ 98,40 na parcela do benefício · 23/12', M.S.AF);
M = mundo({ props: [PP('55000111', 12, { v: 0, p: 42 })], env: { B857: '0' } }); F = novoFone(); M.poe('f2', F, 'zelok', { cpf: CPF, lib: '2.499,34', parc: '56,40', prazo: '108', banco: 'FACTA', tSim: T0 - 53 * H }); M.poe('aum', F, 'link', { cpf: CPF, libReal: '1.862,36', parcReal: '42,00', prazo: 108, banco: 'FACTA', tOf: T0 - 53 * H, proposta: '55000111' }); r = await W.cad854(M.env, F, CPF, null);
T('B04 B857 = 0: como na B855 (só a linha do aumento, sem valor)', /^gravou 1/.test(r) && !M.S.AF[ID.novo] && M.S.AF[ID.aumento] === '108x R$ 42,00 · FACTA nº 55000111 · esperando assinatura (22/12)' && !M.S.AF[ID.total], { r, af: M.S.AF });
M = mundo({ props: [PP('980000001', 1, { v: 9000, p: 210, banco: 'Banco C6', cria: '2026-12-23 10:00:00' })] }); F = novoFone(); M.poe('f2', F, 'vig', { cpf: CPF, lib: '2.499,34', parc: '56,40', prazo: '108', banco: 'FACTA', tSim: T0 - 53 * H }); r = await W.cad854(M.env, F, CPF, null);
T('B05 já existe proposta de novo mais recente que a simulação do pedido: vale a proposta', /^R\$ 9\.000,00 · 108x R\$ 210,00 · C6 nº 980000001/.test(M.S.AF[ID.novo]), M.S.AF);
M = mundo(); F = novoFone(); M.poe('f2', F, 'fim', { cpf: CPF, lib: '2.499,34', parc: '56,40', semMargem: 1, tSim: T0 - H }); const F2 = novoFone(); M.poe('f2', F2, 'fim', { cpf: CPF, lib: '', parc: '', tSim: T0 - H }); const F3 = novoFone(); M.poe('f2', F3, 'vig', { cpf: CPF, lib: '2.499,34', parc: '56,40' });
T('B06 pedido sem margem, sem simulação ou sem a data da simulação: não inventa linha do Novo', (await W.cad854(M.env, F, CPF, null)) === 'nada' && (await W.cad854(M.env, F2, CPF, null)) === 'nada' && (await W.cad854(M.env, F3, CPF, null)) === 'nada');
M = mundo(); F = novoFone(); M.poe('f2', F, 'vig', { cpf: CPF, lib: '2.499,34', parc: '', tSim: T0 - H }); T('B06b simulação do pedido sem a parcela: não entra pela metade', (await W.cad854(M.env, F, CPF, null)) === 'nada');
M = mundo({ props: [PP('55000111', 12, { v: 500, p: 12 })] }); F = novoFone(); M.poe('aum', F, 'link', { cpf: CPF, proposta: '55000111' }); r = await W.cad854(M.env, F, '', null);
T('B07 cliente só com registro de aumento: o CPF vem de lá', /^gravou/.test(r) && /search=1234567890&/.test(M.S.buscas[0]), { r, b: M.S.buscas });
M = mundo({ props: [PP('980000040', 13, { v: 4000, p: 380, n: 24 })] }); F = novoFone(); M.poe('clt', F, 'dig', { cpf: CPF }); r = await W.cad854(M.env, F, '', null);
T('B08 cliente só com registro de CLT: o CPF vem de lá', /^gravou/.test(r) && !!M.S.AF[ID.clt], { r, af: M.S.AF });
M = mundo({ env: { B857: '0' } }); F = novoFone(); M.poe('aum', F, 'link', { cpf: CPF }); T('B09 B857 = 0: sem CPF no pedido, não procura nos outros registros', (await W.cad854(M.env, F, '', null)) === 'sem cpf');

// ───────── C. os contatos que já existem (de noite, aos poucos) ─────────
M = mundo(); const FS = [novoFone(), novoFone(), novoFone(), novoFone(), novoFone()]; FS.forEach((f, i) => M.poe('f2', f, 'vig', { cpf: CPF }, T0 - i * 1000)); const FA = novoFone(); M.poe('aum', FA, 'link', { cpf: CPF }, T0); const FC = novoFone(); M.poe('clt', FC, 'dig', { cpf: CPF }, T0); M.poe('aum', FS[0], 'link', { cpf: CPF }, T0);
r = await W.cadFundo857(M.env);
T('C01 21:30: põe 2 clientes na fila (os mais recentes) e marca os dois', r === 2 && M.fila().length === 2 && M.feitos().sort().join() === [FS[0], FS[1]].sort().join() && M.cnt('b857_fundo') === 2, { r, f: M.fila().map(x => x.k), m: M.feitos() });
AGORA += MIN; r = await W.cadFundo857(M.env); T('C02 minuto seguinte: os 2 seguintes', r === 2 && M.fila().length === 4 && M.feitos().length === 4, { r, m: M.feitos() });
AGORA += MIN; r = await W.cadFundo857(M.env); T('C03 fila com 4 ou mais: espera (não empilha)', r === 0 && M.feitos().length === 4, r);
db.exec("DELETE FROM kv WHERE k LIKE 'cadq854:%'"); AGORA += MIN; r = await W.cadFundo857(M.env);
T('C04 fila vazia de novo: segue — o último do pedido de empréstimo e o primeiro que só tem aumento', r === 2 && M.feitos().includes(FS[4]) && M.feitos().includes(FA) && M.feitos().length === 6, { r, m: M.feitos() });
db.exec("DELETE FROM kv WHERE k LIKE 'cadq854:%'"); AGORA += MIN; r = await W.cadFundo857(M.env); T('C05 depois o que só tem CLT; o telefone que está em duas tabelas entra uma vez só', r === 1 && M.feitos().includes(FC) && M.feitos().length === 7, { r, m: M.feitos() });
db.exec("DELETE FROM kv WHERE k LIKE 'cadq854:%'"); AGORA += MIN; r = await W.cadFundo857(M.env); T('C06 todos feitos: não faz mais nada', r === 0 && M.fila().length === 0, r);
AGORA += 61 * 86400000; r = await W.cadFundo857(M.env); T('C07 60 dias depois: recomeça (as linhas são refeitas)', r === 2, r);
M = mundo(); M.poe('f2', novoFone(), 'vig', { cpf: CPF }); AGORA = Date.UTC(2026, 11, 24, 15, 0, 0); r = await W.cadFundo857(M.env); const r7 = (AGORA = Date.UTC(2026, 11, 24, 10, 0, 0), await W.cadFundo857(M.env)); const r659 = (AGORA = Date.UTC(2026, 11, 24, 9, 59, 0), await W.cadFundo857(M.env));
T('C08 só de noite: meio-dia e 7h não rodam; 6:59 roda', r === 0 && r7 === 0 && r659 === 1, { r, r7, r659 });
M = mundo({ env: { B857_FUNDO: '0' } }); M.poe('f2', novoFone(), 'vig', { cpf: CPF }); const a1 = await W.cadFundo857(M.env); M = mundo({ env: { B857: '0' } }); M.poe('f2', novoFone(), 'vig', { cpf: CPF }); const a2 = await W.cadFundo857(M.env); M = mundo({ env: { B854: '0' } }); M.poe('f2', novoFone(), 'vig', { cpf: CPF }); const a3 = await W.cadFundo857(M.env);
T('C09 chaves: B857_FUNDO = 0, B857 = 0 ou B854 = 0 desligam o preenchimento dos antigos', a1 === 0 && a2 === 0 && a3 === 0, [a1, a2, a3]);
M = mundo(); F = novoFone(); M.poe('f2', F, 'vig', { cpf: CPF, lib: '2.499,34', parc: '56,40', prazo: '108', banco: 'FACTA', tSim: T0 - 5 * H }); await W.cadFundo857(M.env); AGORA += 2 * MIN; r = await W.cadRoda854(M.env);
T('C10 do começo ao fim: cliente antigo entra na fila, a fila roda e o contato ganha a linha do Novo e o Total', r === 1 && M.S.AF[ID.novo] === 'R$ 2.499,34 · 108x R$ 56,40 · FACTA · simulação 23/12' && /^pode pegar R\$ 2\.499,34 \(novo\)/.test(M.S.AF[ID.total]), { r, af: M.S.AF });
T('C11 a rotina está na tabela e no relógio de cada minuto', typeof W.JOBF.cadFundo857 === 'function' && /if \(typeof cadFundo857 === 'function' && String\(env\.B857 \|\| '1'\) !== '0'\) ctx\.waitUntil\(jobQ\(env, 'cadFundo857'\)\.catch\(\(\) => \{\}\)\);/.test(SRC) && W.b857On({}) && !W.b857On({ B857: '0' }));
console.log('B857: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
