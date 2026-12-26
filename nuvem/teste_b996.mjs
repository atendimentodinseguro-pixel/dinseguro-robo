// Teste SEM ENVIO da B996 (engenheiro 26/12, falha 4462). Dados inventados. uso: node --no-warnings nuvem/teste_b996.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const tf2 = fs.readFileSync(path.join(AQUI, 'teste_f2.mjs'), 'utf8').replace('process.argv[2]', 'process.env.W8SRC'), L = tf2.split('\n'), i0 = L.findIndex(l => /^const bate = /.test(l)), iC = L.findIndex(l => /AJREMONTA — AJUSTAR DADOS/.test(l)); if (i0 < 0 || iC < 0) throw new Error('teste_f2 mudou');
const FCdef = (tf2.match(/^const FC = .*$/m) || [''])[0], cab = L.slice(0, i0 + 1).join('\n');
const txt = cab + '\n' + (/\bFC\s*=/.test(cab) ? '' : FCdef || "const FC = '5511988887777';") + `
let ok6 = 0, er6 = 0; const TT = (n, c, i) => { if (c) ok6++; else { er6++; console.log('ERRO: ' + n + ' ' + JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
{` + L.slice(iC + 1, iC + 4).join('\n') + `
  const quando = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 19).replace('T', ' ');
  const prop9 = (o = {}) => ({ id: 77, stage: o.stage || 'awaiting_formalization', customer: { cpf: '52998224725' }, benefit: { registration_number: o.nb || '' }, bank_reference: { proposal_number: o.n || '125000009', bank_status: o.bs || 'PENDENTE FORMALIZACAO' }, proposal: { bank: { name: o.b || 'FACTA' }, product: { name: o.p || 'Margem Livre' }, released_amount: 8000.5, installment_amount: o.v, term: 108 }, dates: { created_at: quando, formalization_date: null } });
  const N = s => parseFloat(String(s).replace(/\\./g, '').replace(',', '.'));
  const pede = async (env, o, mexe) => { const m = mundo({ env: Object.assign({}, AG, env) }); await cli(m, FC, '52998224725'); const l0 = await m.linha(FC), P0 = JSON.parse(l0.v); P0.st = 'gente'; delete P0.proposta; if (mexe) mexe(P0); await W.f2Poe(m.env, P0); m.M.propostas = [].concat(o || []).map(x => prop9(Object.assign({ v: N(P0.parc) }, x))); ouve(m); nota(m, 'PEDIDO À NUVEM: AJUSTAR DADOS cpf=529.982.247-25 cep=30140071 numero=50'); await W.agRelogio(m.env); const l = await m.linha(FC); return { d: m.M.nc.filter(q => q.t === 'digita').length, P: l ? JSON.parse(l.v) : {}, g: (m.fila().gente || []).map(x => x.motivo).slice(-1) }; };
  let r = await pede({}, {}); TT('caso real: a antiga fora do pedido é substituída e redigita 1 vez', r.d === 1 && (r.P.ant || []).some(a => a.proposta === '125000009' && a.subst === 1), [r.d, r.P.st, r.P.banco, r.P.ant, r.g]);
  r = await pede({ B996: '0' }, {}); TT('B996 = 0: devolve como antes', r.d === 0 && /antes de digitar achei/.test(r.g[0] || ''), [r.d, r.g]);
  for (const [nome, o] of [['assinada', { stage: 'in_progress', bs: 'ANDAMENTO' }], ['C6', { b: 'Banco C6' }], ['outra parcela', { v: 99.9 }], ['status que não é pendente de formalização', { bs: 'EM ANALISE' }]]) { r = await pede({}, o); TT(nome + ': não substitui nem digita', r.d === 0 && !(r.P.ant || []).some(a => a.proposta === '125000009'), [r.d, r.g]); }
  r = await pede({}, [{}, { n: '125000010', stage: 'in_progress', bs: 'ANDAMENTO' }]); TT('uma pendente e outra assinada: não digita', r.d === 0, [r.d, r.g]);
  r = await pede({}, { p: 'Refin da Port' }); TT('troca do mesmo CPF: não entra como substituída', !(r.P.ant || []).some(a => a.proposta === '125000009'), r.P.ant);
  r = await pede({}, {}, P => { P.prop1 = { banco: 'FACTA', proposta: '125000009' }; }); TT('1º benefício não vira substituída', !(r.P.ant || []).some(a => a.proposta === '125000009'), r.P.ant);
}
console.log('B996R ' + ok6 + ' ' + er6); process.exit(0);`;
const arq = path.join(AQUI, '.tmp_b996_' + process.pid + '.mjs'); fs.writeFileSync(arq, txt); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); }
const m = (r.stdout || '').match(/B996R (\d+) (\d+)/); console.log((r.stdout || '').split('\n').filter(l => /^ERRO/.test(l)).join('\n')); if (!m) { console.log((r.stderr || '').slice(0, 1500)); process.exit(1); } console.log('teste_b996: ' + m[1] + ' certos · ' + m[2] + ' errados'); process.exit(+m[2] ? 1 : 0);
