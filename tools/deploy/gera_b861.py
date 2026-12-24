#!/usr/bin/env python3
# Gera tools/deploy/publicar/b861.json e aplica em nuvem/worker.js
# B861 (plantão do engenheiro 23/12, rodada das 21:53 — nenhum texto novo a cliente, nada muda em quem recebe mensagem):
# (1) A NUVEM NÃO SABIA COMO ESTÁ CADA ABA DO ROBÔ. Em 23/12 a esteira do C6 parou de ser lida às 20:54 com o robô
#     batendo normal (e à tarde a aba do Quali ficou 1 h 20 presa): daqui não dava para saber se a aba estava fechada,
#     na tela de login ou parada em outra página. O robô 17.90 passa a mandar, junto da batida de cada minuto, o estado
#     de cada aba (minutos sem pulso, página, versão, tela de login, minutos desde que carregou) e há quantos minutos a
#     esteira do C6 foi lida; a nuvem guarda no registro 'pecas' (campos ab e c6e). Só leitura: ninguém é avisado e
#     nada muda no atendimento. Chave B861 = 0 volta ao de antes.
# (2) FALHA FALSA "B675 aumento NÃO entrou na oferta completa (fora da régua do aumento ou o banco não deu oferta)".
#     60 falhas desde 18/12 (12 só em 23/12), todas de regra (idade, espécie, aumento já em andamento) ou de banco sem
#     oferta — nada a consertar. A linha passa a dizer o motivo de verdade; motivo de regra, aumento em andamento ou
#     banco sem oferta NÃO é mais falha; erro passageiro do banco na simulação continua sendo ("a simulação do banco
#     falhou"). Chave B861_AUM = 0 volta ao de antes.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

