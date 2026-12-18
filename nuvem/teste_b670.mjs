// Teste SEM ENVIO da B670 (cliente que volta: a nuvem acha o CPF no histórico antes de tratar como novo). uso: node --no-warnings nuvem/teste_b662.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { cpfHist670, ZR_CPF_CAMPO, kvGet1438 };\n';
fs.writeFileSync('/tmp/worker_b670_teste.mjs', src); const W = await import('/tmp/worker_b670_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 600)); } };
const CPF1 = '11144477735', CPF2 = '52998224725', CONV = 'a'.repeat(24), ANT = 'b'.repeat(24), CID = 'c'.repeat(24), FONE = '5521900000000';
function mk(st, envX) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)'); db.exec('CREATE TABLE lt (fone TEXT, cpf TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT, t INTEGER)'); for (const t of ['aum', 'f2', 'clt']) db.exec(`CREATE TABLE ${t} (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)`);
  if (st.lt) db.prepare('INSERT INTO lt (fone, cpf, t) VALUES (?, ?, ?)').run(FONE, st.lt, Date.now());
  const DB = { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } }, async run() { let c = 0; try { c = db.prepare(sql).run(...a).changes; } catch (e) {} return { success: true, meta: { changes: c } }; } }; return q; }, async batch(l) { return Promise.all(l.map(x => x.run())); }, async exec() {} };
  const KVm = new Map(); const KV = { async get(k) { return KVm.has(k) ? KVm.get(k) : null; }, async put(k, v) { KVm.set(k, String(v)); }, async delete(k) { KVm.delete(k); }, async list() { return { keys: [] }; } };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 't', DB, KV }, envX || {}); const calls = [];
  globalThis.fetch = async (url) => { const u = String(url); calls.push(u); const J = (o, s) => new Response(JSON.stringify(o), { status: s || 200 });
    if (/conversations\/chatId\//.test(u)) return J({ conversation: { _id: CONV, contato: { _id: CID } } });
    if (/\/v2\/contacts\//.test(u)) return J({ contact: { _id: CID, additionalFields: st.campo ? { [W.ZR_CPF_CAMPO]: st.campo } : {} } });
    if (/\/history$/.test(u)) return J({ items: [{ _id: CONV }, { _id: ANT }] });
    let m = u.match(/conversations\/([0-9a-f]{24})\/messages/); if (m) return J({ messages: (st.msgs || {})[m[1]] || [] });
    if (/\/proposals\?search=/.test(u)) { const x = decodeURIComponent(u.match(/search=([^&]+)/)[1]); const p = (st.nc || {})[x]; return J({ data: p ? [{ bank_reference: { proposal_number: x }, customer: { cpf: p } }] : [] }); }
    return J({}); };
  return { env, calls, KVm }; }
const msg = (autor, txt) => ({ autor, mensagem: { mensagem: txt }, createdAt: new Date().toISOString() });
// 1. CPF no campo do contato do Zap
{ const X = mk({ campo: CPF1 }); const r = await W.cpfHist670(X.env, CONV, FONE, false); T('B670 acha o CPF no contato do Zap', r === CPF1, r); T('B670 guarda em cpf_f_ para a próxima vez', (await W.kvGet1438(X.env, 'cpf_f_21900000000')) === CPF1, [...X.KVm.keys()]); }
// 2. CPF nas tabelas da nuvem (lt) por telefone
{ const X = mk({ lt: CPF2 }); T('B670 acha o CPF nas tabelas da nuvem', (await W.cpfHist670(X.env, CONV, FONE, false)) === CPF2); }
// 3. o cliente mandou o CPF formatado numa conversa ANTERIOR
{ const X = mk({ msgs: { [ANT]: [msg('atendente', 'Me manda o CPF'), msg('usuario', 'meu cpf é 111.444.777-35')] } }); T('B670 acha o CPF que o cliente mandou (formatado) na conversa anterior', (await W.cpfHist670(X.env, CONV, FONE, false)) === CPF1); }
// 4. caso real: nunca mandou CPF, mas já teve proposta C6 (nº na nota) → New Corban pelo nº da proposta
{ const X = mk({ msgs: { [ANT]: [msg('comentario', '🤖 ROBÔ 21:51 — LINK ENVIADO C6 R$ 23.854,15 nº 980000123.'), msg('usuario', 'Clique Aqui')] }, nc: { '980000123': CPF2 } }); const r = await W.cpfHist670(X.env, CONV, FONE, false);
  T('B670 já teve proposta → CPF pelo nº da proposta no New Corban', r === CPF2, { r, c: X.calls }); T('B670 busca pelo nº da proposta, nunca pelo telefone', X.calls.some(u => /search=980000123&search_type=bank_proposal_id/.test(u)) && !X.calls.some(u => /search_type=(phone|telefone)/.test(u)), X.calls); }
// 5. sem nada no histórico → '' (segue como cliente novo)
{ const X = mk({ msgs: { [ANT]: [msg('usuario', 'oi'), msg('atendente', 'liga no 21 97965-0000')] } }); T('B670 sem histórico → vazio (cliente novo)', (await W.cpfHist670(X.env, CONV, FONE, false)) === ''); }
// 6. número de telefone na conversa não vira "proposta"
{ const X = mk({ msgs: { [ANT]: [msg('usuario', 'meu outro numero 979650000')] }, nc: { '979650000': CPF1 } }); T('B670 telefone de 9 dígitos não vira nº de proposta', (await W.cpfHist670(X.env, CONV, FONE, false)) === '' && !X.calls.some(u => /search=979650000/.test(u)), X.calls); }
// 7. semNC → não consulta o New Corban
{ const X = mk({ msgs: { [ANT]: [msg('comentario', 'nº 980000123')] }, nc: { '980000123': CPF2 } }); T('B670 sem New Corban (semNC) → não consulta', (await W.cpfHist670(X.env, CONV, FONE, true)) === '' && !X.calls.some(u => /proposals/.test(u))); }
// 8. chave
{ const X = mk({ campo: CPF1 }, { CPF_HIST: '0' }); T('B670 CPF_HIST = 0 → como antes', (await W.cpfHist670(X.env, CONV, FONE, false)) === '' && X.calls.length === 0); }
// 9. CPF inválido no campo não vale
{ const X = mk({ campo: '12345678900' }); T('B670 CPF inválido não vale', (await W.cpfHist670(X.env, CONV, FONE, false)) === ''); }
console.log(`RESULTADO: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
