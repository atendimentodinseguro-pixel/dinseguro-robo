#!/usr/bin/env python3
# Gera tools/deploy/publicar/b892.json e aplica em nuvem/worker.js
# B892 — DOIS DEFEITOS DA EVOLUÇÃO DA PROPOSTA, achados em 24/12 a partir de 2 casos reais do C6 (bloqueio por TBM):
#
#  A) "AVERBADORA" NÃO É "AVERBADO". À noite o C6 escreve nas observações "Não é possível acionar a averbadora no momento
#     pois está fora da grade horária configurada. Próximo horário disponível: …" (e duas variantes com "Crítica retornada…"
#     e "Solicitação de Autorização de Portabilidade…"). A fase "aprovado" procurava AVERBAD e casava com "averbadora":
#     a proposta virava APROVADA às 22h e voltava para "desbloqueio" às 6h/7h, quando o C6 tenta de novo. Em 20 dias:
#     72 avisos desses em 31 propostas, 46 viradas falsas para "aprovado" em 26 propostas. Efeitos: o agente chamado à noite
#     para "dar o retorno de APROVADO" e de novo de manhã para "mandar o DESBLOQUEIO"; a cobrança diária do desbloqueio
#     pulada no dia em que o aviso era o retorno mais novo ("o banco não pede mais o desbloqueio": 3 em 23/12); etiquetas de
#     aprovação postas antes da hora; e a aprovação de verdade, quando vinha, não mudava a fase (já estava "aprovado").
#     Agora "averbadora/averbador" não conta como averbado: o aviso é retorno NEUTRO (a fase guardada continua).
#     A fase "aprovado" que já ficou guardada por causa desse aviso se corrige sozinha na volta seguinte (vale a fase do
#     retorno anterior ao aviso), sem chamar o agente.
#
#  B) BLOQUEIO POR TBM NÃO É DESBLOQUEIO DO CLIENTE. O C6 escreve "Proposta Aprovada com Benefício Bloqueado … Tipo de
#     bloqueio: 2 - Bloqueado por TBM … Benefício bloqueado para empréstimo: Sim". A nuvem lia só "benefício bloqueado":
#     fase "desbloqueio" → tarefa do agente "mandar o DESBLOQUEIO padrão", régua, etiqueta 01 R e a COBRANÇA DIÁRIA do
#     desbloqueio (a guarda da cobrança conhecia "transferência de benefício", "entrante" e "concessão", mas não a sigla TBM).
#     Caso real: em 23/12 a cobrança "falta só desbloquear o benefício" saiu pelo WhatsApp Web para um cliente bloqueado por
#     TBM desde 18/12 — o agente já tinha avaliado e não mandado, de propósito. Regra da Stefany (24/12 08:51): no TBM o
#     cliente liga no 135 só para perguntar quando termina o prazo.
#     Agora, quando o retorno MAIS NOVO que diz o tipo do bloqueio fala em TBM / transferência de benefício:
#       - a fase da proposta é "tbm" (não "desbloqueio"): sem régua, sem etiqueta 01 R, fora da cobrança diária;
#       - o agente é chamado 1 vez com a tarefa do TBM (não mandar o desbloqueio; explicar; 135 só para saber o prazo) — e
#         nem isso se uma mensagem nossa com o 135 já saiu nos últimos 3 dias;
#       - a cobrança diária confere de novo na hora (50 observações) e não manda desbloqueio para TBM;
#       - a régua da fase final para de cobrar desbloqueio de quem a nuvem marcou como TBM;
#       - o aviso "TROCA PARADA (desbloqueio) … ligar e fazer junto" (B814) não sai para troca bloqueada por TBM.
#     Quando o banco passar a dizer outro tipo ("1 - Bloqueado pelo segurado", "0 - Sem bloqueio"), vale o mais novo.
#
# Não muda: textos a cliente, horários, o desbloqueio de quem bloqueou pelo Meu INSS, benefício novo/entrante/concessão,
# anuência, documento, conta. Chave B892 (0 volta tudo como era).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

