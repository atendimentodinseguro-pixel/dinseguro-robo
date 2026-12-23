#!/usr/bin/env python3
# Gera tools/deploy/publicar/b851.json e aplica em nuvem/worker.js
# B851 (plantão do engenheiro 23/12, rodada das 19:53 — conserto de 2 defeitos; nenhum texto novo, nada muda em quem recebe mensagem):
# (1) CLT COM O DATAPREV FORA GASTAVA O LIMITE DIÁRIO DA PRESENÇA. Em 23/12 (virada de competência do Crédito do
#     Trabalhador, o dia inteiro) cada cliente era consultado de novo a cada 30 min (B789) nos dois bancos: ~140
#     consultas para 27 clientes, e às 10h a Presença passou a responder "Você atingiu o limite de consultas de hoje"
#     para todo mundo até a meia-noite. Agora: depois de uma resposta "Dataprev fora", a consulta seguinte de qualquer
#     cliente vai SÓ À FACTA (é ela que diz se o Dataprev voltou). Continua fora → tudo igual (mesmo aviso, mesma
#     espera de 30 min, mesmas 4 tentativas). A FACTA respondeu outra coisa → a nuvem apaga a marca e faz na hora a
#     consulta completa (Presença, FACTA e C6), e só essa decide. Nenhuma decisão sai de uma sonda.
#     Marca no kv do D1: clt_dpfora (hora da última resposta "Dataprev fora", vale 20 h). Contadores b851_sonda e
#     b851_voltou. Chave B851 = 0 volta ao de antes.
# (2) "AUMENTO REFEITO" FALSO (B589). A reconferência do aumento pelo extrato lia a parcela guardada como número
#     (34.26) com o leitor de texto em formato brasileiro, que tira o ponto: 34,26 virava 3.426,00 (53,2 virava 532).
#     Com isso toda reconferência "mudava" a parcela: o agente era chamado com "Aumento REFEITO… corrija com o valor
#     novo antes do SIM" e um valor estimado diferente do que o banco simulou (14 de 16 casos desde 17/12).
#     Agora número é lido como número. Chave B851_PARC = 0 volta ao de antes.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

