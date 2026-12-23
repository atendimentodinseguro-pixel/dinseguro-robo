#!/usr/bin/env python3
# Gera tools/deploy/publicar/b840.json e aplica em nuvem/worker.js
# B840 (plantão do engenheiro 23/12, rodada das 16:53 — conserto de defeito): A B623 CONSULTAVA O MESMO CPF SEM PARAR.
# Como era: a varredura do bot (de 3 em 3 min) olha UMA conversa do cliente. Se o CPF já veio nas últimas 3 h e ela não
# vê resposta nossa depois dele NESSA conversa, entrega o CPF de novo para a consulta (B623). Só que a consulta entregue
# pela própria varredura marcava o cliente para a varredura seguinte — e quando a resposta tinha saído em OUTRA conversa
# do mesmo cliente (o bot do Zap encerra o fluxo, o cliente escreve "igualmente", o Zap abre conversa nova e a resposta
# da nuvem cai nela), a varredura nunca via a resposta: consultava de novo a cada ~3 min, por até 3 h.
# Visto em 23/12 (15:53–16:54): 1 cliente sem margem, já respondido às 15:56, consultado 18 vezes em 1 h (FullConsig e
# New Corban a cada volta, no dia em que o New Corban respondeu "limite de requisições" 188 vezes). A trava da mensagem
# repetida segurou os textos (o cliente não recebeu nada em dobro), mas as consultas saíam todas.
# CONSERTO: a varredura conta quantas vezes já consultou de novo pelo MESMO CPF (a mesma mensagem do cliente). Depois de
# B840_N vezes (padrão 2) deixa de repetir: 1 linha no registro, contador b840_basta, cliente fora da varredura. CPF
# novo (outra mensagem) volta a valer. A garantia do valor (B598) continua chamando o agente quando nada sai.
# Sem texto para cliente, sem mensagem nova, sem regra nova. Chave B840 = 0 volta ao de antes.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

T = [
 ["""if (mc) { const tx0 = f2TxtMsg(mc); await fim(4); try { await trata(env, { type: 'message_received', author: { type: 'usuario' }, chatId: r.chat || r.fone, sessionId: r.sid, conversationId: r.conv, contactName: '', message: { type: 'text', mensagem: tx0 }, raw_message: { from: r.chat || r.fone, content: tx0 }, fcRe: 1 }); }""",
  """if (mc) { if (String(env.B840 || '1') !== '0') { const k840 = 'b623n_' + String(r.fone), id840 = String(mc._id || mc.id || T(mc)), max840 = Math.max(1, Math.min(10, +env.B840_N || 2)); let J840 = {}; try { const q840 = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k840, ag).first(); J840 = JSON.parse((q840 && q840.v) || '{}') || {}; } catch (e) { J840 = {}; } const n840 = String(J840.id || '') === id840 ? (+J840.n || 0) : 0; if (n840 >= max840) { await fim(2, 'p6 B840'); if (!J840.av) { try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k840, JSON.stringify({ id: id840, n: n840, av: 1 }), ag + 4 * 3600000).run(); } catch (e) {} try { await cntMais(env, 'b840_basta'); } catch (e) {} await log(env, 'f2', String(r.fone).slice(-4) + ' B840: já consultei de novo ' + n840 + ' vezes pelo mesmo CPF e a resposta segue fora desta conversa → deixo de repetir a consulta (a resposta pode ter saído em outra conversa do cliente; a garantia do valor chama o agente)'); } continue; } try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k840, JSON.stringify({ id: id840, n: n840 + 1 }), ag + 4 * 3600000).run(); } catch (e) {} }   /* B840 (plantão do engenheiro 23/12): a consulta entregue pela varredura marca o cliente de novo para a varredura; quando a resposta saiu em OUTRA conversa do cliente, a B623 consultava o mesmo CPF a cada ~3 min por até 3 h (18 consultas em 1 h para 1 cliente já respondido). Agora no máximo B840_N (2) novas consultas pela mesma mensagem do CPF. B840 = 0 volta ao de antes */ const tx0 = f2TxtMsg(mc); await fim(4); try { await trata(env, { type: 'message_received', author: { type: 'usuario' }, chatId: r.chat || r.fone, sessionId: r.sid, conversationId: r.conv, contactName: '', message: { type: 'text', mensagem: tx0 }, raw_message: { from: r.chat || r.fone, content: tx0 }, fcRe: 1 }); }"""],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'k840' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b840.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
