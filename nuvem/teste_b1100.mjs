// Teste SEM ENVIO da B1100 (engenheiro 27/12, falha 4779): resultado da renovação de 2 contratos do C6 em menos de 2 min. uso: TZ=UTC node --no-warnings nuvem/teste_b1100.mjs (W8SRC=outra cópia). Código real, com banco, relógio e internet de mentira. Dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 14, 30, 0);   // 11:30 em Brasília
let AGORA = T0; const SEG = 1000, MIN = 60000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const ARQ = '/tmp/worker_b1100_teste_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER883 = {') + '\nexport { chamaClaude, aumAgente, b883Fala, b883Corte };\n');
const W = await import(ARQ); try { fs.unlinkSync(ARQ); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1500)); } };
const FONE = '5511970008830', CONV = 'aaaaaaaaaaaaaaaaaaaa8830', FONE2 = '5511970008831', CONV2 = 'aaaaaaaaaaaaaaaaaaaa8831';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
const msg = (autor, tx) => ({ _id: 'm' + Math.random().toString(36).slice(2), autor, createdAt: new DataReal(AGORA).toISOString(), mensagem: { mensagem: tx, type: 'text' } });
function mundo(o = {}) { AGORA = o.t || T0; globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste883/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { ms: {}, ag: [] }; S.ms[CONV] = []; S.ms[CONV2] = [];
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) { const c = (/\/conversations\/([0-9a-f]{24})\/messages/.exec(u) || [])[1]; if (c) return R({ messages: S.ms[c] || [] }); if (/\/conversations\/chatId\//.test(u)) return R({ conversations: [{ _id: /8831/.test(u) ? CONV2 : CONV, isFechado: false, pushName: 'Cliente Teste' }] }); if (m === 'POST') return R({ ok: true }); return R({}, 404); }
    if (/newcorban/.test(u)) return R({ data: [], meta: {} });
    return R({}); };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const fire = () => { try { return JSON.parse(KVM.get('log:fire') || '[]'); } catch (e) { return []; } };
  const f2 = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  // o agente termina o cliente (a rota do agente marca "livre") e deixa a resposta e a nota na conversa
  const agenteFez = (seg, resposta, fone = FONE, conv = CONV) => { AGORA += seg * SEG; S.ms[conv].push(msg('atendente', resposta)); S.ms[conv].push(msg('comentario', '🧑‍💻 AGENTE NUVEM — respondi; esperando o cliente.')); try { db.prepare('UPDATE ag SET livre = ? WHERE fone = ?').run(AGORA, fone); } catch (e) {} };
  const cliente = (seg, tx, conv = CONV) => { AGORA += seg * SEG; S.ms[conv].push(msg('usuario', tx)); return tx; };
  return { env, S, KVM, cnt, fire, f2, agenteFez, cliente };
}
const segurou = M => M.fire().filter(x => /mesmo cliente e mesmo assunto há menos de 2 min/.test(x)).length;
const RES = (c, x) => 'NUVEM SIMULOU A RENOVAÇÃO DO C6 AGORA (contrato ' + c + ', parcela R$ 50,00, CPF final 0000): ' + (x || 'o banco NÃO aprovou (sem oferta).');
const C1 = '90000000001', C2 = '90000000002';
const chama = (M, mot) => W.chamaClaude(M.env, Date.now(), FONE, 'Maria', CONV, mot, '');
const cenario = async (env, segundo, seg = 50) => { const M = mundo({ env }); M.cliente(0, 'Sim'); await chama(M, RES(C1)); const n1 = M.S.ag.length; M.agenteFez(seg, 'Um momento'); const r = await chama(M, segundo); return { M, n1, n2: M.S.ag.length, r }; };
let x = await cenario({}, RES(C2));
T('1 o 1º contrato chama o agente', x.n1 === 1, x.M.fire());
T('2 o 2º contrato, 50 s depois, também chama e leva o resultado dele', x.n2 === 2 && x.M.S.ag[1].includes(C2), { r: x.r, f: x.M.fire() });
x = await cenario({}, RES(C1)); T('3 o MESMO contrato em 50 s segue segurado', x.n2 === 1 && segurou(x.M) === 1, { r: x.r, f: x.M.fire() });
x = await cenario({}, RES(C1), 130); T('4 o mesmo contrato depois de 2 min chama', x.n2 === 2, { r: x.r, f: x.M.fire() });
x = await cenario({ B1100: '0' }, RES(C2)); T('5 B1100 = 0 volta ao de antes', x.n2 === 1 && segurou(x.M) === 1, { r: x.r, f: x.M.fire() });
{ const M = mundo(); M.cliente(0, 'Oi'); const o = 'NUVEM CONSULTOU A MARGEM AGORA (pedido ROBO: "margem") — FullConsig: contrato '; await chama(M, o + C1); M.agenteFez(50, 'Um momento'); await chama(M, o + C2); T('6 outro assunto com contrato no texto segue como era (segurado)', M.S.ag.length === 1 && segurou(M) === 1, M.fire()); }
console.log('teste_b1100: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
