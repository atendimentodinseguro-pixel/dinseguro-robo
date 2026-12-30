// Teste SEM ENVIO da B1385 (falha 6257) e da B1386 (falha 6258), engenheiro 30/12. Dados inventados. uso: node --no-warnings nuvem/teste_b1385.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const tf2 = fs.readFileSync(path.join(AQUI, 'teste_f2.mjs'), 'utf8').replace('process.argv[2]', 'process.env.W8SRC'), L = tf2.split('\n'), i0 = L.findIndex(l => /^const bate = /.test(l)), iC = L.findIndex(l => /AJREMONTA — AJUSTAR DADOS/.test(l)); if (i0 < 0 || iC < 0) throw new Error('teste_f2 mudou');
const FCdef = (tf2.match(/^const FC = .*$/m) || [''])[0], cab = L.slice(0, i0 + 1).join('\n');
const txt = cab + '\n' + (/\bFC\s*=/.test(cab) ? '' : FCdef || "const FC = '5511988887777';") + `
let ok6 = 0, er6 = 0; const TT = (n, c, i) => { if (c) ok6++; else { er6++; console.log('ERRO: ' + n + ' ' + JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
{` + L.slice(iC + 1, iC + 4).join('\n') + `
  const CT = '104 0031 12345678-9', PED = 'AJUSTAR DADOS cep=30140071 numero=50 conta=' + CT;
  const roda = async (tx, env, mexe, st = 'gente') => { const m = mundo({ env: Object.assign({}, AG, env) }); await cli(m, FC, '52998224725'); const P0 = JSON.parse((await m.linha(FC)).v); P0.st = st; if (mexe) mexe(P0); await W.f2Poe(m.env, P0); m.M.propostas = []; ouve(m); nota(m, tx); await W.agRelogio(m.env); const l = await m.linha(FC); return { m, d: m.M.nc.filter(q => q.t === 'digita'), P: l ? JSON.parse(l.v) : {} }; };
  const TRV = 'Só gravar na ficha; ⛔ NUVEM: não digitar antes de ele escolher 1 ou 2.\\nPEDIDO À NUVEM: ' + PED;
  let r = await roda(TRV, {}); TT('caso real: guarda e NÃO digita', r.d.length === 0 && r.P.contaCli && r.P.contaCli.banco === '104' && (r.P.ficha || {}).numero === '50' && r.P.st === 'gente', [r.d.length, r.P.st, r.P.contaCli, r.P.ficha]);
  r = await roda(TRV, { B1385: '0' }); TT('B1385 = 0: digita como antes', r.d.length === 1, [r.d.length, r.P.st]);
  r = await roda('PEDIDO À NUVEM: ' + PED, {}); TT('sem a ordem: digita', r.d.length === 1, [r.d.length, r.P.st]);
  for (const x of ['não digitar outra proposta.', 'não digitar pelos 30 minutos sem resposta.', 'não digitar a troca.', 'não digitar o aumento.', 'não mandar o link antigo.', 'não digitar nada além disso.']) { r = await roda('⛔ NUVEM: ' + x + '\\nPEDIDO À NUVEM: ' + PED, {}); TT('segue como antes: ' + x, r.d.length === 1, [r.d.length, r.P.st]); }
  for (const x of ['não digitar', 'não digitar nada.', 'não digitar até ele responder.', 'não digitar sem o sim dele.']) { r = await roda('⛔ NUVEM: ' + x + '\\nPEDIDO À NUVEM: ' + PED, {}); TT('guarda: ' + x, r.d.length === 0 && !!r.P.contaCli, [r.d.length, r.P.st]); }
  /* B1386, ponta a ponta: aceite com a conta informada → link → (f2Limpa) → COM CARÊNCIA → qual conta vai ao banco */
  const K = { banco: '104', agencia: '0031', conta: '776655443', tipo_conta: 'POUPANCA', cli: 1 }, tem = d => /77665544/.test(JSON.stringify(d || {})); const AG2 = Object.assign({}, AG, { F3_DIGITA: 'teste' }); delete AG2.F2_TODOS;
  const pronto = async m => { for (let i = 0; i < 4 && !/^(feito|vig)$/.test((await m.linha(FT)).st); i++) await W.f2Relogio(m.env); };
  const car = async (env, comConta, mexe) => { const m = mundo({ env: Object.assign({}, AG2, env) }); await cli(m, FT, '52998224725'); if (comConta) { const P0 = JSON.parse((await m.linha(FT)).v); P0.contaCli = K; await W.f2Poe(m.env, P0); } await cli(m, FT, 'sim'); await pronto(m);
    m.M.propostas.push({ stage: 'awaiting_formalization', customer: { cpf: '52998224725' }, dates: { created_at: new Date().toISOString().slice(0, 19).replace('T', ' ') }, bank_reference: { proposal_number: '124987086' } }); const P1 = JSON.parse((await m.linha(FT)).v); if (mexe) { mexe(P1); await W.f2Poe(m.env, P1); }
    m.db.prepare('INSERT OR REPLACE INTO ag (fone, t, conv, visto) VALUES (?, ?, ?, ?)').run(FT, Date.now() - 100000, 'a'.repeat(24), Date.now() - 1000); nota(m, 'PEDIDO À NUVEM: COM CARÊNCIA'); await W.agRelogio(m.env); await pronto(m); return { P1, d: m.M.nc.filter(q => q.t === 'digita').map(q => q.body) }; };
  r = await car({}, 1); TT('preparo: a 1ª saiu na conta informada e a memória foi limpa', r.d.length === 2 && tem(r.d[0]) && !r.P1.contaCli, [r.d.length, r.P1.st]);
  TT('caso real: a proposta com carência sai na conta informada', r.d.length === 2 && tem(r.d[1]), r.d[1]);
  for (const [n, env, k, mexe] of [['B1386 = 0', { B1386: '0' }, 1], ['guardada de outro CPF', {}, 1, P => { if (P.ct1386) P.ct1386.cpf = '11144477735'; }], ['mais de 7 dias', {}, 1, P => { if (P.ct1386) P.ct1386.t -= 8 * 864e5; }], ['cliente não informou conta', {}, 0]]) { r = await car(env, k, mexe); TT(n + ': conta do sistema, como antes', r.d.length === 2 && !tem(r.d[1]), [r.d.length]); }
}
console.log('B1385R ' + ok6 + ' ' + er6); process.exit(0);`;
const arq = path.join(AQUI, '.tmp_b1385_' + process.pid + '.mjs'); fs.writeFileSync(arq, txt); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); }
const m = (r.stdout || '').match(/B1385R (\d+) (\d+)/); console.log((r.stdout || '').split('\n').filter(l => /^ERRO/.test(l)).join('\n')); if (!m) { console.log((r.stderr || '').slice(0, 1500)); process.exit(1); } console.log('teste_b1385: ' + m[1] + ' certos · ' + m[2] + ' errados'); process.exit(+m[2] ? 1 : 0);
