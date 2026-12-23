#!/usr/bin/env python3
# Gera tools/deploy/publicar/b833.json e aplica em nuvem/worker.js
# B833 (plantão do engenheiro 23/12, rodada das 14:53 — conserto de defeito): CLIENTE DE ANÚNCIO QUE NÃO RESPONDE AO
# ROBÔ FICAVA SEM OS DADOS DO ANÚNCIO NO CONTATO DO ZAP.
# Como era: o cliente clica no anúncio e escreve; a nuvem cria o contato dele no Zap já com o número do anúncio (B622)
# e, em seguida, a B800 procura o MESMO contato pelo telefone para gravar campanha, conjunto, nome, texto e mídia do
# anúncio. A busca por telefone da API do Zap não acha o contato recém-criado enquanto a conversa não tem atendimento
# (cliente que não respondeu ao pedido do CPF): 12 tentativas em 4 h, todas "sem contato", e uma linha de erro
# "B800: os dados do anúncio NÃO entraram no contato do Zap depois de 12 tentativas (último: sem contato)".
# Visto em 23/12: 43 de 225 clientes de anúncio em 36 h (1 em cada 5) ficaram sem esses campos; 13 linhas de erro no dia;
# cada cliente gastava ~80 leituras na API do Zap à toa. O contato existe (conferido pelo conector do Zap) e foi a
# própria nuvem que criou — ela só não guardava o id que o Zap devolve na criação.
# CONSERTO: o id devolvido na criação do contato fica guardado em zrcid_<telefone> (a mesma gaveta da B806, que a B800
# já lê antes de procurar). Com o id guardado, a B800 lê o contato e grava os dados na chegada.
# Nada muda para quem já tinha contato. Sem texto para cliente, sem mensagem nova para ninguém.
# Chave B833 = 0 volta ao de antes. Contadores b833_cid (guardou) e b833_semid (o Zap não devolveu id reconhecível;
# nesse caso fica 1 linha por dia no registro 'anuncio' com o NOME dos campos da resposta, para ajustar).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

T = [
 ["""async function zrAnuncioContato(env, fone, ad) { try {""",
  """/* B833 (plantão do engenheiro 23/12): cliente de anúncio que não responde ao robô ficava sem os dados do anúncio no contato do Zap — a nuvem criava o contato (B622) e depois a B800 não o achava pela busca por telefone ('sem contato' 12 vezes em 4 h; 43 de 225 clientes de anúncio em 36 h). Agora o id que o Zap devolve na criação fica guardado em zrcid_<telefone> (gaveta da B806) e a B800 grava na chegada. B833 = 0 volta ao de antes. Contadores b833_cid e b833_semid */
async function cid833(env, fone, j) { try { if (String(env.B833 || '1') === '0' || !env.DB) return ''; const f = String(fone || '').replace(/\\D/g, ''); if (f.length < 10) return ''; const c = j && typeof j === 'object' ? j : {}; const ob = x => (x && typeof x === 'object') ? x : {}; const cand = [c.id, c._id, ob(c.contact)._id, ob(c.contact).id, typeof c.contact === 'string' ? c.contact : '', c.contactId, ob(c.data)._id, ob(c.data).id, ob(ob(c.data).contact)._id, ob(ob(c.data).contact).id]; const id = String(cand.find(x => /^[0-9a-f]{24}$/.test(String(x || ''))) || '');
  if (!id) { try { await cntMais(env, 'b833_semid'); } catch (e) {} try { const kd = 'b833_semid_' + new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10); if (!(await kvGet1438(env, kd))) { await kvPut1438(env, kd, '1', { expirationTtl: 2 * 86400 }); await log(env, 'anuncio', f.slice(-4) + ' B833: o Zap criou o contato mas não devolveu um id reconhecível (campos da resposta: ' + (Object.keys(c).slice(0, 12).join(',') || 'nenhum') + (c.contact && typeof c.contact === 'object' ? ' · contact: ' + Object.keys(c.contact).slice(0, 12).join(',') : '') + ') — a B800 segue procurando pelo telefone'); } } catch (e) {} return ''; }
  await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('zrcid_' + f, id, Date.now() + 365 * 864e5).run(); try { await cntMais(env, 'b833_cid'); } catch (e) {} return id; } catch (e) { return ''; } }
async function zrAnuncioContato(env, fone, ad) { try {"""],
 ["""if (r0.ok) { await log(env, 'anuncio', String(fone).slice(-4) + ' cliente de anúncio sem contato no Zap → criei o contato com o anúncio ' + ad + ' (HTTP ' + r0.status + ')'); return 'criado ' + r0.status; }""",
  """let c833 = ''; if (r0.ok && String(env.B833 || '1') !== '0') { try { c833 = await cid833(env, fone, await r0.clone().json()); } catch (e833) {} }   /* B833: guarda o id do contato criado */ if (r0.ok) { await log(env, 'anuncio', String(fone).slice(-4) + ' cliente de anúncio sem contato no Zap → criei o contato com o anúncio ' + ad + ' (HTTP ' + r0.status + ')' + (c833 ? ' · id do contato guardado (B833)' : '')); return 'criado ' + r0.status; }"""],
 ["""let st2 = '';
      if (r1.ok && /^[0-9a-f]{24}$/.test(id1)) { const r2 = await fetch(ZR + '/v2/contacts/' + id1,""",
  """let st2 = '';
      if (r1.ok && String(env.B833 || '1') !== '0') { try { await cid833(env, fone, j1); } catch (e833) {} }   /* B833 */
      if (r1.ok && /^[0-9a-f]{24}$/.test(id1)) { const r2 = await fetch(ZR + '/v2/contacts/' + id1,"""],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'cid833' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b833.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