T = [
 # (1) estado das abas guardado junto das peças
 ["""const PECA_NOME = { atendimento: 'a aba ATENDIMENTO do Botmaker',""",
  """/* B861 (plantão do engenheiro 23/12): estado de cada aba do robô, mandado pelo robô 17.90 na batida (ab: por site — m = min sem pulso (-1 nunca), p = página, v = versão, c = min desde que a aba carregou, o = min desde o registro, pw = tela de login, h = aba escondida; c6e = min desde a última leitura da esteira do C6, -1 nunca). Só guarda; B861 = 0 desliga */
function abas861(env, b) { try { if (String((env && env.B861) || '1') === '0' || !b || !b.ab || typeof b.ab !== 'object' || Array.isArray(b.ab)) return {}; const n = v => Math.max(-1, Math.min(9999, Math.round(+v || 0))); const ab = {}; for (const k of Object.keys(b.ab).slice(0, 10)) { if (!/^[a-z0-9]{1,10}$/.test(k)) continue; const x = b.ab[k]; if (!x || typeof x !== 'object') continue; const y = { m: n(x.m) }; if (x.p != null) { y.p = String(x.p).replace(/[^\\w\\/.#-]/g, '').slice(0, 70); y.v = String(x.v || '').replace(/[^\\d.]/g, '').slice(0, 8); y.c = n(x.c); y.o = n(x.o); if (x.pw) y.pw = 1; if (x.h) y.h = 1; } ab[k] = y; } return { ab, c6e: b.c6e == null ? -1 : n(b.c6e) }; } catch (e) { return {}; } }
const PECA_NOME = { atendimento: 'a aba ATENDIMENTO do Botmaker',"""],
 ["""VALUES ('pecas', ?1, ?2)").bind(JSON.stringify({ t: ag, pap: b.pap.map(String).slice(0, 12), mc: +b.mcMin || 0, zr: +b.zrMin || 0 }), ag + 7 * 86400000).run();""",
  """VALUES ('pecas', ?1, ?2)").bind(JSON.stringify(Object.assign({ t: ag, pap: b.pap.map(String).slice(0, 12), mc: +b.mcMin || 0, zr: +b.zrMin || 0 }, abas861(env, b))), ag + 7 * 86400000).run();"""],
 # (2) o motivo de o aumento não entrar na oferta completa
 ["""  const r = aumCalc({ env, valorBeneficio: f.valorBeneficio, base: f.extr && f.extr.base, margem: f.margem, extrato: !!(f.extrLido || f.extr), idade: f.idade, especie: f.especie || f.esp, ddb: f.ddb }); if (!r.ok) return false;
  const old = await aumLe(env, x.fone); if (old && !['fim', 'nao'].includes(old.st) && Date.now() - (+old.tMod || 0) < 30 * 86400000) return false;
  const A = aumNovo(env, x, f, r, 'sem'); const B = await aumBusca(env, A); if (!B.of) { await aumLog(env, A, 'junto da troca: entra pela conta, mas o banco não deu oferta · ' + B.falhas.join(' · ')); return false; }""",
  """  const r = aumCalc({ env, valorBeneficio: f.valorBeneficio, base: f.extr && f.extr.base, margem: f.margem, extrato: !!(f.extrLido || f.extr), idade: f.idade, especie: f.especie || f.esp, ddb: f.ddb }); if (!r.ok) { x.mot861 = { q: 'regra', m: String(r.m || '') }; return false; }   /* B861: o motivo vai para a linha do B675 */
  const old = await aumLe(env, x.fone); if (old && !['fim', 'nao'].includes(old.st) && Date.now() - (+old.tMod || 0) < 30 * 86400000) { x.mot861 = { q: 'andamento', m: 'estado ' + String(old.st || '') }; return false; }
  const A = aumNovo(env, x, f, r, 'sem'); const B = await aumBusca(env, A); if (!B.of) { await aumLog(env, A, 'junto da troca: entra pela conta, mas o banco não deu oferta · ' + B.falhas.join(' · ')); x.mot861 = { q: aumSoTrans(B.falhas, env) ? 'passageiro' : 'banco', m: B.falhas.join(' · ') }; return false; }"""],
 ["""  const ok = await junto(env, { fone: P.fone, fEnvio: P.fEnvio || P.fone, sid: P.sid, conv: P.conv, nome: P.nome || '', cpf: cpf || P.cpf }, fA, P);
  await log(env, 'f2', f4 + (ok ? ' B675 aumento ENTROU na oferta completa (' + P.oferta.itens.map(y => y.tipo).join(' + ') + ')' : ' B675 aumento NÃO entrou na oferta completa (fora da régua do aumento ou o banco não deu oferta — ver log:aum)'));""",
  """  const x861 = { fone: P.fone, fEnvio: P.fEnvio || P.fone, sid: P.sid, conv: P.conv, nome: P.nome || '', cpf: cpf || P.cpf }; const ok = await junto(env, x861, fA, P);
  await log(env, 'f2', f4 + (ok ? ' B675 aumento ENTROU na oferta completa (' + P.oferta.itens.map(y => y.tipo).join(' + ') + ')' : ' B675 aumento NÃO entrou na oferta completa (' + aumMot861(env, x861.mot861) + ')'));"""],
 ["""async function aumNaOferta675(env, P, f, cpf, L, d) {""",
  """/* B861 (plantão do engenheiro 23/12): a linha do B675 dizia sempre 'fora da régua do aumento ou o banco não deu oferta' e virava falha (60 desde 18/12, nenhuma com o que consertar). Agora diz o motivo; regra, aumento em andamento e banco sem oferta não são falha (ver falhaTxt); erro passageiro do banco continua sendo. B861_AUM = 0 volta ao texto antigo */
const AUM_VELHO861 = 'fora da régua do aumento ou o banco não deu oferta — ver log:aum';
function aumMot861(env, mo) { try { if (String((env && env.B861_AUM) || '1') === '0' || !mo || !mo.q) return AUM_VELHO861; const m = String(mo.m || '').replace(/\\s+/g, ' ').trim().slice(0, 160); if (mo.q === 'regra') return 'regra: ' + (m || 'fora da régua do aumento'); if (mo.q === 'andamento') return 'já tem aumento em andamento neste telefone' + (m ? ': ' + m : ''); if (mo.q === 'banco') return 'sem oferta do banco: ' + (m || 'sem motivo') + ' — ver log:aum'; if (mo.q === 'passageiro') return 'a simulação do banco falhou: ' + (m || 'sem motivo') + ' — ver log:aum'; return AUM_VELHO861; } catch (e) { return AUM_VELHO861; } }
async function aumNaOferta675(env, P, f, cpf, L, d) {"""],
 ["""const falhaTxt = (env, linha) => { const t = String(linha); if (""",
  """const falhaTxt = (env, linha) => { const t = String(linha); if (String((env && env.B861_AUM) || '1') !== '0' && /^\\S{1,8} B675 aumento NÃO entrou na oferta completa \\((regra: |já tem aumento em andamento|sem oferta do banco: )/.test(t)) return '';   /* B861: motivo de regra, aumento em andamento ou banco sem oferta não é falha */ if ("""],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'abas861' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b861.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
