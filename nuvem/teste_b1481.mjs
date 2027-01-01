// Teste SEM ENVIO da B1481 (engenheiro 01/01, falha 6652): oferta de quem ainda não tem pedido usa a leitura inteira do extrato. Dados inventados, mundo de mentira do teste_b968. uso: TZ=UTC node --no-warnings nuvem/teste_b1481.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || process.env.WORKER || path.join(AQUI, 'worker.js'), t = fs.readFileSync(path.join(AQUI, 'teste_b968.mjs'), 'utf8'), i = t.indexOf("{ console.log('1. o caso real"); if (i < 0) throw new Error('teste_b968 mudou');
const corpo = t.slice(0, i).replaceAll('worker_b968_teste_', 'worker_b1481_teste_') + String.raw`
const NOVO = ctr('888000555', 1.43, { parcela: 419.41 });
const roda = async (cs, x, o = {}) => { AGORA = T0 - 60000; const w = mundo({ env: o.env }); await chega(w, AGORA, 'extrato.pdf', LIDO(AGORA - 60000, cs, x)); AGORA = T0; if (!o.pedido) { w.db.exec('DELETE FROM f2'); } if (o.mexe) { const c = JSON.parse(w.KVM.get('extr_' + FONE)); o.mexe(c.r); w.KVM.set('extr_' + FONE, JSON.stringify(c)); } const r = await W.portPrevia(w.D(), CPF, { fone: FONE }); return { tem: r.contratos.some(c => c.contrato === CT), fora: r.avisos.some(a => /B947/.test(a)), c: w.cnt('b1481_semped'), taxa: r.contratos.map(c => c.bancos), av: r.avisos }; }; let r;
r = await roda([NOVO]); T('caso real: contrato excluído, cliente sem pedido → fora da oferta', !r.tem && r.fora && r.c === 1, r);
r = await roda([NOVO], {}, { env: { B1481: '0' } }); T('B1481 = 0: o defeito aparece', r.tem && !r.fora && r.c === 0, r);
r = await roda([NOVO], {}, { pedido: 1 }); T('com pedido: como era (a B947 já tirava)', !r.tem && r.fora && r.c === 0, r);
r = await roda([ctr(CT, 1.94)]); T('contrato ativo no extrato → segue na oferta', r.tem && !r.fora, r);
r = await roda([NOVO], { ativos: 3 }); T('extrato lido pela metade → não tira', r.tem && !r.fora, r);
r = await roda([NOVO], { nb: NB2 }); T('extrato do outro benefício → não tira', r.tem && !r.fora, r);
r = await roda([NOVO], {}, { mexe: q => { q.outro = 1; } }); T('extrato de outra pessoa → não usa', r.tem && r.c === 0, r);
console.log('teste_b1481: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1481_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', WORKER: path.resolve(SRC) }, encoding: 'utf8', timeout: 60000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
