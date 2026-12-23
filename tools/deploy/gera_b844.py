#!/usr/bin/env python3
# Gera tools/deploy/publicar/b844.json e aplica em nuvem/worker.js
# B844 — ASSINOU, O BANCO APROVOU E O BENEFÍCIO ESTÁ BLOQUEADO: A NUVEM VÊ NO DETALHE DO C6 E PEDE O DESBLOQUEIO
# (Stefany 23/12 17:10: "essa cliente foi aprovada mais cedo e não foi solicitado o desbloqueio dela… o status que está
# marcando lá pode ter enganado… no detalhe, a gente já assinou e está com o benefício só bloqueado… tem que mandar o
# procedimento de desbloqueio e mostrar a nuvem no detalhe, nesses casos").
# Caso real do dia: cliente do C6 assinou às 10:33; o New Corban mostrava só "ANDAMENTO" (sem detalhe) e o C6 Autorizador
# mostrava "AND · AG DESBLOQ BNF · CONCLUÍDO". Ninguém pediu o desbloqueio até 17:13. Na conferência achei mais 2 clientes
# iguais na esteira do C6. Três defeitos somados:
#  1) a nuvem não reconhecia "AG DESBLOQ BNF" / "AGUARDA DESBLOQ BNF" do C6 como fase de DESBLOQUEIO (só reconhecia
#     "bloqueado para empréstimo", "benefício bloqueado", "AVERBE JÁ" e o código 266);
#  2) a conferência de 5 em 5 minutos (evolução) olha no máximo 200 propostas em andamento e a lista vinha na ordem do
#     New Corban, as de atualização mais ANTIGA primeiro: com mais de 200 em andamento, as propostas de hoje ficavam de
#     FORA (em 23/12 17:40 a lista tinha 200 e nenhuma de hoje);
#  3) a proposta que APARECE na esteira do C6 já numa fase que pede ação (ela só entra na esteira depois de assinada) não
#     disparava a conferência na hora: só disparava quando MUDAVA de uma fase para outra; e entrava na linha do tempo com
#     a hora do meio-dia, podendo ficar atrás de um retorno mais novo sem fase.
# AGORA (chave B844; 0 volta ao de antes):
#  1) no C6, "AG/AGUARDA DESBLOQ BNF" é fase DESBLOQUEIO na evolução (não vale para "DESBLOQ ENTR", benefício com menos
#     de 91 dias, nem quando os retornos do banco já falam em TBM / entrante / concessão): a evolução grava a fase, cria o
#     acompanhamento do desbloqueio e CHAMA O AGENTE, com a ordem de conferir o TIPO do bloqueio antes de mandar o
#     desbloqueio padrão. A nuvem não manda o passo a passo sozinha: o mesmo status do C6 serve para o bloqueio que o
#     cliente resolve e para o de TBM (troca de banco do benefício), que ele não resolve (2 casos reais conferidos no dia);
#  2) com mais de 200 em andamento: as EVO_NOVAS (150) mais novas entram em TODA volta e as outras entram em rodízio;
#  3) proposta que aparece na esteira do C6 já em fase de ação entra com a hora da leitura e dispara a conferência na hora.
# Não muda texto ao cliente: quem fala é o agente, com o desbloqueio padrão (dsg25 + dsg25a).
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

