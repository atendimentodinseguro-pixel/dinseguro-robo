#!/usr/bin/env python3
# Gera tools/deploy/publicar/b827.json e aplica em nuvem/worker.js
# B827 (Stefany 23/12 13:28 "Sim", item 3 — regra nova e texto novo aprovados por ela): PENSÃO NO SALÁRIO MÍNIMO SEM MARGEM
# RECEBE O PEDIDO DO EXTRATO NO LUGAR DO "SEM MARGEM".
# POR QUÊ: desde a B764 (22/12) a conta do aumento de salário não fecha para pensão no salário mínimo (nem para benefício
# abaixo do mínimo) sem a base de cálculo do extrato — pode ser cota. Para quem não tinha margem nem troca, a consulta
# mandava o "sem margem" de sempre e encerrava a conversa: o cliente nunca ficava sabendo do aumento, e o B825 (que refaz a
# conta quando o extrato chega) nunca tinha o que refazer.
# O QUE MUDA (só na consulta que deu "sem margem", depois de tentar a oferta completa e a oferta do aumento):
#  - se o aumento só ficou de fora por falta da base (B764) E entraria com a base inteira (idade, espécie, parcela mínima;
#    não pede extrato à toa), a nuvem manda o texto aprovado pedindo o EXTRATO DE EMPRÉSTIMO, NÃO põe a etiqueta de sem
#    margem e NÃO encerra a conversa (card em Simulação, como na oferta do aumento);
#  - guarda a memória do atendimento (pedido "com o agente", sem chamar o agente) para o B825 refazer a conta e mandar a
#    oferta padrão sozinho quando o PDF chegar; deixa nota para o agente;
#  - o mesmo cliente consultando de novo em 24 h sem mandar o extrato: a nuvem não repete o texto — chama o agente para
#    ajudar a tirar o extrato;
#  - quando o extrato chega e o aumento NÃO entra (cota pequena, margem negativa que o aumento não cobre), o agente recebe
#    nota para responder o cliente (B825 só registrava).
#  Não muda: cliente 01 D, cliente com negócio em andamento (B516), quem já tem aumento registrado ou a tag do aumento,
#  LOAS, idade fora, invalidez abaixo de 60 — esses seguem como antes.
# CHAVES: B827 = 0 volta ao "sem margem" de sempre · B827_ESPERA_MS = espera antes do texto (padrão 4000).
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

