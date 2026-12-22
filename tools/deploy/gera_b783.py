#!/usr/bin/env python3
# Gera tools/deploy/publicar/b783.json e aplica em nuvem/worker.js
# B783 (Stefany 22/12 18:22 'NUVEM NÃO ESTÁ ESPERANDO 3 MINUTOS NA PRIMEIRA INTERAÇÃO QUANDO O CLIENTE ESTÁ NO BOT'):
# caso de 22/12 18:20 (cliente do anúncio): o bot do Zap mandou vídeo, apresentação e o menu no mesmo segundo e a conversa
# não estava com status 'bot' → a B627 achou que já tinha caído no atendimento e a nuvem mandou "Já te respondo" 20 s depois, por cima do menu.
# Agora: conversa em que SÓ o cliente e o bot do Zap falaram, com o bot falando nos últimos 5 min, conta como "no bot" (fila/pendente/qualquer status que não seja atendimento aberto).
# E a espera da primeira interação no bot passa de 5 para 3 min (BOT5_MIN continua mandando, se estiver configurada). Chave B783 = 0 volta ao antigo.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
 ["if (st9 && st9 !== 'bot' && !fila666) { await marca();",
  "/* B783 (Stefany 22/12 18:22, caso de 18:20: vídeo + apresentação + menu do bot no mesmo segundo, status fora de 'bot' → a nuvem mandou 'Já te respondo' 20 s depois, por cima do menu): conversa em que SÓ o cliente e o bot do Zap falaram (nenhum atendente, agente ou mensagem da nuvem) e o bot falou nos últimos 5 min → o cliente está no bot (fila/pendente/sem status). Conversa com atendente (open) continua sem espera (regra de 17/12). B783 = 0 desliga */ "
  "if (st9 && st9 !== 'bot' && !fila666 && !/open|abert|atend/.test(st9) && String(env.B783 || '1') !== '0') { try { const g7 = await zrGet(env, '/api/v2/conversations/' + conv + '/messages'); const m7 = ((g7 && g7.j && g7.j.messages) || []).filter(m => m && !m.isRemoved && m.autor !== 'system' && m.autor !== 'comentario'); const fl7 = m7.filter(m => m.autor === 'bot' && fluxoBot623(env, m)); const gente7 = m7.some(m => m.autor !== 'usuario' && !(m.autor === 'bot' && fluxoBot623(env, m))); const u7 = fl7.length ? Math.max(...fl7.map(m => Date.parse(m.createdAt) || 0)) : 0; if (!gente7 && u7 && Date.now() - u7 < 5 * 60000) { fila666 = true; try { await cntMais(env, 'b783_so_bot'); } catch (eC) {} } } catch (e) {} }\n"
  "    if (st9 && st9 !== 'bot' && !fila666) { await marca();"],
 ["→ a nuvem espera 5 min sem interação para o primeiro atendimento'); return true; }",
  "→ a nuvem espera ' + (String(env.B783 || '1') !== '0' ? 3 : 5) + ' min sem interação para o primeiro atendimento'); return true; }"],
 ["const ag = Date.now(), min = Math.max(2, Math.min(30, +env.BOT5_MIN || 5)) * 60000;",
  "const ag = Date.now(), min = Math.max(2, Math.min(30, +env.BOT5_MIN || (String(env.B783 || '1') !== '0' ? 3 : 5))) * 60000;   /* B783: 3 min (Stefany 22/12 18:22) */"],
]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b783.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'b783_so_bot' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
