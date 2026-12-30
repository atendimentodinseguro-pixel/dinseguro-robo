// B1374 (falha 6226): dois CPFs no mesmo telefone; o aumento recusado de um não segura a OFERTA AUMENTO do outro. SEM ENVIO; dados inventados; mundo do teste_b1230.mjs.
// uso: node --no-warnings nuvem/teste_b1374.mjs (WORKER=/pasta/worker.js para outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), WK = path.resolve(process.env.WORKER || path.join(AQUI, 'worker.js'));
const t0 = fs.readFileSync(path.join(AQUI, 'teste_b1230.mjs'), 'utf8'), c1 = t0.indexOf('const J = h =>'); if (c1 < 0) throw new Error('teste_b1230 mudou');
let c = t0.slice(0, c1); const a = "new URL('./worker.js', import.meta.url).pathname"; if (c.split(a).length !== 2) throw new Error('molde'); c = c.replace(a, () => JSON.stringify(WK));
c += `
const D = 24 * H, OUT = '99999999999', A = (o = {}) => Object.assign({ st: 'recusado', cpf: OUT, banco: 'FACTA', tOf: T0 - 7 * D, tMod: T0 - 7 * D, tRec: T0 - 7 * D }, o), saiu = M => M.S.zap.some(x => /aumento/i.test(x) && /SIM/.test(x)); let M;
M = await (await mundo({ aum: A() })).pede(); T('caso real: recusado é do irmão → a oferta dela sai', saiu(M) && M.aum().st === 'oferta' && M.aum().cpf === CPF && M.cnt('b1374_outro') === 1, [M.S, M.log().slice(-600)]);
M = await (await mundo({ aum: A({ cpf: CPF }) })).pede(); T('recusado é da própria pessoa → como era', !saiu(M) && /já está em recusado/.test(M.log()), M.log().slice(-300));
M = await (await mundo({ aum: A({ cpf: CPF.replace(/^0/, '') }) })).pede(); T('mesmo CPF sem o zero da frente → é a mesma pessoa', !saiu(M));
M = await (await mundo({ aum: A({ cpf: '' }) })).pede(); T('registro sem CPF → como era', !saiu(M));
for (const st of ['link', 'dig', 'agente', 'oferta']) { M = await (await mundo({ aum: A({ st, proposta: '125000001', tOf: T0 - 2 * H, tMod: T0 - 2 * H }) })).pede(); T('aumento vivo do irmão (' + st + ') → segue segurando', !saiu(M) && M.aum().cpf === OUT, M.log().slice(-300)); }
M = await (await mundo({ aum: A(), env: { B1374: '0' } })).pede(); T('B1374 = 0 → como era', !saiu(M) && /já está em recusado/.test(M.log()));
console.log('teste_b1374: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);`;
const arq = path.join(AQUI, '.tmp_b1374_' + process.pid + '.mjs'); fs.writeFileSync(arq, c); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { encoding: 'utf8', timeout: 160000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