NOVO = r"""
/* B827 (Stefany 23/12 13:28 'Sim' — regra e texto aprovados por ela): pensão no salário mínimo (ou benefício abaixo do mínimo) SEM margem e sem a base de cálculo do extrato: a conta do aumento não fecha (B764) e a consulta mandava o 'sem margem' de sempre e encerrava — o cliente nunca ficava sabendo do aumento. Agora, no lugar do 'sem margem', a nuvem pede o EXTRATO DE EMPRÉSTIMO e NÃO encerra; guarda a memória do atendimento (pedido 'gente', sem chamar o agente) para o B825 refazer a conta e oferecer quando o PDF chegar. Só pede quando o aumento ENTRARIA com a base inteira. Mesmo cliente de novo em 24 h sem o extrato → não repete o texto, chama o agente para ajudar. B827 = 0 volta ao 'sem margem' de sempre; B827_ESPERA_MS = espera antes do texto (padrão 4000) */
const AUM_TX827 = nm => (nm ? nm + ', c' : 'C') + 'onferi aqui: hoje a sua margem para empréstimo novo está toda usada 🙏\n\nMas com o *aumento do salário do INSS* pode abrir um espaço novo no seu benefício. Para eu calcular o valor certinho, preciso do seu *extrato de empréstimo* (no app ou site *Meu INSS*, em "Extrato de Empréstimo") 📄\n\nConsegue me mandar?';
async function aumPede827(env, x, f) { try { if (String(env.B827 || '1') === '0' || !x || !x.fone || !f || f.erro || !aumLigado(env, x.fone) || !(await aumDb(env))) return '';
  const cA = { env, valorBeneficio: f.valorBeneficio, idade: f.idade, especie: f.especie || f.esp, ddb: f.ddb };
  const r0 = aumCalc(Object.assign({}, cA, { base: f.extr && f.extr.base, margem: f.margem, extrato: !!(f.extrLido || f.extr) })); if (r0.ok || !/^B764/.test(String(r0.m || ''))) return '';   /* só quando o aumento ficou de fora por falta da base de cálculo */
  const vb = +String(f.valorBeneficio || 0).replace(',', '.') || 0; const r1 = aumCalc(Object.assign({}, cA, { base: vb > 0 && vb < AUM.min26 - 0.5 ? vb : AUM.min26 })); if (!r1.ok) return '';   /* com a base inteira (ou a cota = o valor da consulta) o aumento entraria? senão não adianta pedir o extrato */
  if (await aumLe(env, x.fone)) return ''; if (await aumTemTag(env, x)) return '';
  const q = { fone: x.fone, fEnvio: x.fEnvio || x.fone, sid: x.sid, conv: x.conv, nome: x.nome || '' }, f4 = String(x.fone).slice(-4), k = 'aumpx827_' + f13(x.fone);
  if (await kvGet1438(env, k)) { if (!agenteApiOn(env)) return ''; try { await f2Chama(env, q, 'AUMENTO DE SALÁRIO (B827): a nuvem já pediu o EXTRATO DE EMPRÉSTIMO a este cliente (pensão no salário mínimo, sem margem) e ele consultou de novo sem mandar. Ajude a tirar o extrato no Meu INSS (passo a passo de sempre). Quando o PDF chegar, a nuvem calcula e oferece o aumento sozinha. NÃO dar "sem margem" antes do extrato e não prometer valor.'); } catch (e) {} try { await cntMais(env, 'b827_repetiu'); } catch (e) {} return 'o extrato já tinha sido pedido nas últimas 24 h → não repeti o texto; chamei o agente para ajudar a tirar o extrato'; }
  { const esp = env.B827_ESPERA_MS !== undefined && env.B827_ESPERA_MS !== '' ? +env.B827_ESPERA_MS || 0 : 4000; if (esp > 0) await new Promise(r => setTimeout(r, Math.min(esp, 15000))); }
  const nm = x.nm || pn(f.nome); if (!(await x.manda(AUM_TX827(nm), 'F1: sem margem → extrato para calcular o aumento (B827)'))) return '';
  try { await kvPut1438(env, k, String(Date.now()), { expirationTtl: 86400 }); } catch (e) {}
  try { if (await f2Db(env)) { const cpf9 = so2(x.cpf).padStart(11, '0'); const P9 = { st: 'gente', fone: String(x.fone), fEnvio: String(x.fEnvio || x.fone), sid: x.sid, conv: x.conv, nome: x.nome || '', teste: x.teste ? 1 : 0, cpf: cpf9, nm: nmPref(f && f.nome, f2NomeZap(x.nome)), banco: '', parc: '0,00', lib: '0,00', marg: +f.margem || 0, esp: f.especie || f.esp || '', idade: f.idade || '', temEmp: (f.contratos || []).length ? 1 : 0, semMargem: 1, ficha: f2FichaDe(env, f), conta: f.conta ? { banco: f.conta.banco || '', agencia: f.conta.agencia || '', conta: f.conta.conta || '', tipo: f.conta.tipo || '', completa: f.conta.completa ? 1 : 0, corrente: f.conta.corrente ? 1 : 0 } : null, nuvemDigita: 0, prazo: '108', cliT: +x.ag || Date.now(), b827: Date.now(), parou: 'B827: pedi o extrato de empréstimo para calcular o aumento (pensão no salário mínimo, sem a base de cálculo)' }; await env.DB.prepare("INSERT INTO f2 (fone, st, t, v) VALUES (?1, 'gente', ?2, ?3) ON CONFLICT(fone) DO UPDATE SET st = 'gente', t = excluded.t, v = excluded.v WHERE f2.st IN ('fim', 'erro', 'cpf', 'fk')").bind(P9.fone, Date.now(), JSON.stringify(P9)).run(); } } catch (e) {}   /* memória para o B825; não passa por cima de pedido vivo (simulação, link, agente, repassado) */
  try { await nvNota(env, q, 'AUMENTO DE SALÁRIO — pensão no salário mínimo, sem margem na consulta: a conta do aumento precisa da base de cálculo do extrato (B764). A nuvem pediu o EXTRATO DE EMPRÉSTIMO no lugar do "sem margem" e NÃO encerrou (B827). Quando o PDF chegar, a nuvem refaz a conta e manda a oferta sozinha (B825). Se o cliente não souber tirar o extrato, ajude com o passo a passo de sempre. NÃO dar "sem margem" antes do extrato e não prometer valor.'); } catch (e) {}
  try { await cntMais(env, 'b827_pediu'); } catch (e) {}
  try { await log(env, 'f2', f4 + ' B827: sem margem, aumento depende da base de cálculo → pedi o extrato de empréstimo no lugar do sem margem (' + r1.banco + ', parcela pela conta R$ ' + brl2(r1.parc) + ' se a base for inteira)'); } catch (e) {}
  return 'pedi o EXTRATO DE EMPRÉSTIMO para calcular o aumento';
  } catch (e) { try { await log(env, 'erro', String((x && x.fone) || '').slice(-4) + ' B827: ' + String((e && e.message) || e).slice(0, 120)); } catch (e2) {} return ''; } }"""

