// Teste SEM ENVIO da B1473 (engenheiro 01/01, falha 6646). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1473.mjs (W8SRC=outra cópia)
// Usa o mundo de mentira do teste_b979.mjs (zelador), sem repetir o código dele.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const t979 = fs.readFileSync(path.join(AQUI, 'teste_b979.mjs'), 'utf8'), c1 = t979.indexOf('const S = [['); if (c1 < 0) throw new Error('teste_b979 mudou');
const corpo = t979.slice(0, c1).replace('export { zelUm,', 'export { nota936, zelUm,').replace(`'{"st":"of"}'`, 'JSON.stringify(aum)') + `
const LK = '6b0b477be2fe0358135f1ea4', SI = '6b0b477be2fe0358135f1ea3';
const AU = 'Pronto! Sua pré-proposta do aumento ficou em R$ 1.867,08. É só abrir o link: https://facta.ly/aaa', EM = 'Sua proposta está pronta: https://facta.ly/bbb', AS = '☁️ NUVEM 18:03 — AUMENTO DE SALÁRIO — ASSINOU a pré-proposta do aumento FACTA nº 1 (R$ 1.867,08). Etiqueta 05 D.';
const U = m('usuario', 'sim', 310), z = async (msgs, st, env) => { G.st = st; const w = await roda({ msgs: msgs.slice().sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)), env }); const card = G.ped.filter(u => /card|crm/i.test(u) && !/^GET/.test(u)).length; return { w, enviou: w.enviou, n: w.cnt('b1030_aum'), lk: /link de proposta na conversa e card/.test(w.reg('zel')), reg: w.reg('zel') }; };
const AG = Date.now(), reg = (min, st) => ({ fone: F, st: st || 'aguarda', tAss: AG - min * MIN, proposta: '1', banco: 'FACTA' });
const y = async (msgs, st, aum, env) => { G.st = st; const w = await roda({ msgs: msgs.slice().sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)), env, aum }); return { n: w.cnt('b1030_aum'), n73: w.cnt('b1473_reg'), lk: /link de proposta na conversa e card/.test(w.reg('zel')), enviou: w.enviou, reg: w.reg('zel').slice(0, 400) }; };
let r = await y([U, m('bot', AU, 300)], SI, reg(280)); T('caso real: nota na fila, o card não vai para Link enviado', !r.lk && r.n73 > 0, r);
r = await y([U, m('bot', AU, 300)], LK, reg(280)); T('card em Link enviado: andamento, sem cobrar o link', r.n === 1 && !r.enviou, r);
r = await y([U, m('bot', AU, 300)], SI, reg(280), { B1473: '0' }); T('B1473 = 0: como era', r.lk && !r.n73, r);
r = await y([U, m('bot', AU, 300)], SI, reg(280), { B1030: '0' }); T('B1030 = 0: como era', r.lk && !r.n73, r);
r = await y([U, m('bot', AU, 300)], SI); T('sem registro do aumento: como era', r.lk && !r.n73, r);
r = await y([U, m('bot', AU, 300)], SI, reg(280, 'link')); T('aumento ainda em link (sem assinar): não conta como assinado (o zelador nem age, igual a antes)', !r.n && !r.n73, r);
r = await y([U, m('bot', EM, 305), m('bot', AU, 300)], SI, reg(280)); T('tem link de outra proposta: como era', r.lk && !r.n73, r);
r = await y([U, m('bot', AU, 300), m('bot', AU, 200)], SI, reg(280)); T('link do aumento mais novo que a assinatura: como era', r.lk && !r.n73, r);
r = await y([U, m('bot', AU, 300), nota(AS, 280)], SI, reg(280)); T('com a nota na conversa vale a B1030', !r.lk && !r.n73, r);
console.log('teste_b1473: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1473_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
