// Teste SEM ENVIO da B1268 (engenheiro 29/12, final 1840): dois benefícios, dois extratos seguidos → a conta do aumento usa a base do benefício do atendimento. Dados inventados.
// uso: node --no-warnings nuvem/teste_b1268.mjs  (W8SRC=outra cópia)
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url), 'utf8'); const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'b1268')), 'w.mjs');
const a0 = 'const d = await f2ExtratoBaixa(env, A); R = d.erro ? d : await extratoLe1687(d.b);'; if (SRC.split(a0).length !== 2) throw new Error('trecho da leitura mudou');
fs.writeFileSync(tmp, SRC.replace('export default {', 'const WORKER8 = {').replace(a0, 'R = await globalThis.__le(A);') + '\nexport { f2ExtratoVe, livro968, ext825, ext825De, aumLe };\n'); const W = await import(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 700)); } };
const CPF = '01234567890', FONE = '5511970001268', CONV = 'aaaaaaaaaaaaaaaaaaaa1268', PEN = '1111111111', INV = '2222222222', AG = Date.now();
const R = (nb, base, disp, x) => Object.assign({ ok: 1, nb, disp, base, consig: 567.35, bloq: 0, ctr: [{ contrato: '1' + nb, banco: 'X', parcela: 10 }], cbcV: 1, excl: [], tab: {}, emitT: AG - 3600000, emit: '29/12/2026' }, x);
const pdf = (nome, seg) => ({ autor: 'usuario', createdAt: new Date(AG - seg * 1000).toISOString(), mensagem: { type: 'document', url: 'https://s3.x/uploads/' + nome, fileName: nome, mimetype: 'application/pdf' } });
async function vai(msgs, ler, o = {}) { const db = new DatabaseSync(':memory:'), M = new Map(); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)');
  globalThis.__le = async A => ler[A.nome];
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return M.has(k) ? M.get(k) : null; }, async put(k, v) { M.set(k, String(v)); }, async delete(k) { M.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  globalThis.fetch = async (u, op) => /conversations\/[0-9a-f]{24}\/messages/.test(String(u)) && (!op || !op.method || op.method === 'GET') ? new Response(JSON.stringify({ messages: msgs })) : new Response('{}');
  const P = Object.assign({ st: 'gente', fone: FONE, fEnvio: FONE, sid: '', conv: CONV, nome: 'Cliente Teste', nm: 'Cliente', cpf: CPF, esp: '21', idade: 50, semMargem: 1, nb: PEN, ficha: { nome: 'CLIENTE TESTE', nascimento: '10/05/1976', beneficio: PEN, ddb: '01/02/2015', renda: 1621 } }, o.P || {});
  db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, P.st, AG, JSON.stringify(P));
  const ref = { fone: FONE, fEnvio: FONE, conv: CONV, sid: '', nome: 'Cliente Teste' }, EX = await W.f2ExtratoVe(env, ref); if (o.mexe) await o.mexe(env, M);
  const de = await W.ext825De(env, P), r = await W.ext825(env, ref, EX); let A = null; try { A = await W.aumLe(env, FONE); } catch (e) {} const c = db.prepare("SELECT SUM(n) AS n FROM cnt WHERE k = 'b1268_ben'").get();
  return { nb: EX && EX.nb, de, r, base: A && A.b825 && A.b825.base, st: A && A.st, n: Number((c && c.n) || 0) }; }
const p1 = pdf('pensao.pdf', 83), p2 = pdf('invalidez.pdf', 60), LE = { 'pensao.pdf': R(PEN, 1621, 0.22), 'invalidez.pdf': R(INV, 1684.27, 0.05) };
let r = await vai([p1, p2], LE);
T('o último PDF continua sendo o da invalidez', r.nb === INV, r); T('OFERTA AUMENTO leva a base da pensão', r.de.base === 1621 && r.de.mg && r.de.mg.margem === 0.22, r); T('o aumento da pensão vai sozinho para a agenda', r.r.aum === 'agenda' && r.base === 1621 && r.st === 'agenda', r); T('contador', r.n > 0, r);
r = await vai([p1, p2], LE, { env: { B1268: '0' } }); T('B1268 = 0: como antes', r.de.base === 0 && r.r.aum === '' && !r.st && r.n === 0, r);
r = await vai([p2], LE); T('só o extrato do outro benefício: não inventa base', r.de.base === 0 && r.r.aum === '' && !r.st, r);
r = await vai([p1], LE); T('só o extrato da pensão: como antes', r.de.base === 1621 && r.r.aum === 'agenda' && r.n === 0, r);
r = await vai([p2, p1].map((m, i) => pdf(m.mensagem.fileName, i ? 60 : 83)), LE); T('pensão por último: como antes, sem usar o livro', r.nb === PEN && r.de.base === 1621 && r.r.aum === 'agenda' && r.n === 0, r);
r = await vai([p1, p2], Object.assign({}, LE, { 'pensao.pdf': R(PEN, 1621, 250) })); T('margem livre na pensão: primeiro o empréstimo, não o aumento', r.r.aum === '' && !r.st, r);
const muda = f => async (env, M) => { const k = [...M.keys()].find(x => /^extc_/.test(x)); if (k) { const o = JSON.parse(M.get(k)); o.L.forEach(f); M.set(k, JSON.stringify(o)); return; } const l = await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'extc_%'").first(); if (!l) throw new Error('livro não achado'); const o = JSON.parse(l.v); o.L.forEach(f); await env.DB.prepare('UPDATE kv SET v = ?1 WHERE k = ?2').bind(JSON.stringify(o), l.k).run(); };
r = await vai([p1, p2], LE, { mexe: muda(x => { x.e = AG - 40 * 3600000; }) }); T('leitura de mais de 36 h não vale para a base', r.de.base === 0 && !r.st, r);
r = await vai([p1, p2], LE, { mexe: muda(x => { delete x.base; delete x.disp; }) }); T('livro guardado antes desta versão: como antes, sem erro', r.de.base === 0 && !r.st, r);
r = await vai([p1, p2], LE, { P: { nb: '', ficha: { nome: 'X', renda: 1621 } } }); T('benefício do atendimento desconhecido: não usa o livro', r.n === 0, r);
console.log('teste_b1268: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