T = [
  # 1) consulta: depois da oferta completa, da oferta do aumento e do B516, antes do "sem margem"
  ["/* B516 */\n  await new Promise(r => setTimeout(r, 6000)); const nm = x.nm || pn(f.nome);",
   "/* B516 */\n  if (D.n30 && tr.d === 'sem_margem' && !k01 && f && !f.erro && String(env.B827 || '1') !== '0' && typeof aumPede827 === 'function') { let r827 = ''; try { r827 = await aumPede827(env, x, f); } catch (e) { r827 = ''; } if (r827) { let ca = 'não mexe (Botmaker)'; if (!/^bm:/.test(String(x.sid || ''))) { try { ca = await nvCard(env, x, F2_ST_SIM, x.nome || f.nome || x.fone); } catch (e) { ca = 'erro'; } } await log(env, 'f1', String(x.fone).slice(-4) + ' sem margem, aumento depende da base de cálculo → ' + r827 + ' · sem etiqueta 01 I · card ' + ca + ' · não encerrei (B827)'); await x.L('F1: sem margem → ' + r827 + ' (B827)'); x.E.ordem = x.ag; x.E.cpf = '***' + String(x.cpf).slice(-5); x.E.f1 = { t: x.ag, d: tr.d }; return true; } }   /* B827 (Stefany 23/12 13:28): pensão no mínimo sem margem → pede o extrato para calcular o aumento, no lugar do sem margem */\n  await new Promise(r => setTimeout(r, 6000)); const nm = x.nm || pn(f.nome);"],
  # 2) as funções novas
  ["\nasync function ext825(env, ref, EX) {",
   NOVO + "\nasync function ext825(env, ref, EX) {"],
  # 3) extrato chegou e o aumento não entra: quem recebeu o pedido do extrato precisa de resposta → nota para o agente
  [r"""if (!r1.ok) { out.aum = 'fora'; try { await log(env, 'f2', f4 + ' B825: extrato com base de cálculo R$ ' + brl2(+EX.base) + ' → conta do aumento refeita: continua de fora (' + String(r1.m || '?').slice(0, 140) + ')'); } catch (e) {} return out; }""",
   r"""if (!r1.ok) { out.aum = 'fora'; try { await log(env, 'f2', f4 + ' B825: extrato com base de cálculo R$ ' + brl2(+EX.base) + ' → conta do aumento refeita: continua de fora (' + String(r1.m || '?').slice(0, 140) + ')'); } catch (e) {} if (P.b827 && String(env.B827 || '1') !== '0') { try { await nvNota(env, { fone: P.fone, fEnvio: String(ref.fEnvio || P.fEnvio || P.fone), sid: ref.sid || P.sid, conv: String(ref.conv || P.conv || '') }, 'AUMENTO DE SALÁRIO — o EXTRATO que a nuvem pediu chegou: com a base de cálculo dele (R$ ' + brl2(+EX.base) + ') o aumento NÃO entra (' + String(r1.m || '?').slice(0, 160) + '). Responda o cliente com cordialidade que desta vez não foi possível (sem margem), sem prometer aumento.'); } catch (e) {} }   /* B827: quem recebeu o pedido do extrato espera uma resposta */ return out; }"""],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'async function aumPede827(' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b827.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
