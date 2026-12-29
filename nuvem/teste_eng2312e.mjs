// Engenheiro 23/12 (falhas 3822, 3823): complemento do SID_RESP. SEM ENVIO; dados falsos. uso: node nuvem/teste_eng2312e.mjs [worker]
process.env.TZ = 'America/Sao_Paulo'; import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const SRC = fs.readFileSync(process.argv[2] || new URL('./worker.js', import.meta.url), 'utf8'); const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'eng')), 'w.mjs');
fs.writeFileSync(tmp, SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { zrSidDe, migZap640, pagoAviso };\n'); const W = await import(tmp);
let e = 0; const T = (n, c, i) => { if (!c) e++; console.log((c ? 'ok   ' : 'ERRO ') + n + (c ? '' : ' ' + JSON.stringify(i ?? '').slice(0, 400))); };
const S = '73955cbc-353c-4b8a-85dd-c5b3c6972751', F = '5511900000232';
function mk(conv) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))');
  const env = { ZR_API_KEY: 'k', NC_TOKEN: 'n', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (x) { return null; } }, async run() { try { return { meta: { changes: db.prepare(sql).run(...a).changes } }; } catch (x) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (x) { return { results: [] }; } } }; return q; } } };
  const posts = []; globalThis.fetch = async (url, o) => { const u = String(url); const R = j => new Response(JSON.stringify(j), { status: 200 });
    if (o && o.method === 'POST') { posts.push({ u, b: String(o.body || '') }); return R({}); }
    if (/conversations\/chatId\//.test(u)) return R({ conversation: { _id: 'c1', ...conv } }); if (/\/messages/.test(u)) return R({ messages: [{ _id: 'm', autor: 'usuario', createdAt: new Date(Date.now() - 3e5).toISOString(), mensagem: { text: 'Pronto' } }] });
    return R({ data: [] }); };
  return { env, posts, zap: () => posts.filter(p => /api\/whatsapp\/message\//.test(p.u) && p.b.includes(F)), wa: () => (db.prepare("SELECT v FROM kv WHERE k = 'wa_ord'").get() || {}).v || '' }; }
T('lê o campo como objeto', W.zrSidDe({ departamento_responsavel_atendimento: { _id: S } }) === S); T('lê o campo como texto', W.zrSidDe({ departamento_responsavel_atendimento: S }) === S);
T('os campos antigos continuam na frente', W.zrSidDe({ departamento: 'A', departamento_responsavel_atendimento: S }) === 'A'); T('sem nada → vazio', W.zrSidDe({}) === '' && W.zrSidDe(null) === '');
{ const m = mk({ departamento_responsavel_atendimento: { _id: S } }); const r = await W.migZap640(m.env, F, 'texto de teste'); T('migZap640 sai pelo número da conversa', r.ok && m.zap().length === 1 && m.zap()[0].u.endsWith(S), { r, p: m.posts }); }
{ const m = mk({}); const r = await W.migZap640(m.env, F, 'texto'); T('sem departamento nenhum → não manda', !r.ok && !m.zap().length, r); }
{ const m = mk({ departamento_responsavel_atendimento: { _id: S } }); const agora = new Date(Date.now() - 6e4 - 3 * 36e5).toISOString().slice(0, 19).replace('T', ' ');
  const d = { id: 7, stage: 'paid', customer: { name: 'EVA TESTE', cpf: '00000000191', phones: [{ area_code: '11', number: '900000232' }] }, proposal: { bank: { name: 'Banco C6' }, product: { name: 'Margem Livre' }, released_amount: 1000 }, bank_reference: { proposal_number: '9', bank_status: 'APROVADA' }, dates: { payment_date: agora }, payment: {} };
  const r = await W.pagoAviso(m.env, 7, d); T('PAGO C6 → sai no Zap, não cai no WhatsApp Web', r === 1 && m.zap().length === 1 && m.zap()[0].u.endsWith(S) && !m.wa(), { r, p: m.posts, wa: m.wa() }); }
T('D91 não monta mais o departamento à mão', !/cX\.sessionId \|\| cX\.departamento/.test(SRC) && !/const sid = cz\.sessionId \|\| cz\.departamento/.test(SRC));
const SRC1199 = SRC.replace(/const sid = zrSidDe\(cz\), t99 = (\(!rep [^;\n]*? : DESB_WA_TX\(nm, bn, rep \? 1 : 0\)); const r = b1199On\(env\) \? await manda1199\(env, sid, f9, t99\) : await zrEnvia\(env, sid, f9, t99\);/, 'const sid = zrSidDe(cz); const r = await zrEnvia(env, sid, f9, $1);');   /* a B1199 (28/12) entrou no meio de um dos trechos */ const TR = JSON.parse(fs.readFileSync(new URL('../tools/deploy/publicar/eng2312e.json', import.meta.url), 'utf8')); if (!process.argv[2]) T('trechos novos 1 vez cada', TR.every(([, y]) => SRC1199.split(y).length === 2));
console.log(e ? e + ' errados' : '0 errados'); process.exit(e ? 1 : 0);
