// Teste SEM ENVIO da B994 (engenheiro 26/12, falhas 4449 e 4450). Dados inventados. uso: node --no-warnings nuvem/teste_b994.mjs (W8SRC=outra cópia)
// Usa os mundos de mentira do teste_f2.mjs (digitação) e do teste_b979.mjs (toque), sem repetir o código deles.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const roda = (nome, txt) => { const arq = path.join(AQUI, '.tmp_' + nome + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, txt); try { const r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 120000 }); const m = (r.stdout || '').match(/B994R (\d+) (\d+)/); console.log((r.stdout || '').split('\n').filter(l => /^(ERRO|B994R)/.test(l)).join('\n')); if (!m) { console.log((r.stderr || '').slice(0, 1500)); return [0, 1]; } return [+m[1], +m[2]]; } finally { fs.unlinkSync(arq); } };
const TT = "\nlet ok4 = 0, er4 = 0; const T4 = (n, c, i) => { if (c) ok4++; else { er4++; console.log('ERRO: ' + n + ' ' + (i === undefined ? '' : JSON.stringify(i).slice(0, 700))); } };\n", FIM = "\nconsole.log('B994R ' + ok4 + ' ' + er4); process.exit(0);\n";

// ── (a) toque da simulação ──
const t979 = fs.readFileSync(path.join(AQUI, 'teste_b979.mjs'), 'utf8'), c1 = t979.indexOf('const S = [['); if (c1 < 0) throw new Error('teste_b979 mudou');
const A = roda('toque', t979.slice(0, c1) + TT + `
const NS = AGN + 'X (CPF final 0000): aumento assinado, troca parada.\\n⛔ NUVEM: "sim" ou "quero" agora é só para deixar anotado, NÃO é aceite novo: não digitar.\\nPróximo: esperar.';
let w = await roda({ msgs: M }); T4('sem nota: sai', w.enviou, w.reg('zel'));
w = await roda({ msgs: [...M, nota(NS, 185)] }); T4('caso real: nota diz que sim não é aceite → não sai', !w.enviou && w.cnt('b994_toque') === 1 && !w.S().prox, w.reg('zel'));
w = await roda({ msgs: [...M, nota(NS, 185)], env: { B994: '0' } }); T4('B994 = 0: sai', w.enviou, w.reg('zel'));
w = await roda({ msgs: [SIMU, nota(NS, 250), ...M.slice(1)] }); T4('cliente escreveu depois da nota: sai', w.enviou, w.reg('zel'));
w = await roda({ msgs: [...M, nota(NS, 185), nota(AGN + 'nova simulação enviada; aguardando o SIM.', 180)] }); T4('nota mais nova do agente sem a proibição: sai', w.enviou, w.reg('zel'));
w = await roda({ msgs: [...M, nota(AGN + 'X.\\n⛔ NUVEM: só digitar com SIM claro dela.', 185)] }); T4('nota que espera o SIM: sai', w.enviou, w.reg('zel'));` + FIM);

// ── (b) mãe e emissão na redigitação ──
const tf2 = fs.readFileSync(path.join(AQUI, 'teste_f2.mjs'), 'utf8').replace('process.argv[2]', 'process.env.W8SRC'), L = tf2.split('\n'), i0 = L.findIndex(l => /^const bate = /.test(l)), iC = L.findIndex(l => /AJREMONTA — AJUSTAR DADOS/.test(l)); if (i0 < 0 || iC < 0) throw new Error('teste_f2 mudou');
const FCdef = (tf2.match(/^const FC = .*$/m) || [''])[0];
const B = roda('dados', L.slice(0, i0 + 1).join('\n') + '\n' + (L.slice(0, i0 + 1).some(l => /\bFC\s*=/.test(l)) ? '' : FCdef || "const FC = '5511988887777';") + TT + '{' + L.slice(iC + 1, iC + 4).join('\n') + `
  const le = W.f2AjusteLe; let d = le('cpf=529.982.247-25 mae=Maria Rita Teste emissao=03/09/2025 orgao=PCMG');
  T4('lê mãe, emissão e órgão', d.mae === 'MARIA RITA TESTE' && d.rgEmi === '2025-09-03' && d.rgOrg === 'PCMG' && !d.conta && !d.cidade, d);
  d = le('mãe=ANA DE SOUZA cep=30140071 numero=50'); T4('junto com o CEP', d.mae === 'ANA DE SOUZA' && d.cep === '30140071' && String(d.numero) === '50', d);
  T4('texto do cliente com dois-pontos não troca a mãe', !le('CEP 30140-071 minha mãe: Ana de Souza').mae); T4('data impossível ou futura não entra', !le('emissao=31/02/2020').rgEmi && !le('emissao=01/01/2090').rgEmi); T4('mãe com 1 nome só não entra', !le('mae=ANA').mae);
  const pede = async (env, tx) => { const m = mundo({ env: Object.assign({}, AG, env) }); await cli(m, FC, 'Bom dia'); m.M.propostas = [prop]; ouve(m); nota(m, 'PEDIDO À NUVEM: AJUSTAR DADOS cpf=529.982.247-25 ' + tx); await W.agRelogio(m.env); return { m, d: m.M.nc.filter(q => q.t === 'digita').map(q => q.body) }; };
  let r = await pede({}, 'mae=MARIA RITA TESTE emissao=03/09/2025 orgao=PCMG'), b = r.d.slice(-1)[0] || {}, c = b.client || {};
  T4('redigita 1 vez, com a mãe e o documento certos', r.d.length === 1 && c.mother_name === 'MARIA RITA TESTE' && c.document_issuance_date === '2025-09-03' && c.document_issuer === 'PCMG' && c.document_number === '52998224725', [r.d.length, c, (r.m.fila().gente || []).map(x => x.motivo).slice(-1)]);
  T4('a chave leva o nº da proposta trocada', /-j000001$/.test(b.idempotency_key || ''), b.idempotency_key);
  r = await pede({}, 'cep=30140071 numero=50'); c = (r.d.slice(-1)[0] || {}).client || {}; T4('só o CEP: mãe do cadastro e documento como era', r.d.length === 1 && c.mother_name && c.mother_name !== 'MARIA RITA TESTE' && !c.document_issuance_date, c);
  r = await pede({ B994: '0' }, 'mae=MARIA RITA TESTE'); T4('B994 = 0: devolve ao agente, não digita', r.d.length === 0 && (r.m.fila().gente || []).some(x => /não achei no pedido/.test(x.motivo)), (r.m.fila().gente || []).map(x => x.motivo));
  r = await pede({ B994: '0' }, 'cep=30140071 numero=50'); T4('B994 = 0: chave como era', r.d.length === 1 && !/-j/.test(r.d[0].idempotency_key), r.d.map(x => x.idempotency_key));
}` + FIM);
const ok = A[0] + B[0], er = A[1] + B[1]; console.log('teste_b994: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
