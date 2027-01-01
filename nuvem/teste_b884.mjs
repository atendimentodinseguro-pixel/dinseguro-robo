// Teste da B884 (plantão 24/12, rodada das 07:53): a fila AUMENTO DEPOIS tentava UMA vez; com o banco lento
// (simulação "running") o cliente saía da fila sem a oferta do aumento. Agora motivo só passageiro → volta para a fila.
// uso: TZ=UTC node --no-warnings nuvem/teste_b884.mjs
// Roda o código REAL da nuvem (fila, oferta, simulação) com banco, Zap e New Corban de mentira. Dados inventados.
// Só na cópia do teste: a leitura do FullConsig devolve a ficha de mentira e as esperas da simulação não esperam.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const hora = (h, m = 0) => Date.UTC(2026, 11, 23, h + 3, m, 0);   // hora de Brasília → instante
let AGORA = hora(11, 30); const MIN = 60000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
let SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const troca = (a, b) => { if (SRC.split(a).length !== 2) throw new Error('não achei 1 vez: ' + a.slice(0, 50)); SRC = SRC.replace(a, b); };
troca('const dorme2 = ms => new Promise(r => setTimeout(r, ms));', 'const dorme2 = ms => new Promise(r => setTimeout(r, 0));');
troca("async function fcFicha(cpf, post) { const c = String(cpf || '').replace(/\\D/g, '').padStart(11, '0');", "async function fcFicha(cpf, post) { if (globalThis.__FICHA884) return globalThis.__FICHA884(cpf); const c = String(cpf || '').replace(/\\D/g, '').padStart(11, '0');");
const ARQ = '/tmp/worker_b884_teste_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER884 = {') + '\nexport { aumDepoisFila, aumOfereceSem, aumDepoisPoe };\n');
const W = await import(ARQ); try { fs.unlinkSync(ARQ); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1500)); } };
const FONE = '5511970008840', CONV = 'aaaaaaaaaaaaaaaaaaaa8840', CPF = '11122233344';
const FICHA = () => ({ nome: 'MARIA TESTE DA SILVA', cpf: CPF, valorBeneficio: 2500, margem: 0, idade: 66, especie: '32', ddb: '10/03/2015', nascimento: '12/08/1960', beneficio: '1234567890', mae: 'ANA TESTE', conta: { banco: '104', agencia: '1234', conta: '123456', tipo: 'CONTA CORRENTE', completa: 1, corrente: 1 } });
const XS = () => ({ fone: FONE, fEnvio: FONE, sid: 'sid-teste', conv: CONV, nome: 'maria', cpf: CPF, teste: 0 });
const MOT_ERRO = 'erro do banco na simulação do aumento (FACTA: simulação recusada: running)', MOT_TROCA = 'a troca não teve oferta no banco';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) { AGORA = o.t || hora(11, 30); globalThis.__nc822 = { t: 0, n: 0 }; globalThis.__FICHA884 = () => (o.ficha || FICHA());
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste884/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { banco: o.banco || 'ok', sim: 0, zap: [], notas: [], ag: [] };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/newcorban/.test(u)) {
      if (/\/integrations\/[a-z0-9]+\/simulate-margin/.test(u)) { S.sim++; return R({ data: { execution_id: 'ex' + S.sim } }); }
      if (/\/integrations\/executions\//.test(u)) { if (S.banco === 'running') return R({ data: { status: 'running' } }); if (S.banco === 'recusa') return R({ data: { status: 'completed', result: { simulations: [{ status: 'rejected', rejection_reason: 'Cliente fora da política de crédito do banco' }] } } }); return R({ data: { status: 'completed', result: { simulations: [{ status: 'success', offer_token: 'tok884', released_amount: 2040, installment: 43.14, term: 108, table_name: 'Inss Novo Smart 1 - (De 1.500,00 a 5.000,00)', table_id: 55, eligibility: 'enabled_eligible' }] } } }); }
      return R({ data: [], meta: {} }); }
    if (/zapresponder/.test(u)) { if (/\/conversations\/chatId\//.test(u)) return R({ conversations: [{ _id: CONV, isFechado: false, pushName: 'Cliente Teste', etiquetas: [] }] }); if (/\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: [] }); if (m === 'POST') { if (/comment/.test(u)) S.notas.push(String(b.text || '')); else if (b.message !== undefined) S.zap.push(String(b.message || '')); return R({ ok: true }); } return R({}, 404); }
    return R({}); };
  const fila = () => { const r = db.prepare("SELECT v, exp FROM kv WHERE k = ?").get('aumdep:' + FONE); if (!r) return null; try { return Object.assign(JSON.parse(r.v), { exp: Number(r.exp) }); } catch (e) { return { ruim: r.v }; } };
  const poe = (motivo, extra) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('aumdep:' + FONE, JSON.stringify(Object.assign({ t: AGORA, motivo, x: XS() }, extra || {})), AGORA + 2 * 864e5);
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const f2 = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  const aum = () => { try { const r = db.prepare('SELECT st, v FROM aum WHERE fone = ?').get(FONE); return r ? Object.assign(JSON.parse(r.v), { st: r.st }) : null; } catch (e) { return null; } };
  const falhas = () => { try { return db.prepare('SELECT linha FROM falhas').all().map(x => x.linha); } catch (e) { return []; } };
  return { env, S, KVM, fila, poe, cnt, f2, aum, falhas };
}
const roda = async (M, min = 0) => { AGORA += min * MIN; return W.aumDepoisFila(M.env); };
const VOLTA = (esp, n) => '8840 AUMENTO DEPOIS: banco sem resposta na simulação (FACTA: simulação recusada: running) → fica na fila: nova tentativa em ' + esp + ' min (' + n + ' de 6) (B884)';
const SAIU = '8840 AUMENTO DEPOIS: não entra no aumento ou o banco não deu oferta';
const tem = (M, linha) => M.f2().some(x => x.slice(9) === linha);

// ───────── A. o caso real: banco lento na tentativa da fila, volta 11 min depois ─────────
let M = mundo({ banco: 'running' }); M.poe(MOT_ERRO); const T_A = AGORA;
let r = await roda(M), F = M.fila();
T('A01 banco lento na tentativa da fila: o cliente CONTINUA na fila', r === 1 && !!F && F.n === 1 && F.de === AGORA + 10 * MIN, { r, F });
T('A02 …com os mesmos dados (motivo, conversa, CPF, hora da 1ª entrada) e validade de 2 dias', F && F.motivo === MOT_ERRO && F.t === T_A && JSON.stringify(F.x) === JSON.stringify(XS()) && F.exp === AGORA + 2 * 864e5, F);
T('A03 …a linha do registro diz que volta em 10 min (1 de 6) e o contador conta', tem(M, VOLTA(10, 1)) && M.cnt('b884_volta') === 1 && !tem(M, SAIU), M.f2());
T('A04 …nada foi mandado ao cliente e nenhum agente chamado', M.S.zap.length === 0 && M.S.ag.length === 0, { z: M.S.zap, a: M.S.ag });
T('A05 …a linha nova não vira falha (a da simulação que não terminou continua virando)', !M.falhas().some(x => /fica na fila/.test(x)) && M.falhas().some(x => /a simulação do banco não deu oferta/.test(x)), M.falhas());
let sim0 = M.S.sim; r = await roda(M, 5);
T('A06 5 min depois: a fila NÃO tenta (ainda não é hora) e não simula no banco', r === 0 && M.S.sim === sim0 && M.fila().n === 1, { r, sim: M.S.sim, sim0 });
M.S.banco = 'ok'; r = await roda(M, 6);
T('A07 11 min depois, banco de volta: a OFERTA DO AUMENTO sai para o cliente', r === 1 && M.S.zap.length === 1 && /2\.040,00/.test(M.S.zap[0]) && /43,14/.test(M.S.zap[0]) && /SIM/.test(M.S.zap[0]), { r, z: M.S.zap, f2: M.f2() });
T('A08 …o cliente sai da fila, o aumento fica em "oferta" e o registro diz OFERTA ENVIADA', !M.fila() && (M.aum() || {}).st === 'oferta' && tem(M, '8840 AUMENTO DEPOIS: OFERTA DO AUMENTO ENVIADA'), { fila: M.fila(), st: (M.aum() || {}).st, f2: M.f2() });

// ───────── B. banco fora por horas: 6 voltas (10, 20, 30, 40, 50, 60 min) e depois sai, como antes ─────────
M = mundo({ banco: 'running', env: { B1502: '0' } }); M.poe(MOT_ERRO); const esperas = [];   /* B1502 (voltas a mais) tem teste próprio */
for (let i = 1; i <= 6; i++) { r = await roda(M, i === 1 ? 0 : esperas[esperas.length - 1] + 1); F = M.fila(); esperas.push(F ? Math.round((F.de - AGORA) / MIN) : -1); if (!F || F.n !== i) break; }
T('B01 as 6 voltas esperam 10, 20, 30, 40, 50 e 60 min', JSON.stringify(esperas) === '[10,20,30,40,50,60]' && M.cnt('b884_volta') === 6, { esperas, c: M.cnt('b884_volta') });
T('B02 …cada volta com a sua linha (1 de 6 … 6 de 6)', [1, 2, 3, 4, 5, 6].every(i => tem(M, VOLTA(10 * i, i))), M.f2());
r = await roda(M, 61);
T('B03 7ª tentativa ainda sem resposta: sai da fila com a linha de sempre (que vira falha)', r === 1 && !M.fila() && tem(M, SAIU) && M.falhas().some(x => /AUMENTO DEPOIS: não entra no aumento ou o banco não deu oferta/.test(x)) && M.cnt('b884_volta') === 6, { fila: M.fila(), f2: M.f2().slice(-3) });
T('B04 …em nenhuma das 7 o cliente recebeu mensagem', M.S.zap.length === 0, M.S.zap);

// ───────── C. recusa do banco por política não é passageira: sai na 1ª, como antes ─────────
M = mundo({ banco: 'recusa' }); M.poe(MOT_ERRO); r = await roda(M);
T('C01 banco RECUSOU (política): não volta para a fila', r === 1 && !M.fila() && tem(M, SAIU) && M.cnt('b884_volta') === 0 && M.S.zap.length === 0, { fila: M.fila(), f2: M.f2() });

// ───────── D. chave desligada: igual a antes ─────────
M = mundo({ banco: 'running', env: { B884: '0' } }); M.poe(MOT_ERRO); r = await roda(M);
T('D01 B884 = 0: banco lento → sai da fila na 1ª tentativa (o defeito)', r === 1 && !M.fila() && tem(M, SAIU) && M.cnt('b884_volta') === 0, { fila: M.fila(), f2: M.f2() });
M = mundo({ banco: 'ok', env: { B884: '0' } }); M.poe(MOT_ERRO, { n: 1, de: AGORA + 10 * MIN }); r = await roda(M);
T('D02 B884 = 0: marca de "mais tarde" deixada antes não segura a fila', r === 1 && !M.fila() && M.S.zap.length === 1, { fila: M.fila(), z: M.S.zap.length });

// ───────── E. troca que não saiu no banco: o aviso ao cliente e a chamada do agente continuam certos ─────────
M = mundo({ banco: 'running' }); M.poe(MOT_TROCA); r = await roda(M); F = M.fila();
T('E01 troca sem oferta + banco lento no aumento: volta para a fila SEM chamar o agente para "avisar que a troca não saiu"', !!F && F.n === 1 && F.motivo === MOT_TROCA && M.S.ag.length === 0 && M.S.zap.length === 0, { F, ag: M.S.ag.length });
M.S.banco = 'ok'; r = await roda(M, 11);
T('E02 …banco de volta: o cliente é avisado da troca e recebe a oferta do aumento (como antes da B884)', M.S.zap.length === 2 && /não aprovou a troca/.test(M.S.zap[0]) && /2\.040,00/.test(M.S.zap[1]) && !M.fila(), { z: M.S.zap });
M = mundo({ banco: 'recusa' }); M.poe(MOT_TROCA); r = await roda(M);
T('E03 troca sem oferta + banco RECUSA o aumento: agente chamado para avisar (como antes)', !M.fila() && M.S.ag.length === 1 && /NÃO entra no aumento de salário/.test(M.S.ag[0]) && tem(M, SAIU + ' → agente chamado para avisar que a troca não saiu'), { ag: M.S.ag, f2: M.f2() });
M = mundo({ banco: 'running' }); M.poe(MOT_TROCA, { n: 6, de: AGORA - MIN }); r = await roda(M);
T('E04 troca: banco lento na 7ª tentativa → sai e o agente é chamado (como antes)', !M.fila() && M.S.ag.length === 1 && M.cnt('b884_volta') === 0, { fila: M.fila(), ag: M.S.ag.length });

// ───────── F. horário e outras marcas da fila não mudam ─────────
M = mundo({ banco: 'ok', t: hora(22, 10) }); M.poe(MOT_ERRO, { n: 2, de: AGORA - MIN }); r = await roda(M);
T('F01 fora do horário (22h10), cliente que não escreveu: a fila espera as 8h (como antes)', r === 0 && !!M.fila() && M.S.zap.length === 0 && M.S.sim === 0, { r, sim: M.S.sim });
M = mundo({ banco: 'ok' }); M.poe(MOT_ERRO, { n: 2, de: AGORA + 3 * MIN, semRefin: 1 }); r = await roda(M);
T('F02 marca "mais tarde" no futuro: não mexe; passou da hora: tenta', r === 0 && M.S.sim === 0 && M.fila().n === 2, { r });
r = await roda(M, 4); T('F03 …4 min depois (passou da hora): a oferta sai', r === 1 && M.S.zap.length === 1 && !M.fila(), { r, z: M.S.zap.length });
M = mundo({ banco: 'running' }); M.poe(MOT_ERRO, { semRefin: 1, agora: 1 }); r = await roda(M); F = M.fila();
T('F04 as outras marcas do item (semRefin, agora) voltam junto', !!F && F.semRefin === 1 && F.agora === 1 && F.n === 1, F);
M = mundo({ banco: 'running', ficha: { erro: 'sessão caiu' } }); M.poe(MOT_ERRO); r = await roda(M);
T('F05 FullConsig sem resposta: como antes (sai com o motivo, sem B884)', !M.fila() && tem(M, '8840 AUMENTO DEPOIS: FullConsig: sessão caiu') && M.cnt('b884_volta') === 0, M.f2());

// ───────── G. a 1ª vez (fora da fila) continua igual: sem margem + entra na fila ─────────
M = mundo({ banco: 'running' }); const X = Object.assign(XS(), {}); let saiu = await W.aumOfereceSem(M.env, X, FICHA()); F = M.fila();
T('G01 consulta com o banco lento: a oferta não sai e o cliente entra na fila (como antes), sem n nem "mais tarde"', saiu === false && !!F && F.motivo === MOT_ERRO && F.n === undefined && F.de === undefined && JSON.stringify(F.x) === JSON.stringify(XS()), F);
T('G02 …e a marca da B884 não fica no pedido de quem não veio da fila', X.trans884 === undefined, X);
r = await roda(M, 1); F = M.fila();
T('G03 …a fila tenta, o banco segue lento: volta (1 de 6) — o caso de 24/12', !!F && F.n === 1 && tem(M, VOLTA(10, 1)), { F, f2: M.f2() });

console.log('teste_b884: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