DECL = (
  "/* B892 (engenheiro 24/12; regra da Stefany 24/12 08:51 'Tem que ligar no 135 e perguntar quando dá o prazo'): (A) 'averbadora' não é 'averbado' — o aviso noturno do C6 'Não é possível acionar a averbadora … fora da grade horária' virava fase APROVADO (72 avisos em 31 propostas em 20 dias; 46 viradas falsas): agora é retorno neutro. (B) bloqueio por TBM (troca do banco de recebimento do benefício) não é desbloqueio do cliente: fase 'tbm', tarefa própria para o agente (135 só para saber o prazo), fora da cobrança diária, da régua, da etiqueta 01 R e do aviso de troca parada. Vale o retorno MAIS NOVO que diz o tipo do bloqueio. B892 = 0 desliga tudo. */ "
  "let ENV892 = null;   /* ambiente da última entrada (relógio, fila, pedido, evolução, radar): as funções sem 'env' leem a chave B892 por aqui */ "
  "const b892On = env => String((((env || ENV892) || {}).B892) || '1') !== '0'; "
  "const EVO_APROV892 = /ENTRANTE|DESBLOQ\\W*ENTR|AVERBAD(?!OR)|INTEGRAD|APROVAD|DATAPREV\\W+AUTORIZ/i;   /* a mesma lista da fase 'aprovado', com AVERBAD que não seja AVERBADOR(A) */ "
  "const TBM892_RE = /\\bTBM\\b|TRANSFER[EÊ]NCIA\\s+D[EO]\\s+BENEF/i; const TIPOBLOQ892_RE = /TIPO\\s+DE\\s+BLOQUEIO\\s*:/i; "
  "function tbm892(R) { try { const L = (R || []).filter(r => r && r.tx).slice().sort((a, b) => (+b.t || 0) - (+a.t || 0)); const r = L.find(x => TBM892_RE.test(String(x.tx)) || TIPOBLOQ892_RE.test(String(x.tx))); return !!(r && TBM892_RE.test(String(r.tx))); } catch (e) { return false; } }   /* o retorno MAIS NOVO que diz o tipo do bloqueio fala em TBM? ('Tipo de bloqueio: 1 - Bloqueado pelo segurado' ou '0 - Sem bloqueio' mais novo → não) */ "
  "const EVO_TBM892 = ['tbm', TBM892_RE, 'TBM (troca de banco do benefício): NÃO mandar desbloqueio; orientar a ligar no 135 só para saber quando o bloqueio termina e avisar aqui (regra Bloqueio por TBM, situação 07). A proposta segue aprovada; não afirmar prazo nosso; se o passo a passo já foi mandado, avisar que agora não adianta fazer'];   /* o motivo do agente é cortado em 400 letras (B883): o essencial fica nas primeiras 136 da ação */ "
  "function evoTbm892(env, f0, top, R) { try { if (!b892On(env) || !top || !tbm892(R)) return null; if (f0 && f0[0] === 'desbloqueio') return EVO_TBM892; if (!f0) { const tx = c6Tres844(top.tx); if (C6_DESB844.test(tx) && !/ENTR/i.test(tx)) return EVO_TBM892; } return null; } catch (e) { return null; } }   /* fase 'desbloqueio' (ou o 'AG DESBLOQ BNF' do C6) com o banco dizendo TBM → fase 'tbm' */ "
  "const soAvb892 = tx => { const s = String(tx || ''); return /AVERBADOR/i.test(s) && !EVO_APROV892.test(s) && !evoFase(s); };   /* retorno que só parecia 'aprovado' por causa da palavra 'averbadora' */ "
  "async function tbmMarca892(env, fone, ag) { try { if (!env.DB) return; const f = f13(fone); if (!/^55\\d{11}$/.test(f)) return; await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('tbm892:' + f, String(ag), ag + 7 * 864e5).run(); } catch (e) {} } "
  "async function tbmTem892(env, fone) { try { if (!b892On(env) || !env.DB) return false; const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind('tbm892:' + f13(fone), Date.now()).first(); return !!(r && r.v); } catch (e) { return false; } }   /* marca por telefone (7 dias) para a régua da fase final não cobrar desbloqueio de TBM */ "
)

