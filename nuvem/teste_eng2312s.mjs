// Teste REFIN_LKOBS + CPFCT_EXISTE (engenheiro 23/12, falhas 3918, 3919, 3920). Dados inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_eng2312s.mjs
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
let AGORA = Date.UTC(2026, 11, 23, 19, 0, 0); const MIN = 60000; const DR = Date;
class DF extends DR { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DF;
const st0 = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => st0(f, Math.min(+ms || 0, 1), ...a);
const TMP = '/tmp/worker_eng2312s_teste.mjs'; fs.writeFileSync(TMP, fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8').replace('export default {', 'const WORKERS = {') + '\nexport { refinFila, refinLkDe, cpfctVarre };\n');
const W = await import(TMP); let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1200)); } };
let NM = 0; const CPF = '11144477735', FONE = '5511970006159', CONV = 'aaaaaaaaaaaaaaaaaaaa6159', LK = 'https://web.c6consig.com.br/abcDEF123456', CID = 'bbbbbbbbbbbbbbbbbbbb1321';
function mundo(o = {}) { AGORA = o.t || Date.UTC(2026, 11, 23, 19, 0, 0); globalThis.__nc822 = { t: 0, n: 0 }; const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)'); db.exec('CREATE TABLE IF NOT EXISTS env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))');   // o worker só cria a tabela uma vez por processo
  const KVM = new Map(), M = { zap: [], post: [], obs: 0, put: [] };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.get(k) ?? null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  globalThis.fetch = async (url, op) => { const u = String(url), m = String((op && op.method) || 'GET'); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/\/operations\/77$/.test(u)) return R({ data: { status: 'completed', proposal_id: 9, bank_external_id: '980700001', result: {} } });
    if (/\/proposals\/9\/observations/.test(u)) { M.obs++; return R({ data: [{ source: 'API', text: 'DOCUMENTOS PENDENTES' }, { source: 'API', text: o.semObs ? 'x' : LK }] }); }
    if (/\/proposals\/9$/.test(u)) return R({ data: { stage: o.stage || 'awaiting_formalization', dates: {}, bank_reference: { proposal_number: '980700001', formalization_link: o.campo || null, bank_status: o.bs || 'PENDENTE', bank_status_description: o.bd || 'DOCUMENTOS PENDENTES' } } });
    if (/\/v2\/contacts$/.test(u) && m === 'POST') { M.post.push(b); return R({ message: 'Contact already exists' }, 400); }
    if (/\/v2\/contacts\?/.test(u)) return R({ contacts: o.semBusca ? [] : [{ _id: CID, phones: [{ phone: FONE }] }] });
    if (/\/v2\/contacts\//.test(u)) { if (m !== 'GET') M.put.push(b); return R({ contact: { _id: CID, additionalFields: Object.assign({}, ...M.put.map(x => x.additionalFields || {})) } }); }
    if (/\/conversations\/chatId\//.test(u)) return R({ conversations: o.semConv ? [] : [{ _id: CONV, isFechado: false, pushName: 'Cliente Teste' }] });
    if (/\/messages/.test(u) && m === 'GET') return R({ messages: o.ja ? [{ _id: 'm1', autor: 'atendente', createdAt: new DR(AGORA - 5 * MIN).toISOString(), mensagem: { type: 'text', mensagem: 'link ' + LK } }] : [{ _id: 'm2', autor: 'usuario', createdAt: new DR(AGORA - 50 * MIN).toISOString(), mensagem: { type: 'text', mensagem: '4' } }] });
    if (/\/api\/whatsapp\/message\//.test(u)) { M.zap.push(String(b.message || '')); return R({ ok: true }); }
    return R({}); };
  const job = Object.assign({ cpf: CPF, fone: FONE, nome: 'Maria', api: 1, opId: '77', t: AGORA - 50 * MIN, tDig: AGORA - 45 * MIN, oTroco: 352.46 + (NM++), oParc: 36.73, oPrazo: 108, parte: null }, o.job || {});
  db.prepare('INSERT INTO kv VALUES (?,?,?)').run('refinjob:' + CPF, JSON.stringify(job), AGORA + 864e5);
  db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(FONE, 'fim', AGORA, JSON.stringify({ fone: FONE, fEnvio: FONE, sid: 'cccccccccccccccccccc0001', conv: CONV, cpf: CPF, st: 'fim' }));
  if (o.enc) db.prepare('INSERT INTO kv VALUES (?,?,?)').run('enc:' + FONE, JSON.stringify(o.enc(AGORA)), AGORA + 864e5);
  return { env, M, db, KVM, job: () => JSON.parse(db.prepare('SELECT v FROM kv WHERE k = ?').get('refinjob:' + CPF).v) }; }
const DIG = { estado: 'api_dig' }, ERR = { estado: 'erro', erro: 'API: proposta 980700001 gravada, mas o link não apareceu em 40 min', avisouCli: 1 };
const roda = async o => { const w = mundo(o); await W.refinFila(w.env); w.j = w.job(); w.lk = w.M.zap.filter(x => x.includes(LK)).length; return w; };
let w;
w = await roda({ job: { ...DIG, tDig: Date.now() - 3 * MIN } }); T('S01 documentos pendentes sem o campo → manda o link da observação', w.lk === 1 && w.j.estado === 'enviado' && w.j.res.propostas[0] === '980700001' && w.M.zap.length === 1, { z: w.M.zap, j: w.j });
w = await roda({ job: { ...DIG, tDig: Date.now() - 3 * MIN }, bd: 'ANALISE DOCUMENTAL', bs: 'ANDAMENTO' }); T('S02 em análise → continua esperando, nem lê a observação', !w.M.zap.length && w.j.estado === 'api_dig' && !w.M.obs, w.j);
w = await roda({ job: { ...DIG }, env: { REFIN_LKOBS: '0' } }); T('S03 chave 0 → como antes (erro e aviso neutro)', !w.lk && w.j.estado === 'erro', w.j);
w = await roda({ job: DIG, bs: 'REPROVADA', bd: 'REPROVADA' }); T('S04 reprovada → nunca manda link', !w.lk && /recusado pelo banco/.test(w.j.erro), w.j);
w = await roda({ job: ERR }); T('S05 pedido já parado → recupera e manda uma vez', w.lk === 1 && w.M.zap.length === 1 && w.j.estado === 'enviado', { z: w.M.zap, j: w.j });
AGORA += 6 * MIN; await W.refinFila(w.env); T('S06 volta seguinte não repete', w.M.zap.length === 1, w.M.zap);
w = await roda({ job: ERR, campo: LK, bd: 'AGUARDA FORM DIG WEB', bs: 'PENDENTE FORMALIZACAO' }); T('S07 campo preenchido tarde → manda', w.lk === 1 && !w.M.obs, w.j);
w = await roda({ job: ERR, ja: 1 }); T('S08 link já na conversa → não repete', !w.M.zap.length && w.j.estado === 'erro', w.j);
w = await roda({ job: ERR, t: Date.UTC(2026, 11, 24, 2, 0, 0), env: { DIG_24H: '0' } }); T('S09 à noite → nada', !w.M.zap.length, w.M.zap);
w = await roda({ job: { ...ERR, tDig: Date.UTC(2026, 11, 22, 18, 0, 0) } }); T('S10 mais de 24 h → nada', !w.lk, w.M.zap);
w = await roda({ job: { ...ERR, teste: 1 } }); T('S11 teste → nada', !w.lk);
w = await roda({ job: ERR, stage: 'in_progress' }); T('S12 já andou no banco → nada', !w.lk);
w = await roda({ job: ERR, semObs: 1 }); T('S13 sem link na observação → nada', !w.M.zap.length && w.j.estado === 'erro' && w.j.tTarde);
w = await roda({ job: { ...ERR, erro: 'recusado pelo banco: x', avisouRecusa: 1, despachou: 1 } }); T('S14 outro erro → não olha', !w.M.zap.length && !w.j.tTarde);
T('S15 só observação do banco vale', W.refinLkDe([{ source: 'Alteracao', text: LK }]) === '' && W.refinLkDe([{ source: 'API', text: 'https://outro.com/abcdefghij' }]) === '');
const cp = async o => { const w = mundo({ job: { estado: 'enviado' }, semConv: 1, ...o }); w.db.prepare('INSERT INTO kv VALUES (?,?,?)').run('cpfctq:' + FONE, JSON.stringify({ n: 5, t: AGORA - 11 * MIN, t0: AGORA - 60 * MIN, cpf: CPF, conv: '', fonte: 'x' }), AGORA + 864e5); await W.cpfctVarre(w.env); w.tx = [...w.KVM.values()].join('\n') + JSON.stringify(w.db.prepare("SELECT v FROM kv WHERE k LIKE '%log%'").all()); return w; };
w = await cp({}); T('S16 400 já existe → acha pelo telefone e grava os campos', w.M.put.length === 1 && /já existia, achei pelo telefone/.test(w.tx), { p: w.M.put, t: w.tx });
w = await cp({ semBusca: 1 }); T('S17 não achou → não diz que criou', !w.M.put.length && /não criei o contato \(HTTP 400\)/.test(w.tx), w.tx);
w = await cp({ env: { CPFCT_EXISTE: '0' } }); T('S18 chave 0 → não procura', !w.M.put.length, w.M.put);
w = await roda({ job: ERR, enc: a => ({ t: a - 5 * MIN, mot: 'cliente desistiu', m: 'cliente desistiu', conv: CONV }) }); T('S19 agente encerrou depois da digitação → não manda', !w.M.zap.length, { z: w.M.zap, j: w.j });
console.log('teste_eng2312s: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
