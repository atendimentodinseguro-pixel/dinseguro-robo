#!/usr/bin/env python3
# Gera o arquivo de trechos da B941 e aplica em nuvem/worker.js
# B941 (plantão do engenheiro 25/12, final 8758): refin do C6 pela API recusado com "Cep … não Encontrado" (o CEP existe, falta na base do C6;
#   a FACTA aceitou o mesmo CEP um minuto depois). O refin não tinha a regra "CEP nunca para a digitação" (Stefany 09/12) do empréstimo novo:
#   a nuvem leu como recusa do banco e disse ao cliente que a renovação não foi aprovada.
#   Agora: outro CEP do cadastro no New Corban → CEP padrão da capital do DDD → digita de novo. Nenhum texto novo. B941 = 0 desliga; contador b941_cep.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
["async function refinApiPasso(env, job) { const cpf = String(job.cpf).padStart(11, '0');",
"""/* B941 (plantão 25/12, final 8758): o C6 recusou o refin com 'Cep … não Encontrado' e a nuvem disse ao cliente que a renovação não foi aprovada. Mesma regra do empréstimo novo (Stefany 09/12, CEP nunca para a digitação), sem perguntar nada ao cliente: outro CEP do cadastro do New Corban → CEP padrão da capital do DDD → fila de novo. Só quando a operação falhou sem proposta. Acabaram os CEPs → erro que não é recusa. B941 = 0 desliga */
async function refinCep941(env, job, d, sv) { const er = (d && d.error) || {}; const msg = String(er.message || er.bank_message || ''); if (String(env.B941 || '1') === '0' || refinEhFacta(job) || !f2CepRecusado(msg) || d.proposal_id || d.bank_external_id) return false;
  const cpf = String(job.cpf).padStart(11, '0'); const mc = msg.match(/\\d{5}-?\\d{3}/); const ruins = job.cepRuins941 = [...new Set([].concat(job.cepRuins941 || [], job.cep941 || [], mc ? f2Cep8(mc[0]) : []))]; job.cepN941 = (+job.cepN941 || 0) + 1;
  const P9 = (await f2Pega(env, String(job.fone || ''))) || {}; const tel = String(P9.fEnvio || job.fone || '').replace(/\\D/g, '').replace(/^55(?=\\d{10,11}$)/, ''); const uf = F2_UF_DDD[tel.slice(0, 2)] || 'SP'; const pad = f2CepCap902(env, uf) || F2_CEP_CAP.SP;
  const outro = job.cepN941 === 1 ? await f2CepOutro(env, { cpf, cepRuins: ruins }) : ''; const cep = outro || (ruins.includes(pad) ? '' : pad);
  try { await cntMais(env, 'b941_cep'); } catch (e) {}
  if (!cep || job.cepN941 > 2) { await refinOk(env, { cpf, ok: 0, erro: 'API: o C6 não achou o CEP do cadastro nem o CEP padrão do DDD ' + tel.slice(0, 2) + ' (o crédito não foi negado) → digitar na tela com outro CEP' }); return true; }
  job.cep941 = cep; job.estado = 'fila'; delete job.opId; delete job.tDig; await sv();
  await log(env, 'f2', String(job.fone).slice(-4) + ' B941: o C6 não achou o CEP do cadastro no refin (não é recusa de crédito) → digito de novo com ' + (outro ? 'outro CEP do cadastro do New Corban' : 'o CEP padrão da capital do DDD ' + tel.slice(0, 2) + ' (' + uf + ')')); return true; }
async function refinApiPasso(env, job) { const cpf = String(job.cpf).padStart(11, '0');"""],
["if (d.status === 'failed') { const er = d.error || {}; return refinOk(env, { cpf, ok: 0, erro: (/bank_business|no_offer/",
 "if (d.status === 'failed') { if (await refinCep941(env, job, d, sv)) return; const er = d.error || {}; return refinOk(env, { cpf, ok: 0, erro: (/bank_business|no_offer/"],
["const F = f2FichaDe(env, fA); const nasc = ncD2(F.nascimento); const P0 = (await f2Pega(env, String(job.fone || ''))) || {}; const tel = String(P0.fEnvio || job.fone || '')",
 "const F = f2FichaDe(env, fA); if (job.cep941 && String(env.B941 || '1') !== '0') await f2CepPoe({ ficha: F }, job.cep941, F.numero || '00', 'B941'); const nasc = ncD2(F.nascimento); const P0 = (await f2Pega(env, String(job.fone || ''))) || {}; const tel = String(P0.fEnvio || job.fone || '')"],
["&& job && +job.t > 0 ? '-' + (+job.t).toString(36) : '';",
 "&& job && +job.t > 0 ? '-' + (+job.t).toString(36) + (job.cepN941 ? 'k' + job.cepN941 : '') : '';"],
]
s = W.read_text(encoding='utf-8')
assert 'B941' not in s and 'b941' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / ('tools/deploy/publicar/b941.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b941.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest.name)
