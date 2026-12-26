// Teste SEM ENVIO da B995 (engenheiro 26/12, falhas 4457 e 4447 e final 9647). Dados inventados. uso: node --no-warnings nuvem/teste_b995.mjs (W8SRC=outra cópia)
// Usa os mundos de mentira do teste_b984.mjs (retomada) e do teste_b908.mjs (cancelada), sem repetir o código deles.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const roda = (nome, txt) => { const arq = path.join(AQUI, '.tmp_' + nome + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, txt); try { const r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', W8SRC: SRC }, encoding: 'utf8', timeout: 120000 }); const m = (r.stdout || '').match(/B995R (\d+) (\d+)/); console.log((r.stdout || '').split('\n').filter(l => /^(ERRO|B995R)/.test(l)).join('\n')); if (!m) { console.log((r.stderr || '').slice(0, 1500)); return [0, 1]; } return [+m[1], +m[2]]; } finally { fs.unlinkSync(arq); } };
const TT = "\nlet ok5 = 0, er5 = 0; const T5 = (n, c, i) => { if (c) ok5++; else { er5++; console.log('ERRO: ' + n + ' ' + (i === undefined ? '' : JSON.stringify(i).slice(0, 700))); } };\n", FIM = "\nconsole.log('B995R ' + ok5 + ' ' + er5); process.exit(0);\n";
const corta = (arq, marca) => { const t = fs.readFileSync(path.join(AQUI, arq), 'utf8'), i = t.indexOf(marca); if (i < 0) throw new Error(arq + ' mudou'); return t.slice(0, i); };
// (a) retomada
const t984 = fs.readFileSync(path.join(AQUI, 'teste_b984.mjs'), 'utf8'), L = t984.split('\n').find(l => l.startsWith('async function retoma(')); if (!L) throw new Error('teste_b984 mudou');
const A = roda('ret', corta('teste_b984.mjs', '// (c) retomada') + L + TT + `
const N = (tx, min) => m('comentario', '🧑‍💻 AGENTE NUVEM 13:57 — ' + tx, min), OF = m('atendente', 'a parcela cai', 195);
let M = await retoma([OF, N('SEM ENVIO: já respondida.', 60)]); T5('caso real: resposta antes da parada + nota SEM ENVIO → não chama', G.fogo.length === 0 && M.st('f2') === 'zelok' && M.cnt('b995_nota') === 1, [G.fogo.length, M.st('f2')]);
await retoma([OF, N('SEM ENVIO: já respondida.', 60), m('usuario', 'e aí?', 30)]); T5('cliente falou depois da nota: chama', G.fogo.length === 1);
await retoma([OF, N('SEM ENVIO: já respondida.', 190)]); T5('nota antes da parada: chama', G.fogo.length === 1);
await retoma([OF, N('RESPONDI. Próximo: esperar.', 60)]); T5('nota sem SEM ENVIO: chama', G.fogo.length === 1);
await retoma([OF, m('comentario', '☁️ NUVEM 13:00 — SEM ENVIO', 60)]); T5('nota que não é do agente: chama', G.fogo.length === 1);
await retoma([OF, N('SEM ENVIO: já respondida.', 60)], { B995: '0' }); T5('B995 = 0: chama', G.fogo.length === 1);` + FIM);
// (b) motivo da cancelada
const t908 = corta('teste_b908.mjs', '// ───────── 1. recusa908').replace("fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8')", "fs.readFileSync(process.env.W8SRC, 'utf8')").replace('/tmp/worker_b908_teste.mjs', '/tmp/worker_b995_teste.mjs').replace('/tmp/worker_b908_teste.mjs', '/tmp/worker_b995_teste.mjs').replace("source: src || 'API',", "source: src || 'API', status_label: globalThis.__lab995 || 'CANCELADA',");
const B = roda('canc', t908 + TT + `
const R = '28 - CANCELADO - Operação reprovada por política interna  | INCLUSAO PELA WEB';
const faz = async (obs, env, lab) => { globalThis.__lab995 = lab; const w = mundo(); w.S.obs = { 501: obs }; Object.assign(w.env, env || {}); const P = await W.f2Pega(w.env, FONE); P.propNc = 501; P.cliT = AGORA - 5 * MIN; w.poePedido(P); await W.f2Cancelada(w.env, P); return w; };
let w = await faz([['28 - CANCELADO'], [R], [F12]]); T5('caso real: recusa só nas observações → refaz no C6', w.S.dig.length === 1 && w.S.dig[0].banco === 'C6' && /reprovada por política/i.test(w.S.dig[0].canc1.motivo) && w.cnt('b995_mot') === 1, [w.S.dig, w.notas()]);
w = await faz([['28 - CANCELADO'], [F12]]); T5('sem recusa nas observações: não refaz', w.S.dig.length === 0 && /o motivo não é recusa/.test(w.notas()[0] || ''), w.notas());
w = await faz([[CCLI], [F12]]); T5('cancelada pelo cliente: não refaz', w.S.dig.length === 0);
w = await faz([['CANCELADO - reprovada a pedido do cliente']]); T5('fala do cliente no texto: não refaz', w.S.dig.length === 0);
w = await faz([[R]], {}, 'ANDAMENTO'); T5('linha que não é da etapa cancelada: não refaz', w.S.dig.length === 0);
w = await faz([[R]], { B995: '0' }); T5('B995 = 0: não refaz', w.S.dig.length === 0);` + FIM);
// (c) convite
const s = fs.readFileSync(SRC, 'utf8'), ex = (s.match(/const soTroca = (rs9\.every\(.*?\));(?: {3}\/\* B995|\n| )/) || [])[1]; let ok = A[0] + B[0], er = A[1] + B[1];
const f = new Function('rs9', 'env', "const b995On = env => String((env && env.B995) || '1') !== '0'; return " + ex); for (const [n, r, e, q] of [['só troca', ['port'], {}, true], ['troca + aumento', ['port', 'aumento'], {}, false], ['só aumento', ['aumento'], {}, false], ['margem', ['margem'], {}, false], ['desligada', ['aumento'], { B995: '0' }, true]]) { if (f(r.map(tipo => ({ tipo })), e) === q) ok++; else { er++; console.log('ERRO: convite ' + n); } }
console.log('teste_b995: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
