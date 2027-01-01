// Teste SEM ENVIO da B1480 (engenheiro 01/01, falhas 6664 e 6665): "não vou te mandar mais" não é promessa. Dados inventados, no mundo de mentira do teste_b1309. uso: node --no-warnings nuvem/teste_b1480.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || process.env.WORKER || path.join(AQUI, 'worker.js'); let falhou = 0;
function roda(nome, de, corte, corpo) { const t = fs.readFileSync(path.join(AQUI, de), 'utf8'), i = t.indexOf(corte); if (i < 0) throw new Error(de + ' mudou'); const arq = path.join(AQUI, '.tmp_' + nome + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, t.slice(0, i).replaceAll('/tmp/worker_', '/tmp/worker_' + nome + '_') + corpo + "\nconsole.log('teste_" + nome + ": ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);\n"); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', W8SRC: SRC, WORKER: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); } console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); if (r.status !== 0) falhou = 1; }
roda('b1480', 'teste_b1309.mjs', "let M = mundo({ ms: [U, P] });", String.raw`
const Z = async (x, env) => { const M = mundo({ ms: [U, m('atendente', BR(21, 11), x)], env }); await M.zel(); return prom(M); };
const D = 'Te peço desculpa de verdade 🙏 Foi falha nossa.\n\nNão vou te mandar mais proposta nem link. Se quiser me contar mais alguma coisa, eu leio e respondo aqui 💛';
T('caso real: pedido de desculpa não chama', await Z(D) === 0);
T('B1480 = 0: o defeito aparece', await Z(D, { B1480: '0' }) === 1);
T('não vamos enviar mais: não chama', await Z('Combinado, não vamos te enviar mais ofertas.') === 0);
T('promessa de verdade: chama', await Z('Certo! Vou te mandar o link agora.') === 1);
T('negação e promessa juntas: chama', await Z('Não vou te mandar mais aquele link. Já estou preparando o novo.') === 1);
T('negação e vou te mandar juntas: chama', await Z('Não vou te mandar o antigo, vou te mandar o novo link.') === 1);
`);
process.exit(falhou);
