// Teste SEM ENVIO da B1030 (engenheiro 27/12, falhas 4563 e 4572). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1030.mjs (W8SRC=outra cópia)
// Usa o mundo de mentira do teste_b979.mjs (zelador), sem repetir o código dele.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const t979 = fs.readFileSync(path.join(AQUI, 'teste_b979.mjs'), 'utf8'), c1 = t979.indexOf('const S = [['); if (c1 < 0) throw new Error('teste_b979 mudou');
const corpo = t979.slice(0, c1).replace('export { zelUm,', 'export { nota936, zelUm,') + `
const LK = '6b0b477be2fe0358135f1ea4', SI = '6b0b477be2fe0358135f1ea3';
const AU = 'Pronto! Sua pré-proposta do aumento ficou em R$ 1.867,08. É só abrir o link: https://facta.ly/aaa', EM = 'Sua proposta está pronta: https://facta.ly/bbb', AS = '☁️ NUVEM 18:03 — AUMENTO DE SALÁRIO — ASSINOU a pré-proposta do aumento FACTA nº 1 (R$ 1.867,08). Etiqueta 05 D.';
const U = m('usuario', 'sim', 310), z = async (msgs, st, env) => { G.st = st; const w = await roda({ msgs: msgs.slice().sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)), env }); const card = G.ped.filter(u => /card|crm/i.test(u) && !/^GET/.test(u)).length; return { w, enviou: w.enviou, n: w.cnt('b1030_aum'), lk: /link de proposta na conversa e card/.test(w.reg('zel')), reg: w.reg('zel') }; };
let r = await z([U, m('bot', AU, 300), nota(AS, 280)], SI); T('caso real: o card não volta para Link enviado', !r.lk, r.reg);
r = await z([U, m('bot', AU, 300), nota(AS, 280)], LK); T('card já em Link enviado: conta como andamento, sem toque', r.n === 1 && !r.enviou, r.reg);
r = await z([U, m('bot', AU, 300)], SI); T('aumento sem assinatura: card sobe como antes', r.lk && r.n === 0, r.reg);
r = await z([U, m('bot', EM, 305), m('bot', AU, 300), nota(AS, 280)], SI); T('tem link de outra proposta: como antes', r.lk, r.reg);
r = await z([U, m('bot', AU, 300), nota(AS, 280), m('bot', AU, 200)], SI); T('link do aumento mais novo que a assinatura: como antes', r.lk, r.reg);
r = await z([U, m('bot', AU, 300), nota(AS, 280)], SI, { B1030: '0' }); T('B1030 = 0: como antes', r.lk, r.reg);
/* (a) RESOLVIDO */
async function res(tx, x) { const w = mundo(x); w.db.exec('CREATE TABLE pst (k TEXT PRIMARY KEY, tipo TEXT, org TEXT, ja INTEGER, nome TEXT, fone TEXT, cpf TEXT, banco TEXT, num TEXT, nid TEXT, fase TEXT, tx TEXT, det TEXT, t0 INTEGER, t1 INTEGER, vez INTEGER, sai INTEGER, fim INTEGER, mot TEXT)'); const p = (k, org, fone, min) => w.db.prepare("INSERT INTO pst (k, tipo, org, fone, tx, t0, t1, fim, mot) VALUES (?, 'banco', ?, ?, 'x', 1, ?, 0, '')").run(k, org, fone, Date.now() - min * MIN);
  p('erro', 'erro', F, 60); p('recusa', 'recusa', F, 60); p('novo', 'erro', F, 1); p('doc', 'doc', F, 60); p('outro', 'erro', '5511900001111', 60); const g = w.env.DB.prepare; w.env.DB.prepare = sql => { const q = g(sql), b = q.bind; q.bind = (...a) => b(...(/\\?\\d/.test(sql) ? a.slice(0, Math.max(...[...sql.matchAll(/\\?(\\d+)/g)].map(y => +y[1]))) : a)); return q; }; w.env.LISTA = '1'; await W.nota936(w.env, F, CV, [nota(tx, 5)], Date.now()); return { f: w.db.prepare('SELECT k FROM pst WHERE fim > 0 ORDER BY k').all().map(y => y.k).join(), n: w.cnt('b1030_resolv') }; }
const RS = AGN + 'SEM ENVIO\\nSTEFANY: RESOLVIDO — cliente avisada\\n⛔ NUVEM: não digitar a troca'; let q = await res(RS); T('RESOLVIDO fecha erro e recusa de antes da nota, só deste cliente', q.f === 'erro,recusa' && q.n === 2, q);
q = await res(AGN + 'STEFANY: PENDENTE — decidir a conta'); T('PENDENTE não fecha erro nem recusa', !/erro|recusa/.test(q.f), q); q = await res(AGN + 'nada para ela'); T('nota sem STEFANY: não fecha', q.f === '', q); q = await res(RS, { B1030: '0' }); T('B1030 = 0: como antes', q.f === '', q);
console.log('teste_b1030: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1030_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
