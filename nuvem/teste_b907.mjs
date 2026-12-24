// Teste SEM ENVIO do B907 (plantão do engenheiro 24/12): a régua da fase final (desbloqueio/anuência depois do conteúdo padrão)
// lia "LIMIT 80" sem ordem e só recebia as linhas mais antigas da tabela, todas já encerradas → nenhuma linha viva andava.
// uso: TZ=UTC node --no-warnings nuvem/teste_b907.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones e conversas inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os';
const T0 = Date.UTC(2026, 11, 24, 18, 0, 0);   // quinta 24/12/2026, 15:00 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const esperaReal = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => esperaReal(f, Math.min(+ms || 0, 3), ...a);   // as pausas da nuvem não precisam ser de verdade no teste
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const tmp = os.tmpdir() + '/worker_b907_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, SRC.replace('export default {', 'const WORKER907 = {') + '\nexport { rffRoda, RFF_RE };\n'); const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };

const MIN = 60000, H = 3600000, DIA = 86400000;
const SID = '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const PADRAO = 'Segue o passo a passo para realizar o desbloqueio do benefício no aplicativo Meu INSS 👇';   // o conteúdo padrão do desbloqueio (o que a régua procura na conversa)
T('o conteúdo de mentira é reconhecido como o padrão do desbloqueio', W.RFF_RE.desbloqueio.test(PADRAO));
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0)");
function mundo(o = {}) {
  AGORA = o.agora || T0;
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map(); const S = { envios: [], msgs: {}, quebra: o.quebra || '' };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', BM_TOKEN: 'x', BM_REPETE: '0', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } },
    DB: { prepare(sql) { if (S.quebra && sql.includes(S.quebra)) throw new Error('banco de mentira: consulta recusada'); let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return q; } } }, o.env || {});
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET');
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/botmaker/.test(u)) return R({}, 401);
    if (/zapresponder/.test(u)) { let mm;
      if ((mm = u.match(/\/api\/v2\/conversations\/([^/]+)\/messages/))) return R({ messages: S.msgs[mm[1]] || [] });
      if (m === 'POST') { let b = {}; try { b = JSON.parse(op.body || '{}'); } catch (e) {} S.envios.push({ para: String(b.number || ''), texto: String(b.message || b.url || b.type || '') }); return R({ ok: true }); }
      return R({}); }
    return R({}); };
  let seq = 0;
  // põe uma linha da régua: o = { cria (ms), fim, exp (ms), h (Botmaker), semConteudo, cliente (min depois do conteúdo), fimComEspaco }
  const poe = (x = {}) => { seq++; const fone = '55119' + String(70000000 + seq); const conv = 'conv' + String(seq).padStart(4, '0'); const cria = x.cria ?? (AGORA - 10 * MIN);
    const Rr = { fone, conv: x.h ? '' : conv, sid: x.h ? '' : SID, h: x.h || '', nm: 'Cliente', fase: 'desbloqueio', desde: 0, cria, prox: x.prox ?? (cria + MIN), passo: 0 }; if (x.fim) Rr.fim = x.fim;
    const k = 'rff:' + (x.h ? 'bm' + x.h : fone); let v = JSON.stringify(Rr); if (x.fimComEspaco) v = v.replace('"fim":', '"fim": ');
    db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, v, x.exp ?? (cria + 4 * DIA));
    if (!x.h && !x.semConteudo) { S.msgs[conv] = [{ autor: 'atendente', createdAt: new DataReal(cria + MIN).toISOString(), mensagem: { mensagem: PADRAO } }]; if (x.cliente !== undefined) S.msgs[conv].push({ autor: 'usuario', createdAt: new DataReal(cria + MIN + x.cliente * MIN).toISOString(), mensagem: { mensagem: 'já fiz' } }); }
    return { k, fone, conv, cria }; };
  const le = k => { const r = db.prepare('SELECT v, exp FROM kv WHERE k = ?').get(k); return r ? Object.assign(JSON.parse(r.v), { __exp: r.exp }) : null; };
  const cnt = k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  const falhas = () => db.prepare('SELECT linha FROM falhas').all().map(x => x.linha);
  const ini = () => { const r = db.prepare("SELECT v FROM kv WHERE k = 'rff907_ini'").get(); return r ? +r.v : 0; };
  const poeIni = t => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('rff907_ini', String(t), t + 3650 * DIA);
  // o entulho que estava na tabela de verdade em 24/12: 80 linhas encerradas, 60 delas já vencidas, gravadas ANTES das vivas
  const entulho = () => { for (let i = 0; i < 80; i++) poe({ cria: AGORA - (i < 60 ? 6 : 2) * DIA, fim: 'régua completa', semConteudo: 1 }); };
  return { env, S, poe, le, cnt, reg, falhas, ini, poeIni, entulho };
}
const anda = min => { AGORA += min * MIN; };

