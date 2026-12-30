// B1359 (falha 6159): Quali recusou o aumento pela idade com 71 anos → OFERTA AUMENTO sai pela FACTA. SEM ENVIO; dados inventados; mundo do teste_b1230.mjs.
// uso: node --no-warnings nuvem/teste_b1359.mjs (WORKER=/pasta/worker.js para outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), WK = path.resolve(process.env.WORKER || path.join(AQUI, 'worker.js'));
const t0 = fs.readFileSync(path.join(AQUI, 'teste_b1230.mjs'), 'utf8'), c1 = t0.indexOf('const J = h =>'); if (c1 < 0) throw new Error('teste_b1230 mudou');
let c = t0.slice(0, c1); const tr = (a, b) => { if (c.split(a).length !== 2) throw new Error('molde: ' + a); c = c.replace(a, () => b); };
tr("new URL('./worker.js', import.meta.url).pathname", JSON.stringify(WK)); tr('export { agFaz, aumLe }', 'export { agFaz, aumLe, aumConfere }'); tr("troca('export default {', 'const WK = {');", "troca('export default {', 'const WK = {'); troca('async function aumAgente(', 'async function aumAgente(env, A, t) { globalThis.__AG.push(t); }\\nasync function aumAgenteReal(');"); tr('globalThis.__B = [];', 'globalThis.__B = []; globalThis.__AG = [];'); tr('idade: 73', 'idade: o.id || 71'); tr("esp: '41', nb", "esp: o.esp || '41', nb");
tr("if (/newcorban/.test(u)) return", "if (/integrations\\/operations/.test(u)) { S.ops = (S.ops || 0) + 1; if (o.cai) return R({ message: 'x' }, 500); return R({ data: o.op || {} }); } if (/newcorban/.test(u)) return");
c += `
const REC = m => ({ status: 'failed', error: { bank_message: m } }), ID = 'O contrato deve terminar antes de o cliente completar 81 anos';
const A = (o = {}) => Object.assign({ st: 'agente', tOf: T0 - 125 * H, opId: 77, idade: 71, esp: '41' }, o), saiu = M => M.S.zap.some(x => /aumento/i.test(x) && /SIM/.test(x)), banco = () => globalThis.__B.map(x => x.banco).join();
let M = await (await mundo({ aum: A(), op: REC(ID) })).pede(); T('caso real: registro antigo, 71 anos → sai pela FACTA', saiu(M) && banco() === 'FACTA' && M.aum().st === 'oferta' && M.aum().qId === 1 && M.cnt('b1359_oferta') === 1, [M.r, M.S, M.log().slice(-600)]);
M = await (await mundo({ aum: A({ qId: 1 }) })).pede(); T('já marcado: sai sem reler o banco', saiu(M) && banco() === 'FACTA' && !M.S.ops, M.log().slice(-400));
M = await (await mundo({ aum: A(), op: REC('Conta inválida') })).pede(); T('outra recusa: como era', !saiu(M) && /já está em agente/.test(M.log()), M.log().slice(-300));
M = await (await mundo({ aum: A(), cai: 1 })).pede(); T('New Corban não respondeu: não oferece', !saiu(M) && !M.aum().qId, M.log().slice(-300));
M = await (await mundo({ aum: A({ opId: null }) })).pede(); T('sem digitação: como era', !saiu(M));
M = await (await mundo({ aum: A({ proposta: 'QUA0001' }), op: REC(ID) })).pede(); T('com proposta: não oferece', !saiu(M));
M = await (await mundo({ aum: A({ st: 'link', qId: 1 }) })).pede(); T('link vivo: não oferece', !saiu(M));
M = await (await mundo({ aum: A({ idade: 72 }), id: 72 })).pede(); T('72 anos parado no agente (B1090): o pedido agora passa', saiu(M) && banco() === 'FACTA' && !M.S.ops, M.log().slice(-400));
M = await (await mundo({ aum: A({ cpf: '99999999999', qId: 1 }) })).pede(); T('marca de outro CPF não troca o banco', !saiu(M) && !globalThis.__B.length, banco());
M = await (await mundo({ aum: A({ qId: 1, esp: '32' }), esp: '32' })).pede(); T('invalidez: fora desta mudança', !saiu(M));
M = await (await mundo({ aum: A(), op: REC(ID), env: { B1359: '0' } })).pede(); T('desligada: como era', !saiu(M) && /já está em agente/.test(M.log()));
M = await (await mundo({ aum: A(), op: REC(ID), env: { B1090: '0' } })).pede(); T('B1090 = 0 também segura', !saiu(M));
for (const [n, m, on] of [['recusa nova pela idade', ID, 1], ['recusa nova por outro motivo', 'Conta inválida', 0]]) { M = await mundo({ aum: A({ st: 'dig' }), op: REC(m) }); await W.aumConfere(M.env, M.aum(), false); const x = M.aum(), g = globalThis.__AG; T(n, x.st === 'agente' && !!x.qId === !!on && g.length === 1 && /OFERTA AUMENTO/.test(g[0]) === !!on && !M.S.zap.length, [x, g]); }
console.log('teste_b1359: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);`;
const arq = path.join(AQUI, '.tmp_b1359_' + process.pid + '.mjs'); fs.writeFileSync(arq, c); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { encoding: 'utf8', timeout: 160000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
