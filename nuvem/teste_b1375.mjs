// B1375 (falha 6233) e B1377 (falha 6222). SEM ENVIO; dados inventados; mundos do teste_b1105 e do teste_b1322.
// uso: node --no-warnings nuvem/teste_b1375.mjs (WORKER=/pasta/worker.js para outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), WK = path.resolve(process.env.WORKER || path.join(AQUI, 'worker.js')); let ruim = 0;
function roda(nome, molde, ate, novo, tz) { const t0 = fs.readFileSync(path.join(AQUI, molde), 'utf8'), i = t0.indexOf(ate); if (i < 0) throw new Error(molde + ' mudou');
  const c = t0.slice(0, i) + novo + "\nconsole.log('" + nome + ": ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);"; const arq = path.join(AQUI, '.tmp_b1375_' + nome + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, c);
  let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { encoding: 'utf8', timeout: 160000, env: Object.assign({}, process.env, { WORKER: WK, W8SRC: WK, TZ: tz }) }); } finally { fs.unlinkSync(arq); } console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); if (r.status !== 0) ruim = 1; }
roda('b1375', 'teste_b1105.mjs', "async function ini({ env = {}", `
const vai = async (tx, { autor = 'usuario', atras = 1, env = {}, conv } = {}) => { const w = mundo({ env: Object.assign({ INSS_CLT: '1' }, env) }); w.db.exec('CREATE TABLE IF NOT EXISTS cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))'); w.M.conv = conv || [m(autor, tx, atras)]; const r = await W.cltDoInss(w.env, { fone: '5531900000001', fEnvio: '5531900000001', sid: 'sess', conv: 'c'.repeat(24), nome: 'Joana', cpf: '52998224725', ag: Date.now(), E: {}, L: async () => {} }); return { r, w, clt: !!r || w.M.etq.includes(W.CLT_ET) || w.M.sims.length > 0 }; };
let k = await vai('Uai\\nSou professora aposentada estado Minas Gerais.\\nPreciso de um empréstimo\\n3000.00\\nConsigo'); T('caso real: sem CLT, sem etiqueta e sem mensagem', !k.clt && !k.w.M.msgs.length, k.w.M);
for (const t of ['Sou servidora pública', 'sou funcionário público estadual', 'Sou aposentada pela prefeitura', 'aposentado do município de Betim', 'sou servidor do estado']) { k = await vai(t); T('servidor: ' + t, !k.clt); }
for (const t of ['Bom dia, quero um empréstimo', 'não sou servidora pública', 'não sou aposentada do estado', 'sou aposentada, estado civil casada', 'sou aposentada estado civil viúva', 'vocês fazem para servidor público?', 'Sou CLT, trabalho no comércio']) { k = await vai(t); T('segue para o CLT: ' + t, k.clt); }
k = await vai('Sou servidora pública', { autor: 'bot' }); T('fala nossa não vale', k.clt);
k = await vai('Sou servidora pública', { atras: 25 * 60 }); T('fala de mais de 24 h não vale', k.clt);
k = await vai('Sou servidora pública', { env: { B1375: '0' } }); T('B1375 = 0: como era', k.clt);
`, 'America/Sao_Paulo');
roda('b1377', 'teste_b1322.mjs', "const EX = {", `
const conf = M => !!M.P.pos.w40, Z = { sobra: 0 }; let M;
for (const t of ['Já tinha caído', 'ja tinha caido', 'Já havia entrado na conta', 'tinha caído sim, obrigado']) { M = cena(Z); await M.diz(t); T('confirma: ' + t, conf(M) && !M.ag.length, [M.P.pos, M.ag]); }
for (const t of ['Não tinha caído', 'já tinha caído?', 'ainda não tinha caído', 'quando já tinha caído eu aviso', 'obrigado', 'caído']) { M = cena(Z); await M.diz(t); T('não confirma: ' + t, !conf(M), M.P.pos); }
M = cena(Z, { B1377: '0' }); await M.diz('Já tinha caído'); T('B1377 = 0: como era', !conf(M) && M.ag.length > 0);
`, 'UTC');
process.exit(ruim);
