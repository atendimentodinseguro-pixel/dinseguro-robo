// Teste SEM ENVIO da B1490 (engenheiro 01/01, falha 6688): agente encerrou depois da última mensagem do cliente → a varredura do bot não entrega o CPF de novo. Dados inventados, no mundo de mentira do teste_b840. uso: node --no-warnings nuvem/teste_b1490.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const t = fs.readFileSync(path.join(AQUI, 'teste_b840.mjs'), 'utf8'), i = t.indexOf('// ---------- 0. o defeito'); if (i < 0) throw new Error('teste_b840 mudou');
const cab = t.slice(0, i).replaceAll('/tmp/worker_b840_teste', '/tmp/worker_b1490_' + process.pid).replace("new URL('./worker.js', import.meta.url).pathname", JSON.stringify(SRC));
const arq = path.join(AQUI, '.tmp_b1490_' + process.pid + '.mjs');
fs.writeFileSync(arq, cab + String.raw`
const enc = (M, min) => M.db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('enc:' + F, JSON.stringify({ t: ag - min * MIN, mot: 'respondido em outra conversa' }), ag + 7 * 864e5);
const cena = async (o = {}) => { const M = mundo(o.env); M.S.msgs = conversa(o.cpf); if (o.enc !== undefined) enc(M, o.enc); await M.entra(); await M.volta(); await M.volta(); return M; }; const RUIM = '11144477734'; let M;
M = await cena({ enc: 7, cpf: RUIM }); T('caso real: CPF errado, encerrado depois da última mensagem → não entrega de novo', M.n623() === 0 && M.cnt('b1490_enc') === 1 && M.linha().feito === 2, { n: M.n623(), c: M.cnt('b1490_enc') });
T('caso real: nada sai para o cliente', M.S.enviadas.length === 0, M.S.enviadas);
T('caso real: motivo no registro', M.reg('bot5').some(l => /p15 caso encerrado/.test(l)), M.reg('bot5'));
M = await cena({ enc: 7, cpf: RUIM, env: { B1490: '0' } }); T('B1490 = 0: o defeito aparece (2 vezes)', M.n623() === 2 && M.cnt('b1490_enc') === 0, M.n623());
M = await cena({ enc: 7 }); T('CPF certo e encerrado → também não', M.n623() === 0, M.n623());
M = await cena({}); T('sem encerramento → consulta como antes', M.n623() === 2 && M.cnt('b1490_enc') === 0, M.n623());
M = await cena({ enc: 10 }); T('cliente escreveu depois do encerramento → como antes', M.n623() === 2 && M.cnt('b1490_enc') === 0, M.n623());
M = await cena({ enc: 7, env: { AG_ENC_AUTO: '0' } }); T('AG_ENC_AUTO = 0 → como antes', M.n623() === 2, M.n623());
console.log('teste_b1490: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`);
let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC' }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); }
console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); process.exit(r.status === 0 ? 0 : 1);
