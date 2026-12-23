#!/usr/bin/env python3
# Gera tools/deploy/publicar/b801.json e aplica em nuvem/worker.js
# B801 (Stefany 22/12 23:06 e 23:12: 'no dia que completa o prazo de 90 dias, mensagem explicando o bloqueio com o vídeo às 6 da manhã — ela e todos' ·
# 'quando falar que desbloqueou, o robô acessa o C6 e clica no AVERBE JÁ de minuto em minuto, até averbar').
# (1) Proposta que entrou ANTES da data porque o banco já tinha liberado (B716 "cedo") guarda a data real (t0). No dia real a nuvem recomeça a contagem:
#     texto + vídeo do desbloqueio a partir das 6h, mesmo que o aviso antecipado já tenha saído (antes só ia um lembrete às 9h, sem o vídeo).
# (2) "Alguém já mandou o desbloqueio hoje" passa a olhar só as mensagens DE HOJE (antes eram as últimas 20 h: o aviso da véspera à tarde cancelava o das 6h).
# (3) A fila do WhatsApp Web só considera repetido o pedido de desbloqueio DO MESMO DIA (antes: qualquer um das últimas 12 h marcava como enviado sem enfileirar).
# (4) AVERBE JÁ: ordem ao robô de 1 em 1 minuto, até 180 vezes (3 h); antes 2 em 2 min até 20x (ou 3 em 3 min até 40x).
# Chave B801 = 0 volta ao antigo.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
 # (1a) cedo em proposta já guardada: guarda a data real
 ["if (oX) { oX.t = hoje; oX.cedo = 1; await env.DB.prepare",
  "if (oX) { if (!oX.t0) oX.t0 = t0716;   /* B801: guarda a data real */ oX.t = hoje; oX.cedo = 1; await env.DB.prepare"],
 # (1b) cedo em proposta nova: guarda a data real
 ["bind('d91_' + p.id, JSON.stringify({ id: p.id, fone: '', t, nm:",
  "bind('d91_' + p.id, JSON.stringify({ id: p.id, fone: '', t, ...(t !== t0716 ? { t0: t0716, cedo: 1 } : {}),   /* B801 */ nm:"],
 # (1c) no dia real: recomeça (texto + vídeo às 6h)
 ["if (!o || !o.t || !o.id) continue; const kf = 'd91f_' + o.id; if (await kq(kf)) continue; if (hoje < o.t) continue;",
  "if (!o || !o.t || !o.id) continue; const kf = 'd91f_' + o.id; if (String(env.B801 || '1') !== '0' && +o.t0 > +o.t && hoje >= +o.t0 && hoje - +o.t0 <= 2 * 864e5) { o.t = +o.t0; delete o.cedo; try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(x.k, JSON.stringify(o), o.t + 15 * 864e5).run(); await env.DB.prepare(\"DELETE FROM kv WHERE k = ?1 OR (k = ?2 AND v IN ('3 dias mandados', 'passou dos 3 dias'))\").bind('d91n_' + o.id, kf).run(); } catch (e801) {} try { await cntMais(env, 'b801_dia_real'); } catch (e801) {} await log(env, 'f2', 'DIA DA LIBERAÇÃO (B801): proposta ' + o.id + ' — chegou o dia real dos 90 dias (o aviso antecipado já tinha saído) → texto + vídeo do desbloqueio a partir das 6h'); }   /* B801 (Stefany 22/12 23:06/23:12) */ if (await kq(kf)) continue; if (hoje < o.t) continue;"],
 # (2) "já mandou hoje" = só mensagens de hoje
 ["!['usuario', 'system', 'comentario'].includes(y.autor) && ag - (Date.parse(y.createdAt) || 0) < 20 * 3600000 && desbRe.test(f2TxtMsg(y))",
  "!['usuario', 'system', 'comentario'].includes(y.autor) && (String(env.B801 || '1') !== '0' ? (Date.parse(y.createdAt) || 0) >= hoje : ag - (Date.parse(y.createdAt) || 0) < 20 * 3600000)   /* B801: só as de hoje */ && desbRe.test(f2TxtMsg(y))"],
 # (3) fila do WhatsApp Web: repetido só o do mesmo dia
 ["if (!W.some(y => y && y.fone === f9 && /^(ANUWA|DESBWA)_/.test(String(y.h || '')))) { W.push({ h: 'DESBWA_' + o.id + '_' + dia,",
  "if (!W.some(y => y && y.fone === f9 && (String(env.B801 || '1') !== '0' ? (/^ANUWA_/.test(String(y.h || '')) || String(y.h || '') === 'DESBWA_' + o.id + '_' + dia) : /^(ANUWA|DESBWA)_/.test(String(y.h || ''))))) {   /* B801: pedido de desbloqueio de ontem não conta */ W.push({ h: 'DESBWA_' + o.id + '_' + dia,"],
 # (4) AVERBE JÁ de 1 em 1 minuto
 ["banco: 'C6', cada: esp763 ? 180000 : 120000, max: esp763 ? 40 : 20, fone: f, t: ag });",
  "banco: 'C6', cada: String(env.B801 || '1') !== '0' ? 60000 : (esp763 ? 180000 : 120000), max: String(env.B801 || '1') !== '0' ? 180 : (esp763 ? 40 : 20), fone: f, t: ag });   /* B801 (Stefany 22/12 23:06): de minuto em minuto, até averbar (3 h) */"],
 ["a nuvem já mandou o ROBÔ conferir no Autorizador de 3 em 3 min (até 2 h) e clicar no AVERBE JÁ assim que ele aparecer (B763).' : ' está em AVERBE JÁ → a nuvem já mandou o ROBÔ clicar no AVERBE JÁ de 2 em 2 min, até 20 vezes.')",
  "a nuvem já mandou o ROBÔ conferir no Autorizador ' + (String(env.B801 || '1') !== '0' ? 'de 1 em 1 min (até 3 h)' : 'de 3 em 3 min (até 2 h)') + ' e clicar no AVERBE JÁ assim que ele aparecer (B763).' : ' está em AVERBE JÁ → a nuvem já mandou o ROBÔ clicar no AVERBE JÁ ' + (String(env.B801 || '1') !== '0' ? 'de 1 em 1 min, até averbar (3 h).' : 'de 2 em 2 min, até 20 vezes.'))"],
]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'b801_dia_real' not in s: W.write_text(aplica(s), encoding='utf-8')
  (raiz / 'tools/deploy/publicar/b801.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8') if '--json' in sys.argv else None
  print('ok', len(T), 'trechos')
