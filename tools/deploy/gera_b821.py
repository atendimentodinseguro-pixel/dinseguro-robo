#!/usr/bin/env python3
# Gera tools/deploy/publicar/b821.json e aplica em nuvem/worker.js
# B821 (Stefany 23/12 11:20 e 11:30, caso de 23/12 no Zap: "a venda continua esperando a Stefany tirar as propostas… — olha o
#       caso que chegou notificação pra mim" / "esses casos são prioridades"; regra B503 dela de 22/12 23:16: proposta NÃO
#       assinada com a conta errada no C6 = cancelar e refazer com a conta certa, sem esperar por ela).
# O QUE ACONTECEU: o cliente corrigiu a conta, as duas propostas antigas (não assinadas) foram canceladas no C6 e, na hora de
# refazer, a nuvem parou com "o C6 REPROVOU este CPF há menos de 30 dias → seguir para outro banco". A "reprovação" era só o
# C6 recusando a 3ª proposta por DUPLICIDADE ("Existem propostas em andamento para esse cliente não é permitido realizar novas
# digitações"), enquanto as duas antigas ainda existiam. Não é reprovação de crédito do CPF.
# CONSERTO (trava dos 30 dias, f2Reprov30):
#  - proposta REPROVADA cujo motivo no banco (observações do New Corban) é "propostas em andamento" NÃO conta como
#    reprovação do CPF, desde que hoje não haja mais nenhuma proposta nossa aberta nesse banco para o CPF;
#  - se ainda houver proposta aberta nesse banco, a nuvem continua sem digitar (o banco recusaria de novo), mas agora diz o
#    motivo certo: cancelar a aberta que não vale e pedir de novo, SEM trocar de banco;
#  - leitura das observações que falha = vale a trava de antes (não digita). No máximo 4 leituras por conferência.
# Reprovação de verdade continua travando o banco por 30 dias, igual a antes. Chave B821 = 0 volta ao de antes.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

T = [
 # 0. a trava dos 30 dias separa recusa por duplicidade de reprovação do CPF
 ["""      const bn = String((((x.proposal || {}).bank) || {}).name || ''); const b = /facta/i.test(bn) ? 'FACTA' : /c6/i.test(bn) ? 'C6' : /daycoval|quero mais/i.test(bn) ? 'DAYCOVAL' : /quali|join/i.test(bn) ? 'QUALIBANK' : ''; if (b && !out.includes(b)) out.push(b); } } catch (e) { return []; }""",
  """      const bco821 = z => { const n = String(((((z || {}).proposal || {}).bank) || {}).name || ''); return /facta/i.test(n) ? 'FACTA' : /c6/i.test(n) ? 'C6' : /daycoval|quero mais/i.test(n) ? 'DAYCOVAL' : /quali|join/i.test(n) ? 'QUALIBANK' : ''; }; const b = bco821(x);
      if (b && !out.includes(b) && String(env.B821 || '1') !== '0' && x.id && (out.n821 = (out.n821 || 0) + 1) <= 4) { let dup = false; try { const ob = await ncReq2(env, 'GET', '/proposals/' + x.id + '/observations?per_page=15'); dup = ((ob && ob.data) || []).some(o => o && /propostas?\\s+em\\s+andamento/i.test(String(o.text || ''))); } catch (e821) {}
        if (dup) { const ab = ((r && r.data) || []).filter(y => y && y.id !== x.id && String(((y || {}).customer || {}).cpf || '').replace(/\\D/g, '').replace(/^0+/, '') === c && bco821(y) === b && ['awaiting_formalization', 'in_progress'].includes(String(y.stage || '')) && !(y.dates || {}).cancellation_date && !/REPROV|RECUSAD|NEGAD|CANCELAD/i.test(String((y.bank_reference || {}).bank_status || '') + ' ' + String((y.bank_reference || {}).bank_status_description || ''))).map(y => String((y.bank_reference || {}).proposal_number || y.id));
          if (!ab.length) { try { await cntMais(env, 'b821_dup'); } catch (e821) {} continue; } (out.dup821 = out.dup821 || {})[b] = ab.slice(0, 3).join(', '); } }   /* B821 (Stefany 23/12 11:20/11:30; regra B503): REPROVADA com o motivo "existem propostas em andamento" é o banco recusando DUPLICIDADE, não reprovação do CPF → não trava o banco por 30 dias quando já não há proposta nossa aberta nele; com proposta ainda aberta a trava fica e o aviso diz o motivo certo. Leitura que falha = trava de antes. B821 = 0 desliga */
      if (b && !out.includes(b)) out.push(b); } } catch (e) { return []; }"""],
 # 1. o aviso da trava diz o motivo certo quando é duplicidade com proposta ainda aberta
 ["""if (rp9.includes(P.banco || 'FACTA')) return para(oque + ' → o ' + (P.banco || 'FACTA') + ' REPROVOU este CPF há menos de 30 dias (New Corban) → NÃO digitei de novo no mesmo banco: seguir para outro banco pela regra ou oferecer refinanciamento/portabilidade'); }""",
  """if (rp9.includes(P.banco || 'FACTA')) { const d821 = rp9.dup821 && rp9.dup821[P.banco || 'FACTA']; if (d821) { try { await cntMais(env, 'b821_aberta'); } catch (e821) {} return para(oque + ' → o ' + (P.banco || 'FACTA') + ' recusou a proposta anterior só por DUPLICIDADE ("existem propostas em andamento") e AINDA há proposta aberta nele (nº ' + d821 + ') → NÃO digitei: enquanto ela existir o banco recusa de novo. Se a aberta é a que NÃO vale (não assinada, dado errado), cancelar no banco (C6: Autorizador → Cadastro → Cancelamento de Proposta) e pedir de novo; se ela vale, mandar o link dela. NÃO trocar de banco por isso'); }   /* B821 */ return para(oque + ' → o ' + (P.banco || 'FACTA') + ' REPROVOU este CPF há menos de 30 dias (New Corban) → NÃO digitei de novo no mesmo banco: seguir para outro banco pela regra ou oferecer refinanciamento/portabilidade'); } }"""],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'b821_dup' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b821.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
