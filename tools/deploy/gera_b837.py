#!/usr/bin/env python3
# Gera tools/deploy/publicar/b837.json e aplica em nuvem/worker.js
# B837 (plantão do engenheiro 23/12, rodada das 15:53 — conserto de defeito): A EVOLUÇÃO DA PROPOSTA DECIDIA A FASE COM
# LEITURA PELA METADE.
# Como era: de 5 em 5 min a nuvem lê cada proposta em andamento no New Corban em DUAS leituras — a ficha (status do banco)
# e as observações do banco — e vale o retorno mais novo. Quando a 2ª leitura falhava (New Corban com "limite de
# requisições", ou a pausa de leitura da B822), o erro era engolido e a fase era decidida só com o status da ficha.
# Na FACTA a ficha fica em "INCONSISTENCIA DATAPREV - AUTORIZADO" (de dias atrás) e o "266 - BENEFÍCIO BLOQUEADO" de
# hoje só existe nas observações: sem elas a nuvem lia "aprovado", gravava a fase errada e chamava o agente para dar o
# retorno de APROVADO; na volta seguinte lia tudo, voltava para "desbloqueio" e chamava o agente de novo.
# Visto em 23/12 (14:51–15:53): 8 chamadas do agente em 1 h para 2 propostas da FACTA, alternando aprovado/desbloqueio;
# a fase guardada ficou "aprovado" com a data do status antigo — e com a fase "aprovado" o radar da cobrança diária do
# desbloqueio pula a proposta. A proteção B755 não pegava porque ela precisa ver o 266 na mesma leitura.
# O radar (cobrança diária do desbloqueio/anuência) tinha o mesmo engolir: sem as observações ele concluía "o banco não
# pede mais o desbloqueio" e marcava o DIA INTEIRO como "situação mudou" (cliente sem a cobrança do dia).
# CONSERTO: (1) evolução — se a leitura das observações falhar, a fase NÃO é decidida nessa volta (nada gravado, agente
# não chamado, nada ao cliente); tenta de novo na volta seguinte. 6 voltas seguidas sem conseguir → 1 linha de falha
# para o engenheiro. Aviso de PAGO (que vem do status da ficha) continua saindo na hora.
# (2) radar — leitura das observações que falha marca só 20 min ("New Corban sem resposta"), não o dia.
# Sem texto para cliente, sem mensagem nova, sem regra nova: só deixa de decidir com dado pela metade (mesma ideia da
# B818 na régua da portabilidade). Chave B837 = 0 volta ao de antes. Contadores b837_semobs e b837_radar.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

T = [
 # 1. evolução: marca que a leitura das observações falhou
 ["""try { const ob = await ncReq2(env, 'GET', '/proposals/' + id + '/observations?per_page=10'); ((ob && ob.data) || []).forEach(o => { if (o && o.text && o.source === 'API') R.push({ t: Date.parse(String(o.created_at || '')) || 0, tx: String(o.text), de: 'observação' }); }); } catch (e) {}""",
  """let so837 = 0; try { const ob = await ncReq2(env, 'GET', '/proposals/' + id + '/observations?per_page=10'); ((ob && ob.data) || []).forEach(o => { if (o && o.text && o.source === 'API') R.push({ t: Date.parse(String(o.created_at || '')) || 0, tx: String(o.text), de: 'observação' }); }); } catch (e) { so837 = 1; }   /* B837: a leitura das observações falhou (limite do New Corban / pausa B822) → a fase não é decidida nesta volta */"""],
 # 2. evolução: sem as observações, não decide a fase
 ["""const f = semMarg654(env, top.tx) ? null : evoFase757(env, top.tx, d);   /* B757 */ if (f && f[0] === 'aprovado' && flip755(env, R, top))""",
  """if (so837 && String(env.B837 || '1') !== '0') { let J8 = {}; try { J8 = JSON.parse((await kq('evo837_' + id)) || '{}') || {}; } catch (e8) { J8 = {}; } const n8 = ag - (+J8.t || 0) < 12 * 60000 ? (+J8.n || 0) + 1 : 1; await kp('evo837_' + id, JSON.stringify({ n: n8, t: ag }), 6 * 3600000); try { await cntMais(env, 'b837_semobs'); } catch (e8) {} if (n8 === 6 && ag - (+(await kq('b837_log')) || 0) > 3600000) { await kp('b837_log', String(ag), 86400000); await log(env, 'f2', 'EVOLUÇÃO ' + String(br.proposal_number || id) + ': não consegui ler as observações do banco no New Corban 6 voltas seguidas → a fase da proposta não foi decidida (nada foi ao cliente com dado pela metade); sigo tentando a cada volta (B837)'); } return 0; }   /* B837 (plantão do engenheiro 23/12): sem as observações a fase saía só do status da ficha — na FACTA o status fica em 'DATAPREV - AUTORIZADO' e o '266 BENEFÍCIO BLOQUEADO' do dia só vem nas observações → fase 'aprovado' gravada e agente chamado, e na volta seguinte 'desbloqueio' de novo (8 chamadas em 1 h para 2 propostas em 23/12). Agora a volta sem observações não decide nada. B837 = 0 volta ao de antes */ const f = semMarg654(env, top.tx) ? null : evoFase757(env, top.tx, d);   /* B757 */ if (f && f[0] === 'aprovado' && flip755(env, R, top))"""],
 # 3. radar: marca que a leitura das observações falhou
 ["""if (String(env.ANU_WA_CONF || '1') !== '0') { let sit9 = '';""",
  """if (String(env.ANU_WA_CONF || '1') !== '0') { let sit9 = ''; let so837r = 0;"""],
 ["""try { const ob9 = await ncReq2(env, 'GET', '/proposals/' + p.id + '/observations?per_page=50'); ((ob9 && ob9.data) || []).forEach(o => { if (o && o.text && o.source === 'API') R9.push({ t: Date.parse(String(o.created_at || '')) || 0, tx: String(o.text) }); }); } catch (e8) {}""",
  """try { const ob9 = await ncReq2(env, 'GET', '/proposals/' + p.id + '/observations?per_page=50'); ((ob9 && ob9.data) || []).forEach(o => { if (o && o.text && o.source === 'API') R9.push({ t: Date.parse(String(o.created_at || '')) || 0, tx: String(o.text) }); }); } catch (e8) { so837r = 1; }"""],
 # 4. radar: sem as observações, não conclui "situação mudou" nem manda: olha de novo em 20 min
 ["""} } } catch (e7) {} if (sit9) { await kp(k9, 'situação mudou', 864e5);""",
  """} } } catch (e7) {} if (so837r && String(env.B837 || '1') !== '0') { await kp(k9, 'New Corban sem resposta', 20 * 60000); try { await cntMais(env, 'b837_radar'); } catch (eC) {} continue; }   /* B837: sem as observações do banco o radar não conclui 'situação mudou' (o dia inteiro sem cobrança) nem manda no escuro — olha de novo em 20 min */ if (sit9) { await kp(k9, 'situação mudou', 864e5);"""],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'so837' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b837.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
