#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1185.json (ou publicar/b1185.json com --publicar) e aplica em nuvem/worker.js
# B1185 — DAYCOVAL: O MOTIVO CHEGA AO AGENTE E A CONFERÊNCIA É RESPONDIDA NA HORA
#
# De onde veio (visto ao vivo 28/12 19:33 e 19:35, final 0956; pedidos de 14:22, 15:23, 19:32 e 19:35): o portal do Daycoval não mostrou a tabela do
# invalidez para o cliente. O robô devolveu esse motivo, mas o chamado ao agente dizia só "o robô não fez em N min", e ele pedia o robô de novo. E o pedido
# "ROBO: conferir no Daycoval a situação das propostas do CPF" não tem quem execute: voltava vazio depois de 22 min (final 6217, 5 vezes em 28/12).
#
# O que faz: (1) tabela que o portal não oferece vale como recusa do banco: o agente segue a régua ou dá o retorno, sem chamar a Stefany (regra 16.31,
# Stefany 07/12: "identificou que o banco não faz, passa para o outro"); (2) nos outros erros de tela, o chamado leva a resposta do portal; (3) a lista de
# todas as propostas do portal, que o robô 18.06 manda na batida, responde a conferência na hora, com nota e chamado. Lista com mais de 3 h: como era.
# B1185 = 0 desliga. Contadores: b1185_tabela, b1185_confere.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

CONF = r"""/* B1185 (28/12, final 6217: 5 pedidos 'conferir no Daycoval' voltaram vazios): o robô 18.06 manda na batida todas as propostas que lê no portal (kv rob_dcyt); a nuvem responde a conferência na hora, com nota e chamado. Lista com mais de 3 h = como era. B1185 = 0 desliga */
async function dcyConf1185(env, P, fone, conv, tx) { try { if (String((env && env.B1185) || '1') === '0' || !env.DB || !/daycoval/i.test(tx) || !/\bconfer|\bverific|\bolhar\b|\bver\b|\bconsultar\b|\bsitua[çc]|\bstatus\b/i.test(tx) || /\bdigit|\bsimul|\banex/i.test(tx)) return 0; const c = so2((String(tx).match(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/) || [])[0] || (P && P.cpf) || '').replace(/^0+/, ''); if (c.length < 8) return 0; const ag = Date.now();
  const r = await env.DB.prepare("SELECT v FROM kv WHERE k = 'rob_dcyt' AND exp > ?1").bind(ag).first(); const j = r && r.v ? JSON.parse(r.v) : null; if (!j || !Array.isArray(j.L) || !(+j.tl > 0) || ag - +j.tl > 3 * 3600000) return 0;
  const L = j.L.filter(x => x && so2(x.c).replace(/^0+/, '') === c).sort((a, b) => String(b.n).localeCompare(String(a.n))).slice(0, 6);
  const nt = 'DAYCOVAL CONFERIDO (lista do portal lida às ' + hm2(+j.tl) + ', B1185) — CPF final ' + c.slice(-4) + ': ' + (L.length ? L.map(x => 'nº ' + x.n + (x.v ? ' · R$ ' + x.v : '') + ' · ' + (x.s || 'sem situação na tela') + (x.l ? ' · ' + x.l : '')).join(' | ') + '. Pendente Formalização = ainda não assinou; Formalização Concluída = assinada.' : 'nenhuma proposta deste CPF no portal nos últimos 90 dias.');
  await nvNota(env, { conv, fone, fEnvio: (P && P.fEnvio) || fone, sid: P && P.sid }, 'NUVEM: ' + nt); try { await cntMais(env, 'b1185_confere'); } catch (e) {} await log(env, 'f2', String(fone).slice(-4) + ' PEDIDO DO AGENTE: conferir no Daycoval → a nuvem respondeu na hora com a lista do portal (' + L.length + ' proposta(s), B1185)'); await f2Chama(env, P || { fone, fEnvio: fone, conv }, nt + ' Siga daí o que você ia fazer.'); return 1; } catch (e) { return 0; } }
async function dcyRes765(env, b) {"""

T = [
  ["async function dcyRes765(env, b) {", CONF],
  ["ag + 30 * 86400000).run();   /* DCY_ATIVA: propostas assinadas do portal do Daycoval, lidas pelo robô 16.91 */",
   "ag + 30 * 86400000).run();   /* DCY_ATIVA: propostas assinadas do portal do Daycoval, lidas pelo robô 16.91 */ if (env.DB && Array.isArray(b.dcyT)) { try { await env.DB.prepare(\"INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('rob_dcyt', ?1, ?2)\").bind(JSON.stringify({ t: ag, tl: +b.dcyTl || 0, L: b.dcyT.slice(0, 400).map(x => ({ c: String((x && x.c) || '').replace(/\\D/g, ''), n: String((x && x.n) || '').replace(/\\D/g, ''), s: String((x && x.s) || '').slice(0, 40), l: String((x && x.l) || '').slice(0, 40), v: String((x && x.v) || '').slice(0, 14), t: +(x && x.t) || 0 })).filter(x => x.c.length >= 9 && x.n) }), ag + 3 * 86400000).run(); } catch (e85) {} }   /* B1185: todas as propostas do portal, robô 18.06 */"],
  ["if ((mm = cmd.match(/^ROB[OÔ]\\b\\s*:?\\s*(.*)/i))) { if (doc816On(env)", "if ((mm = cmd.match(/^ROB[OÔ]\\b\\s*:?\\s*(.*)/i))) { if (await dcyConf1185(env, P, fone, conv, String(mm[1] || ''))) return 1;   /* B1185 */ if (doc816On(env)"],
  ["  if (String(env.DCY_RECUSA || '1') !== '0' && /pol[íi]tica de cr[ée]dito|fora da pol[íi]tica|pendente de aprova/i.test(String(P.dcyErro765 || '')) && (P.robDig",
   "  const tab85 = String(env.B1185 || '1') !== '0' && /\\btabela\\b[^\\n]{0,90}n[ãa]o aparece na lista do portal/i.test(String(P.dcyErro765 || ''));   /* B1185 */ if (String(env.DCY_RECUSA || '1') !== '0' && (tab85 || /pol[íi]tica de cr[ée]dito|fora da pol[íi]tica|pendente de aprova/i.test(String(P.dcyErro765 || ''))) && (P.robDig"],
  ["try { await cntMais(env, 'dcy_recusa'); } catch (e) {}", "try { await cntMais(env, tab85 ? 'b1185_tabela' : 'dcy_recusa'); } catch (e) {}"],
  ["') e o robô TENTOU digitar: o DAYCOVAL RECUSOU este CPF (' + P.dcyErro765 + ')", "') e o robô TENTOU digitar: ' + (tab85 ? 'o portal do DAYCOVAL NÃO OFERECE a tabela do invalidez para este CPF, vale como recusa (' : 'o DAYCOVAL RECUSOU este CPF (') + P.dcyErro765 + ')"],
  ["e o robô do Chrome não fez em ' + min + ' min → Stefany avisada no WhatsApp (B585).", "e o robô do Chrome não fez em ' + min + ' min' + (String(env.B1185 || '1') !== '0' && P.dcyErro765 ? ' (ele TENTOU e o portal respondeu: ' + P.dcyErro765 + ')' : '') + ' → Stefany avisada no WhatsApp (B585)."],
  ["|o status mudou|O SALDO VOLTOU)/;", "|o status mudou|O SALDO VOLTOU)|DAYCOVAL CONFERIDO/;"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'dcyConf1185' not in s, 'o worker já tem a B1185 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1185.json' if '--publicar' in sys.argv else 'hunks-b1185.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
