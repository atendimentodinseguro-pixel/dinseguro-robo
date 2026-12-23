#!/usr/bin/env python3
# Gera tools/deploy/publicar/b817.json e aplica em nuvem/worker.js
# B817 (Stefany 23/12 08:57: "uma proposta que estava em acompanhamento reprovada ou cancelada, a gente fazer o ciclo girar…
#       retenção, ou alguma coisa referente ao saldo, para a gente poder refazer isso… tem que ver se já está funcionando").
# Conferido em 23/12: a retenção já tem o follow-up (B776) e a reprovação do C6 na hora da digitação já refaz fora do C6 (B799),
# mas a troca reprovada ou cancelada DURANTE o acompanhamento por outro motivo só parava a régua e avisava a Stefany
# ("A régua parou; nada foi enviado ao cliente"). Em 21–22/12 isso aconteceu com trocas reprovadas por
# "proposta não localizada no CTC" e ninguém refez.
# Agora, nesse ponto, a nuvem lê o motivo no New Corban e chama o AGENTE para girar o ciclo: refazer em outro banco pela
# ordem (PEDIDO À NUVEM: TROCA) e falar com o cliente sem assustar (regra de 07/11: "não foi aprovada pelo banco",
# nunca cancelada, negada ou recusada). 1 chamada por cliente por dia; fora das 8h–21h espera as 8h.
# O aviso à Stefany só sai se o agente não pôde ser chamado. Chave B817 = 0 volta ao de antes.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

FN = r'''/* B817 (Stefany 23/12 08:57 'proposta em acompanhamento reprovada ou cancelada, a gente fazer o ciclo girar… tem que ver se já está funcionando'; conferido em 23/12: trocas de 21–22/12 reprovadas no acompanhamento por 'proposta não localizada no CTC' só pararam a régua e avisaram a Stefany): troca reprovada ou cancelada no acompanhamento, sem ser retenção (essa é do B776), chama o AGENTE para refazer em outro banco pela ordem e falar com o cliente sem assustar (regra de 07/11). 1 chamada por cliente por dia; fora das 8h–21h espera as 8h; o aviso à Stefany só sai se o agente não pôde ser chamado. B817 = 0 volta ao antigo */
const rptMot817 = L => { const lim = t => String(t || '').replace(/<[^>]+>/g, ' ').replace(/#{3,}/g, ' ').replace(/\s+/g, ' ').trim(); const T = (L || []).map(lim).filter(t => t && !/^(REPROVAD[AO]|CANCELAD[AO]|API)$/i.test(t) && !/Altera[çc][ãa]o de Proposta|DATA DE CANCELAMENTO|N[ãa]o foi poss[ií]vel reprovar|N[úu]mero [ÚU]nico|Corban \d|Cadastro Finalizado|CADASTRO DE PROPOSTA|Proposta inclu[ií]da/i.test(t)); const P = [/n[ãa]o (foi )?localizad[ao] no CTC/i, /pol[ií]tica|inapt/i, /diverg|saldo|margem|benef[ií]cio|liquidad|quitad|inexistent|n[ãa]o permit|excedid/i, /reprovad[ao] devido|motivo/i]; let forte = ''; for (const re of P) { forte = T.find(t => re.test(t)) || ''; if (forte) break; } return (forte || T[0] || '').slice(0, 140); };   /* a frase mais específica primeiro */
const RPT817 = (stg, mot, c6) => 'a troca foi ' + (stg === 'canceled' ? 'CANCELADA' : 'REPROVADA') + ' pelo banco durante o acompanhamento' + (mot ? ' (motivo no New Corban: "' + mot + '")' : '') + '. RECICLO (regra da Stefany de 07/11 e 23/12: proposta reprovada não é o fim): (1) confira no New Corban o que ainda está de pé deste cliente; (2) refaça a troca em OUTRO banco, pela ordem de comissão (PEDIDO À NUVEM: TROCA)' + (c6 && /CTC/i.test(String(mot || '')) ? ' — o C6 não localizou o contrato: fazer fora do C6' : ' — sem repetir o banco que reprovou') + '; se o extrato que temos tem mais de 2 dias, peça antes o extrato de empréstimos atualizado; (3) ao cliente, sem assustar: a proposta anterior "não foi aprovada pelo banco", isso acontece de vez em quando e não tem nada a ver com ele; NUNCA diga cancelada, negada ou recusada; diga que já refez em outro banco e mande o link em seguida; (4) nenhum banco faz → registre o motivo na nota e diga ao cliente o que dá para fazer, sem prometer.';
'''

T = [
 ["const rptCab = (k, b, fimT) => {", FN + "const rptCab = (k, b, fimT) => {"],
 ["if (/REPROV|CANCEL/i.test(ds + ' ' + stg)) { await fim('proposta ' + id + ' ' + ds + ' ' + stg); try { await avisaNtfy(env, 'Port ' + (R.nm || '') + ' ' + (stg === 'canceled' ? 'cancelada' : 'reprovada'), 'NC ' + id + ': ' + ds + '. A régua parou; nada foi enviado ao cliente.'); } catch (e) {} R.parou = 1; break; }",
  "if (/REPROV|CANCEL/i.test(ds + ' ' + stg)) { let ag817 = false, mot817 = ''; if (String(env.B817 || '1') !== '0') { if (hh < 8 || hh >= 21) { R.stT = 0; R.prox = f2Prox8(ag); R.parou = 1; await grava(); break; } try { const ob8 = await ncReq2(env, 'GET', '/proposals/' + id + '/observations?per_page=15'); mot817 = rptMot817(((ob8 && ob8.data) || []).map(o => (o && o.text) || '')); } catch (e8) {} let ja8 = false; try { const q8 = await env.DB.prepare('INSERT OR IGNORE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('r817_' + String(R.fone).replace(/\\D/g, '').slice(-8) + '_' + diaCnt(ag), String(id), ag + 3 * 864e5).run(); ja8 = !(q8 && q8.meta && +q8.meta.changes === 1); } catch (e8) {} if (ja8) ag817 = true; else { try { await agente(RPT817(stg, mot817, R.c6)); ag817 = true; try { await cntMais(env, 'b817_reciclo'); } catch (e8) {} } catch (e8) {} } } await fim('proposta ' + id + ' ' + ds + ' ' + stg + (mot817 ? ' · ' + mot817.slice(0, 70) : '') + (ag817 ? ' → agente chamado para refazer em outro banco (B817)' : '')); if (!ag817) { try { await avisaNtfy(env, 'Port ' + (R.nm || '') + ' ' + (stg === 'canceled' ? 'cancelada' : 'reprovada'), 'NC ' + id + ': ' + ds + '. A régua parou; nada foi enviado ao cliente.'); } catch (e) {} } R.parou = 1; break; }   /* B817: reciclo */"],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'rptMot817' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b817.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