// ---------- 1. o defeito: 80 linhas antigas encerradas na frente e a linha viva nunca é lida ----------
{ let M = mundo({ env: { B907: '0' } }); M.entulho(); let V = M.poe(); await W.rffRoda(M.env); anda(40); await W.rffRoda(M.env); let R = M.le(V.k);
  T('B907 = 0 → o defeito antigo: a linha viva fica como nasceu (sem t0, passo 0, prox da criação) e nada é cobrado', !R.t0 && !R.passo && R.prox === V.cria + MIN && M.S.envios.length === 0, R);
  M = mundo(); M.entulho(); M.poeIni(T0 - 2 * DIA); V = M.poe(); await W.rffRoda(M.env); R = M.le(V.k);
  T('com o conserto a linha viva é LIDA: acha o conteúdo padrão na conversa e marca a 1ª cobrança para 30 min depois dele', R.t0 === V.cria + MIN && R.prox === V.cria + MIN + 30 * MIN && !R.fim && M.S.envios.length === 0, R);
  anda(25); await W.rffRoda(M.env); R = M.le(V.k);
  T('na hora certa (30 min depois do conteúdo) a 1ª cobrança do desbloqueio sai pelo Zap, para o telefone da linha', M.S.envios.length === 1 && M.S.envios[0].para === V.fone && /onseguiu fazer o desbloqueio no Meu INSS/.test(M.S.envios[0].texto) && R.passo === 1 && M.reg().some(l => /RÉGUA FASE FINAL desbloqueio 1ª cobrança enviada/.test(l)), { e: M.S.envios, R });
  anda(5); await W.rffRoda(M.env);
  T('e não repete na volta seguinte', M.S.envios.length === 1, M.S.envios.length); }

// ---------- 2. a volta da régua: as linhas que ficaram paradas são encerradas SEM cobrança atrasada ----------
{ const M = mundo(); M.entulho();
  const A = M.poe({ cria: T0 - 30 * H }), B = M.poe({ cria: T0 - 3 * H }), C = M.poe({ cria: T0 - 2 * H, h: 'CCCCCCCCCCCCCCCCCCC1' }), D = M.poe({ cria: T0 - 10 * MIN }), E = M.poe({ cria: T0 - 5 * H, cliente: 20 });
  await W.rffRoda(M.env); const a = M.le(A.k), b = M.le(B.k), c = M.le(C.k), d = M.le(D.k), e = M.le(E.k);
  T('1ª volta com o conserto: guarda a hora em que a régua voltou', M.ini() === T0, M.ini());
  T('linha parada há 30 h (com o conteúdo na conversa e o cliente calado): ENCERRADA, e nenhuma cobrança atrasada sai', /a régua ficou sem ser lida desde 23\/12 09:01 \(B907\) → encerrada sem cobrança atrasada/.test(a.fim || '') && !M.S.envios.some(x => x.para === A.fone), { a, e: M.S.envios });
  T('linha parada há 3 h: idem', /\(B907\)/.test(b.fim || '') && !M.S.envios.some(x => x.para === B.fone), b);
  T('linha parada do Botmaker: idem (e o Botmaker nem é lido)', /\(B907\)/.test(c.fim || ''), c);
  T('linha parada em que o cliente já tinha respondido: idem', /\(B907\)/.test(e.fim || ''), e);
  T('NENHUMA mensagem saiu na volta da régua', M.S.envios.length === 0, M.S.envios);
  T('linha nova (10 min): segue a regra de sempre — lida, com a 1ª cobrança marcada para 30 min depois do conteúdo', !d.fim && d.t0 === D.cria + MIN && d.prox === D.cria + 31 * MIN, d);
  T('conta as 4 paradas e registra cada uma como ENCERRADA (não vira chamado do engenheiro)', M.cnt('b907_parada') === 4 && M.reg().filter(l => /RÉGUA FASE FINAL desbloqueio: encerrada — a régua ficou sem ser lida desde/.test(l)).length === 4 && M.falhas().length === 0, { c: M.cnt('b907_parada'), r: M.reg(), f: M.falhas() });
  anda(21); await W.rffRoda(M.env);
  T('21 min depois a linha nova recebe a 1ª cobrança; as encerradas continuam caladas', M.S.envios.length === 1 && M.S.envios[0].para === D.fone, M.S.envios); }