AJUDA = (
  "/* B844 (Stefany 23/12 17:10, cliente do C6 assinada às 10:33, 'AG DESBLOQ BNF' no Autorizador e o New Corban só em ANDAMENTO: ninguém pediu o desbloqueio até 17:13; mais 2 iguais na esteira): (1) 'AG/AGUARDA DESBLOQ BNF' do C6 é fase DESBLOQUEIO na evolução: o AGENTE é chamado para conferir o tipo do bloqueio e mandar o desbloqueio padrão (não vale para 'DESBLOQ ENTR', benefício com menos de 91 dias, nem quando os retornos do banco já falam em TBM / entrante / concessão); (2) com mais de 200 propostas em andamento, as EVO_NOVAS (150) mais novas entram em toda volta da evolução e as outras em rodízio (antes a lista vinha das mais antigas e as de hoje ficavam de fora); (3) proposta que aparece na esteira do C6 já em fase de ação entra com a hora da leitura e dispara a evolução na hora. B844 = 0 desliga tudo. */\n"
  "const b844On = env => String((env && env.B844) || '1') !== '0';\n"
  "const c6Tres844 = tx => String(tx || '').split(' · ').slice(0, 3).join(' · ');   /* situação · atividade · formalização (sem o nome do cliente, que vem depois) */\n"
  "const C6_DESB844 = /\\bAG(UARDA(NDO)?)?\\.?\\s+DESBLOQ\\w*\\.?\\s+BNF\\b/i;\n"
  "const C6_NAORESOLVE844 = /\\bTBM\\b|TRANSFER[EÊ]NCIA\\s+DE\\s+BENEF|ENTRANTE|DESBLOQ\\w*\\.?\\s+ENTR|CONCESS[AÃ]O/i;   /* bloqueio que o cliente NÃO resolve desbloqueando */\n"
  "const EVO_C6DESB844 = ['desbloqueio', C6_DESB844, 'conferir o TIPO do bloqueio antes de mandar: no C6 o DESBLOQ BNF vale para o bloqueio que o cliente resolve e também para TBM (troca de banco do benefício) e benefício novo, que ele NÃO resolve. Bloqueado para empréstimo pelo beneficiário → mandar o DESBLOQUEIO padrão (1 linha sua + dsg25a + dsg25, B461). TBM ou benefício novo → NÃO mandar o passo a passo: explicar o prazo. Se ele disser que já desbloqueou, pedir o extrato de empréstimo de hoje em PDF e conferir'];\n"
  "function evoC6Desb844(env, top, d, R, ag) { try { if (!b844On(env) || !top) return null; const tx = c6Tres844(top.tx); if (!C6_DESB844.test(tx) || /ENTR/i.test(tx)) return null; if (!/c6/i.test(String((((d || {}).proposal || {}).bank || {}).name || ''))) return null; if ((R || []).some(r => r && ag - (+r.t || 0) < 6 * 86400000 && C6_NAORESOLVE844.test(String(r.tx || '')))) return null;   /* o banco já disse TBM / entrante / concessão nos retornos: o cliente não resolve desbloqueando */ if (desbWaPode(d, [{ tx }], ag)) return null;   /* benefício com menos de 91 dias */ return EVO_C6DESB844; } catch (e) { return null; } }\n"
  "const c6Acao844 = (env, tx) => !!(evoFase(tx) || (b844On(env) && C6_DESB844.test(c6Tres844(tx)) && !/ENTR/i.test(c6Tres844(tx))));\n"
  "const evoT844 = p => { const d = (p && p.dates) || {}; const dt = s => Date.parse(String(s || '').replace(' ', 'T') + '-03:00') || 0; return Math.max(dt(d.updated_at), dt(d.formalization_date), dt(d.created_at)); };\n"
  "async function evoLista844(env, F, ag, kq, kp) { const MAX = 200; if (!b844On(env) || F.length <= MAX) return F.map(p => p.id).slice(0, MAX); const nv = +env.EVO_NOVAS; const NV = Math.max(50, Math.min(MAX, Number.isFinite(nv) && nv > 0 ? Math.floor(nv) : 150)); const O = F.slice().sort((a, b) => evoT844(b) - evoT844(a)); const novas = O.slice(0, NV).map(p => p.id); const resto = O.slice(NV).map(p => p.id); const cab = MAX - NV; let rp = +(await kq('evo_resto_pos')) || 0; if (rp >= resto.length) rp = 0; const giro = cab > 0 ? resto.slice(rp, rp + cab) : []; if (cab > 0) await kp('evo_resto_pos', rp + cab >= resto.length ? 0 : rp + cab, 86400000);\n"
  "  if (ag - (+(await kq('evo844_log')) || 0) > 3600000) { await kp('evo844_log', String(ag), 86400000); try { await log(env, 'f2', 'EVOLUÇÃO: ' + F.length + ' propostas em andamento e cabem ' + MAX + ' por volta → as ' + novas.length + ' mais novas entram em toda volta e as outras ' + resto.length + ' em rodízio de ' + cab + ' a cada lista (B844)'); } catch (e) {} } return novas.concat(giro); }\n"
)

T = [
  # 0) ajudantes
  ["function evoFase757(env, tx, d) {",
   AJUDA + "function evoFase757(env, tx, d) {"],
  # 1) a evolução reconhece o desbloqueio do C6 pelo detalhe do Autorizador (e chama o agente para conferir o tipo do bloqueio)
  ["const f = semMarg654(env, top.tx) ? null : evoFase757(env, top.tx, d);",
   "const f = semMarg654(env, top.tx) ? null : (evoFase757(env, top.tx, d) || evoC6Desb844(env, top, d, R, ag));"],
  # 2) lista da evolução: as mais novas sempre, as outras em rodízio
  [".trim()))).map(p => p.id).slice(0, 200);",
   ".trim()))); C = await evoLista844(env, C, ag, kq, kp);"],
  # 3) esteira do C6: proposta que aparece já em fase de ação entra com a hora da leitura…
  ["t: (mudou && a) ? Date.now() : (ltDataC6(x.d) || Date.now()),",
   "t: ((mudou && a) || (!a && !sem && b844On(env) && c6Acao844(env, c6Txt(x)))) ? Date.now() : (ltDataC6(x.d) || Date.now()),"],
  # 4) …e dispara a evolução na hora
  ["const M6 = L.filter(o => /\\(antes:/.test(o.de) && evoFase(o.tx)).map(o => o.prop).slice(0, 20);",
   "const M6 = L.filter(o => (/\\(antes:/.test(o.de) || (b844On(env) && !sem && /apareceu na esteira/.test(o.de))) && c6Acao844(env, o.tx)).map(o => o.prop).slice(0, 20);"],
]

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90])
    s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b844.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
