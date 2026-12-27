// Teste SEM ENVIO da B1070 (engenheiro 27/12, falha 4705). Dados inventados, mundo de mentira do teste_b1067. uso: node --no-warnings nuvem/teste_b1070.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js'), t = fs.readFileSync(path.join(AQUI, 'teste_b1067.mjs'), 'utf8'), i = t.indexOf('const NOTA = '); if (i < 0) throw new Error('teste_b1067 mudou');
const corpo = t.slice(0, i).replace('export { mfrust700,', 'export { mfrustTem700, mfrust700,') + `
const tem = async (props, env, semNc) => { const M = await mundo({ props, env }); if (semNc) { const f0 = globalThis.fetch; globalThis.fetch = async (u, op) => /proposals/.test(String(u)) ? new Response('{}', { status: 500 }) : f0(u, op); } M.db.prepare('INSERT INTO kv VALUES (?,?,?)').run('mfrust:' + fo, JSON.stringify({ t: Date.now(), num: '125000001', bn: 'FACTA', parc: 767.49, disp: 687.44, nb: '1234567890' }), Date.now() + 30 * 24 * H); M.r = await W.mfrustTem700(M.env, fo); return M; };
const V1 = prop('125000001', 'awaiting_formalization', 767.49), outro = (st, parc, nb = '9999999999') => ({ ...prop('125000002', st, parc), benefit: { registration_number: nb } });
let M = await tem([V1, outro('in_progress', 101.25)]); T('caso real: assinou a de outro benefício → marca sai', M.r === false && !M.marca() && M.n('b1070_solta') === 1, M.r);
M = await tem([V1, outro('in_progress', 101.25)], { B1070: '0' }); T('desligada: marca fica (era assim)', M.r === true && M.marca(), M.r);
M = await tem([V1, outro('awaiting_formalization', 101.25)]); T('ainda sem assinatura: marca fica', M.r === true, M.r);
M = await tem([V1, outro('in_progress', 687.44, '1234567890')]); T('mesmo benefício, parcela que cabe: sai', M.r === false, M.r);
M = await tem([V1, outro('in_progress', 750, '1234567890')]); T('mesmo benefício, parcela que não cabe: fica', M.r === true, M.r);
M = await tem([prop('125000001', 'in_progress', 767.49)]); T('só a própria proposta da marca: fica', M.r === true, M.r);
M = await tem([{ ...outro('in_progress', 101.25), dates: { created_at: hBR(6), payment_date: '2026-12-27' } }]); T('já paga: não solta', M.r === true, M.r);
M = await tem([V1, outro('in_progress', 101.25)], {}, 1); T('New Corban com erro: fica', M.r === true, M.r);
M = await mundo({ props: [outro('in_progress', 101.25)] }); T('sem marca: segue sem marca', (await W.mfrustTem700(M.env, fo)) === false);
console.log('teste_b1070: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1070_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 60000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