T = [
 # ajudantes do CLT
 ["""let CLT_789_ENV = {};""",
  """let CLT_789_ENV = {};
/* B851 (plantão do engenheiro 23/12): com o Dataprev fora para todos (virada de competência), cada nova tentativa do B789 consultava a Presença de novo e o limite diário dela acabou às 10h. Depois de uma resposta 'Dataprev fora' (marca clt_dpfora no kv do D1, vale 20 h) a consulta seguinte vai só à FACTA; quando ela responder outra coisa, a marca sai e a consulta completa é feita na hora. Nenhuma decisão sai de uma sonda. B851 = 0 volta ao de antes */
const b851On = env => String((env && env.B851) || '1') !== '0';
async function clt851Fora(env, ag) { try { if (!b851On(env) || !env.DB) return false; const r = await env.DB.prepare("SELECT v FROM kv WHERE k = 'clt_dpfora' AND exp > ?1").bind(ag).first(); return !!(r && +r.v > 0 && ag - (+r.v) >= 0 && ag - (+r.v) < 20 * 3600000); } catch (e) { return false; } }
async function clt851Marca(env, ag, on) { try { if (!env.DB) return; if (on) await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('clt_dpfora', ?1, ?2)").bind(String(ag), ag + 20 * 3600000).run(); else await env.DB.prepare("DELETE FROM kv WHERE k = 'clt_dpfora'").run(); } catch (e) {} }"""],
 # a consulta: sonda só na FACTA enquanto a marca vale
 ["""async function cltConsulta(env, C) {
  C.ex = C.ex || {};
  C.ex.presencabank = await cltSimula(env, 'presencabank', 'clt', { covenant_group: 'clt', simulation_basis: 'by_full_available', client: cltCli(C) });""",
  """async function cltConsulta(env, C) {
  C.ex = C.ex || {};
  if (await clt851Fora(env, Date.now())) {   /* B851: sonda — só a FACTA diz se o Dataprev voltou; a Presença e o C6 ficam para a consulta completa */
    C.s8 = 1; C.ex.presencabank = 'erro:sonda B851 (a Presença não foi consultada)'; delete C.ex.c6s;
    C.ex.facta = await cltSimula(env, 'facta', 'clt', { simulation_basis: 'by_full_available', client: cltCli(C), bank_options: { authorization_channel: 'whatsapp', employment_source: 'authorization' } });
    C.st = 'cons'; C.tCons = Date.now(); C.prox = Date.now() + 25000; await cntMais(env, 'clt_consulta'); try { await cntMais(env, 'b851_sonda'); } catch (e851) {}
    await cltLog(env, C, 'B851: o Dataprev estava fora há pouco → consulta só a FACTA primeiro (poupa o limite diário da Presença) · FACTA ' + String(C.ex.facta).slice(0, 12)); return;
  }
  delete C.s8;
  C.ex.presencabank = await cltSimula(env, 'presencabank', 'clt', { covenant_group: 'clt', simulation_basis: 'by_full_available', client: cltCli(C) });"""],
 # resposta 'Dataprev fora' → marca
 ["""  C.n789 = (+C.n789 || 0) + 1; const noite = cltNoite(env, h) || h >= 21;""",
  """  C.n789 = (+C.n789 || 0) + 1; const noite = cltNoite(env, h) || h >= 21; if (b851On(env)) await clt851Marca(env, ag, 1);   /* B851 */"""],
 # a sonda nunca decide: a FACTA respondeu outra coisa → consulta completa
 ["""c6: I.c6 ? 'oferta sem selfie' : '' };
    if (D.acao !== 'oferta') {""",
  """c6: I.c6 ? 'oferta sem selfie' : '' };
    if (C.s8 && D.acao !== 'dataprev') {   /* B851: sonda só na FACTA */
      if (!I.facta.term && el < 4 * CLT_MIN) { prox(1); return cltPoe(env, C); }
      delete C.s8; await clt851Marca(env, ag, 0); try { await cntMais(env, 'b851_voltou'); } catch (e851) {}
      await cltLog(env, C, 'B851: a FACTA ' + (I.facta.term ? 'não respondeu mais "Dataprev fora" (' + ((I.facta.code + ' ' + I.facta.motivo).trim() || 'respondeu').slice(0, 60) + ')' : 'não respondeu em 4 min') + ' → consulta completa agora (Presença e C6 entram)');
      await cltConsulta(env, C); return cltPoe(env, C);
    }
    if (D.acao !== 'oferta') {"""],
 # consulta completa com resposta de verdade (nenhum banco fala em Dataprev fora) → a marca sai
 ["""    if (D.acao === 'oferta') return cltOferta(env, C, D.banco, I[D.banco].sims, 'clt');""",
  """    if (D.acao !== 'dataprev' && b851On(env) && !I.presencabank.dpFora && !I.facta.dpFora) await clt851Marca(env, ag, 0);   /* B851: resposta de verdade dos bancos (nenhum fala em Dataprev fora) = o Dataprev voltou → a marca sai */
    if (D.acao === 'oferta') return cltOferta(env, C, D.banco, I[D.banco].sims, 'clt');"""],
 # (2) parcela guardada como número
 ["""const old = numL2(A.parcReal || A.parc) || +A.parc || 0;""",
  """const n851 = v => typeof v === 'number' ? v : (/^\\s*\\d+\\.\\d{1,2}\\s*$/.test(String(v == null ? '' : v)) ? parseFloat(v) : numL2(v)); const old = (String(env.B851_PARC || '1') !== '0' ? (n851(A.parcReal) || n851(A.parc)) : numL2(A.parcReal || A.parc)) || +A.parc || 0;   /* B851: a parcela guardada como número (34.26) era lida como texto brasileiro e virava 3.426 → 'aumento refeito' falso */"""],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'b851On' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b851.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
