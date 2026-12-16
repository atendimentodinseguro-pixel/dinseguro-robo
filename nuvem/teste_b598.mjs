// Teste SEM ENVIO do B598/B599 (dados falsos). uso: node --no-warnings nuvem/teste_b598.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { WORKER8, fcReConfere, zrSidDe, avWebVarre };\n';
fs.writeFileSync('/tmp/worker_b598b_teste.mjs', src); const W = await import('/tmp/worker_b598b_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
function mundo(msgs, envx) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (t INTEGER, cat TEXT, linha TEXT)');
  const env = Object.assign({ ZR_API_KEY: 'x', KV: { m: new Map(), async get(k) { return this.m.get(k) ?? null; }, async put(k, v) { this.m.set(k, v); }, async delete(k) { this.m.delete(k); } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envx || {});
  const chamadas = [];
  globalThis.fetch = async (u, o) => { const url = String(u); if (/\/messages/.test(url)) return new Response(JSON.stringify({ messages: msgs }), { status: 200, headers: { 'content-type': 'application/json' } }); chamadas.push(url); return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); };
  return { env, db, chamadas }; }
const ag = Date.now(), fo = '5511900000077', cv = '0123456789abcdef01234567';
const poeProm = (w, min) => w.db.prepare('INSERT INTO kv (k, v, exp) VALUES (?, ?, ?)').run('fcre_p' + fo, JSON.stringify({ t: ag - min * 60000, conv: cv, nome: 'Teste' }), ag + 3600000);
const logs = w => w.db.prepare('SELECT linha FROM falhas').all().map(x => x.linha).join(' | ') + ' | ' + w.db.prepare("SELECT v FROM kv WHERE k LIKE 'log:%'").all().map(x => x.v).join(' ') + ' | ' + [...w.env.KV.m.entries()].filter(([k]) => /^log:/.test(k)).map(([k, v]) => v).join(' ');
{ const w = mundo([{ autor: 'usuario', text: '00000000191', createdAt: new Date(ag - 9 * 60000 - 5000).toISOString() }, { autor: 'bot', text: 'Recebi! Já estou vendo quanto o seu benefício libera. Em instantes te mando o valor certinho.', createdAt: new Date(ag - 9 * 60000 + 1000).toISOString() }, { autor: 'usuario', text: 'Ok', createdAt: new Date(ag - 8 * 60000).toISOString() }]); poeProm(w, 9); await W.fcReConfere(w.env); T('P01 promessa sem resposta nossa há 9 min → agente chamado', /PROMESSA DO VALOR/.test(logs(w)), logs(w)); T('P02 a promessa sai da lista', !w.db.prepare("SELECT k FROM kv WHERE k = ?").get('fcre_p' + fo)); }
{ const w = mundo([{ autor: 'bot', text: 'Recebi! Já estou vendo… Em instantes te mando o valor', createdAt: new Date(ag - 9 * 60000 + 1000).toISOString() }, { autor: 'bot', text: 'Fiz a simulação: R$ 1.000,00', createdAt: new Date(ag - 7 * 60000).toISOString() }]); poeProm(w, 9); await W.fcReConfere(w.env); T('P03 a simulação saiu → não chama o agente', !/PROMESSA DO VALOR/.test(logs(w)), logs(w)); }
{ const w = mundo([]); poeProm(w, 3); await W.fcReConfere(w.env); T('P04 antes de 8 min → espera (promessa continua)', !!w.db.prepare("SELECT k FROM kv WHERE k = ?").get('fcre_p' + fo) && !/PROMESSA/.test(logs(w))); }
T('S01 departamento objeto vira o id', W.zrSidDe({ departamento: { _id: 'abc-1', nome: 'Atendimento' } }) === 'abc-1');
T('S02 sessionId texto continua igual', W.zrSidDe({ sessionId: 'uuid-9', departamento: { _id: 'x' } }) === 'uuid-9');
T('S03 department.id', W.zrSidDe({ department: { id: 'd-2' } }) === 'd-2');
const s = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
T('G01 guarda o CPF antes da consulta e apaga quando termina', /g88 = await fcReGuarda\(env, ev, fone/.test(s) && /if \(g88 && !x88\.fcFalhou\)/.test(s));
T('Z01 encerramento: 10 por volta', /\(\+env\.ZJ_POR \|\| 10\)/.test(s));
{ const w = mundo([]); const ag2 = Date.now(); w.db.prepare("INSERT INTO kv (k, v, exp) VALUES ('batida_viva', ?, ?)").run(String(ag2 - 60000), ag2 + 3600000); w.db.prepare("INSERT INTO kv (k, v, exp) VALUES ('av_web', ?, ?)").run(JSON.stringify([{ h: 'AVN_x1', t: ag2 - 20 * 60000, titulo: 'Teste A', detalhe: 'd' }]), ag2 + 3600000); await W.avWebVarre(w.env, [], []); const fic = JSON.parse(w.db.prepare("SELECT v FROM kv WHERE k = 'av_web'").get().v); T('A01 computador ligado e sem confirmação → aviso fica no WhatsApp Web (sem modelo pago)', fic.length === 1 && !w.chamadas.some(u => /whatsapp\/message/.test(u)), { fic, ch: w.chamadas }); }
{ const w = mundo([]); const ag2 = Date.now(); w.db.prepare("INSERT INTO kv (k, v, exp) VALUES ('batida_viva', ?, ?)").run(String(ag2 - 30 * 60000), ag2 + 3600000); w.db.prepare("INSERT INTO kv (k, v, exp) VALUES ('av_web', ?, ?)").run(JSON.stringify([{ h: 'AVN_x2', t: ag2 - 20 * 60000, titulo: 'Teste B', detalhe: 'd' }]), ag2 + 3600000); await W.avWebVarre(w.env, [], []); T('A02 computador desligado → vai pelo modelo', w.chamadas.some(u => /whatsapp\/message/.test(u)), w.chamadas); }
T('B600 trava do sem margem deixa passar a volta da garantia/agente', /\(x\.fcRe \|\| x\.agenteCpf\) && String\(env\.SEMM_REFAZ/.test(s));
console.log('teste_b598: ' + ok + ' certos · ' + er + ' errados');