// ---------- 3. no máximo 8 linhas paradas encerradas por volta ----------
{ const M = mundo(); const L = []; for (let i = 0; i < 12; i++) L.push(M.poe({ cria: T0 - (20 + i) * H }));
  await W.rffRoda(M.env); const n1 = L.filter(x => M.le(x.k).fim).length;
  T('12 paradas: a 1ª volta encerra 8', n1 === 8 && M.cnt('b907_parada') === 8 && M.S.envios.length === 0, n1);
  anda(2); await W.rffRoda(M.env);
  T('a 2ª volta encerra as outras 4, sem mandar nada', L.every(x => /\(B907\)/.test(M.le(x.k).fim || '')) && M.cnt('b907_parada') === 12 && M.S.envios.length === 0, L.filter(x => M.le(x.k).fim).length); }

// ---------- 4. depois da volta: cobrança que passou do horário à noite continua saindo assim que der (regra de 08/12) ----------
{ const M = mundo({ agora: Date.UTC(2026, 11, 26, 11, 5, 0) }); M.poeIni(T0);   // sábado 26/12, 08:05; a régua voltou em 24/12 15:00
  const N = M.poe({ cria: Date.UTC(2026, 11, 25, 23, 50, 0) });   // criada 25/12 20:50, conteúdo 20:51; a régua não roda das 21h às 8h
  await W.rffRoda(M.env); const R = M.le(N.k);
  T('linha criada depois da volta da régua e atrasada pela noite: NÃO é encerrada como parada', !/B907/.test(R.fim || ''), R);
  T('e a cobrança atrasada sai às 8h (a mais recente, 1 mensagem só)', M.S.envios.length === 1 && M.S.envios[0].para === N.fone && M.cnt('b907_parada') === 0, { e: M.S.envios, R }); }

// ---------- 5. só linha viva e não vencida; as de vencimento mais antigo primeiro ----------
{ let M = mundo(); M.poeIni(T0 - 2 * DIA);
  const X = M.poe({ cria: T0 - 5 * DIA, exp: T0 - DIA });   // linha viva mas com a validade vencida (lixo que ninguém apagou)
  const Y = M.poe({ cria: T0 - 10 * MIN, fim: 'encerrada à mão', fimComEspaco: 1 });   // encerrada à mão, com espaço depois de "fim":
  await W.rffRoda(M.env);
  T('linha com a validade vencida não é mexida', !M.le(X.k).t0 && !M.le(X.k).fim && M.le(X.k).prox === X.cria + MIN, M.le(X.k));
  T('linha encerrada à mão (texto com espaço) continua encerrada e sem cobrança', M.le(Y.k).fim === 'encerrada à mão' && M.S.envios.length === 0, M.le(Y.k));
  M = mundo(); M.poeIni(T0 - 2 * DIA); const L = []; for (let i = 0; i < 90; i++) L.push(M.poe({ cria: T0 - 10 * MIN, prox: T0 - (i + 1) * 1000 }));   // 90 vivas; a última gravada tem o vencimento mais antigo
  await W.rffRoda(M.env); const lidas = L.filter(x => M.le(x.k).t0).length;
  T('90 linhas vivas: a volta lê 80, e a de vencimento mais antigo (a última gravada) está entre elas', lidas === 80 && !!M.le(L[89].k).t0 && !M.le(L[0].k).t0, { lidas, ult: M.le(L[89].k).t0, pri: M.le(L[0].k).t0 });
  anda(1); await W.rffRoda(M.env);
  T('na volta seguinte as 10 que sobraram são lidas (as já lidas esperam a hora delas)', L.every(x => M.le(x.k).t0), L.filter(x => M.le(x.k).t0).length); }

// ---------- 6. a leitura nova falhou: vale a antiga, sem parar a régua e sem encerrar nada ----------
{ const M = mundo({ quebra: 'NOT LIKE' }); const A = M.poe({ cria: T0 - 30 * H }), D = M.poe({ cria: T0 - 10 * MIN }); let erro = ''; try { await W.rffRoda(M.env); } catch (e) { erro = String(e.message); }
  T('consulta nova recusada pelo banco: a régua não quebra e lê pela consulta antiga', !erro && !!M.le(D.k).t0, { erro, d: M.le(D.k) });
  T('nesse caso nada é encerrado como parada (a regra das paradas só vale com a leitura nova)', !/B907/.test(M.le(A.k).fim || '') && M.cnt('b907_parada') === 0 && M.ini() === 0, M.le(A.k)); }

console.log(`B907: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