T = [
  # 1 — declarações
  ["const EVO_NEUTRO714 = ",
   DECL + "const EVO_NEUTRO714 = "],
  # 2 — fase 'aprovado': averbadora não é averbado
  ["for (const f of EVO_FASES) if (f[1].test(s) && !(f[0] === 'aprovado' && /REPROVAD|N[AÃ]O\\s+APROVAD/i.test(s))) return f; return null; };",
   "for (const f of EVO_FASES) if (f[1].test(s) && !(f[0] === 'aprovado' && (/REPROVAD|N[AÃ]O\\s+APROVAD/i.test(s) || (b892On() && !EVO_APROV892.test(s))))) return f; return null; };   /* B892: 'averbadora' (aviso de fora da grade horária) não é 'averbado' */"],
  # 3 — evolução: guarda o ambiente
  ["async function evoUm(env, id) { const ag = Date.now();",
   "async function evoUm(env, id) { ENV892 = env; const ag = Date.now();"],
  # 4 — evolução: fase 'tbm'
  ["const f = semMarg654(env, top.tx) ? null : (evoFase757(env, top.tx, d) || evoC6Desb844(env, top, d, R, ag));   /* B757 */",
   "const f0892 = semMarg654(env, top.tx) ? null : (evoFase757(env, top.tx, d) || evoC6Desb844(env, top, d, R, ag));   /* B757 */ const f = evoTbm892(env, f0892, top, R) || f0892;   /* B892: bloqueio por TBM não é desbloqueio do cliente */"],
  # 5 — evolução: a fase 'aprovado' guardada que vinha do aviso da averbadora se corrige sozinha
  ["const memo717 = String(env.EVO_NEUTRO_MEMO || '1') !== '0'; const fAnt717 = ant ? ant.split('|')[0] : '';",
   "const memo717 = String(env.EVO_NEUTRO_MEMO || '1') !== '0'; let fAnt717 = ant ? ant.split('|')[0] : ''; let cura892 = ''; if (!f && fAnt717 === 'aprovado' && b892On(env)) { try { const tA892 = +ant.split('|')[1] || 0; const L892 = R.filter(r => (+r.t || 0) <= tA892); const v892 = L892.find(r => evoFase757(env, r.tx, d) || soAvb892(r.tx)); if (v892 && soAvb892(v892.tx)) { const p892 = L892.find(r => evoFase757(env, r.tx, d)); const a892 = p892 ? evoFase757(env, p892.tx, d) : null; const c892 = ((p892 && (evoTbm892(env, a892, p892, R) || a892)) || [])[0] || 'outra'; if (c892 !== 'aprovado') { cura892 = c892; fAnt717 = c892; } } } catch (e892) {} }   /* B892: a fase 'aprovado' guardada vinha do aviso da averbadora (o retorno com fase mais novo, até a hora guardada, é ele) → vale a fase do retorno anterior ao aviso */"],
  # 6 — evolução: registro da correção e contador do aviso neutro
  ["await kp(kE, chave, 20 * 86400000); if (!f) { if (semMarg654(env, top.tx))",
   "await kp(kE, chave, 20 * 86400000); if (!f) { if (cura892) { try { await cntMais(env, 'b892_cura'); } catch (e) {} await log(env, 'f2', 'EVOLUÇÃO ' + String(br.proposal_number || id) + ': B892 a fase \"aprovado\" guardada vinha do aviso \"averbadora fora da grade horária\" (não é aprovação) → corrigida para \"' + cura892 + '\", sem chamar o agente'); } else if (b892On(env) && soAvb892(top.tx)) { try { await cntMais(env, 'b892_avb'); } catch (e) {} } if (semMarg654(env, top.tx))"],
  # 7 — evolução: marca do TBM por telefone (para a régua) e contador
  ["f9 = await foneAtivo640(env, d, f9);   /* B640 */ if (f[0] === 'aprovado')",
   "f9 = await foneAtivo640(env, d, f9);   /* B640 */ if (f[0] === 'tbm') { try { await tbmMarca892(env, f9, ag); await cntMais(env, 'b892_tbm'); } catch (e) {} }   /* B892 */ if (f[0] === 'aprovado')"],
  # 8 — evolução: a orientação do 135 já saiu nos últimos 3 dias → não chama de novo
  ["aprovado: /aprovad/i }[f[0]];",
   "aprovado: /aprovad/i, tbm: /\\blig[^\\n.!?]{0,40}\\b135\\b|\\b(central|telefone|n[úu]mero)\\s+(do\\s+INSS\\s+)?\\*?135\\b/i }[f[0]];   /* B892: só a ORIENTAÇÃO do 135 conta como já mandada (não um '135' solto, como um valor) */"],
  # 9 — cobrança diária: TBM não recebe desbloqueio
  ["function desbWaPode757(env, d9, R9, ag) { if (",
   "function desbWaPode757(env, d9, R9, ag) { if (b892On(env) && tbm892(R9)) return 'o banco informou bloqueio por TBM (troca do banco de recebimento do benefício): o cliente não resolve desbloqueando — sem cobrança de desbloqueio (B892)'; if ("],
  # 10 — régua da fase final: TBM não recebe cobrança de desbloqueio
  ["if (R.fone && R.fase !== 'anuencia' && await mfrustTem700(env, R.fone)) { await fim('margem frustrada (B700): o cliente não tem margem, não cobrar o desbloqueio'); continue; }",
   "if (R.fone && R.fase !== 'anuencia' && await mfrustTem700(env, R.fone)) { await fim('margem frustrada (B700): o cliente não tem margem, não cobrar o desbloqueio'); continue; } if (R.fone && R.fase !== 'anuencia' && await tbmTem892(env, R.fone)) { await fimOk('bloqueio por TBM (B892): o cliente não resolve desbloqueando, sem cobrança de desbloqueio'); continue; }"],
  # 11 — aviso de troca parada: TBM fica de fora
  ["const f = ob ? b814Fase(ob) : null; if (!f) continue;",
   "const f = ob ? b814Fase(ob) : null; if (!f) continue; if (f.fase === 'desbloqueio' && b892On(env) && tbm892((ob || []).filter(x => x && x.text && String(x.source || '') === 'API').map(x => ({ t: Date.parse(x.created_at) || 0, tx: String(x.text) })))) { try { await cntMais(env, 'b892_b814'); } catch (e) {} continue; }   /* B892: troca bloqueada por TBM — 'ligar e fazer junto' não resolve */"],
  # 12, 13, 14 — entradas da nuvem guardam o ambiente
  ["async scheduled(ev, env, ctx) { try { await reguaLe(env); } catch (e) {}",
   "async scheduled(ev, env, ctx) { ENV892 = env; try { await reguaLe(env); } catch (e) {}"],
  ["async queue(batch, env, ctx) { await filaConsome(batch, env); },",
   "async queue(batch, env, ctx) { ENV892 = env; await filaConsome(batch, env); },"],
  ["async fetch(req, env, ctx) { try { await reguaLe(env); } catch (e) {}",
   "async fetch(req, env, ctx) { ENV892 = env; try { await reguaLe(env); } catch (e) {}"],
  # 15 — radar da cobrança guarda o ambiente
  ["async function anuWaVarre(env) { if (String(env.ANU_WA || '1') === '0'",
   "async function anuWaVarre(env) { ENV892 = env; if (String(env.ANU_WA || '1') === '0'"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'ENV892' not in s, 'o worker já tem a B892 — gere a partir do arquivo limpo (git checkout nuvem/worker.js)'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        (raiz / 'tools/deploy/publicar/b892.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
