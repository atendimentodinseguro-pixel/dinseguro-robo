#!/usr/bin/env python3
# Gera tools/deploy/publicar/b852.json e aplica em nuvem/worker.js
# B852 — FUNIL DA PORT, cliente sem conversa aberta cuja conversa FECHADA já tem card (acerto da B850, visto no ar em
# 23/12 20:11: de 7 clientes sem conversa aberta, em 4 o Zap respondeu 400 "Uma ou mais conversas já possuem card" e a
# nuvem criou um card novo só com o nome, solto, sem ligação com a conversa nem com o contato).
# COMO FICA (chave B852; 0 volta à B850):
#  1. quando o Zap recusa criar porque a conversa já tem card, a nuvem lê a conversa fechada pelo id e, se achar o card
#     dela, MOVE esse card para a fase da portabilidade e guarda o id (um card só, com a conversa e as etiquetas);
#  2. se não achar, cria o card com o nome E o telefone no título, para dar para localizar o cliente, e registra uma vez
#     por dia o que a leitura da conversa devolveu (para acertar a rota se for preciso).
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

AJUDA = (
  "/* B852 (acerto da B850, visto no ar em 23/12 20:11): cliente sem conversa aberta cuja conversa FECHADA já tem card — o Zap recusa criar outro com ela (400 'conversas já possuem card'). Agora a nuvem lê a conversa fechada pelo id e, achando o card dela, move ESSE card para a fase da portabilidade (um card só, com a conversa e as etiquetas); não achando, cria o card com o nome e o TELEFONE no título. B852 = 0 volta à B850. */\n"
  "const b852On = env => String((env && env.B852) || '1') !== '0';\n"
  "const pfTel852 = f => { const d = String(f || '').replace(/\\D/g, ''); return d.length >= 12 ? '(' + d.slice(2, 4) + ') ' + d.slice(4, -4) + '-' + d.slice(-4) : d; };\n"
  "async function pfCardFechada852(env, conv, fone) { try { if (!b852On(env) || !/^[0-9a-f]{24}$/.test(String(conv || ''))) return ''; const g = await zrGet(env, '/api/v2/conversations/' + conv); const j = g && g.j; const cands = [j && j.conversation, j && j.data, j]; for (const c of cands) { const v = pfCv850(c && typeof c === 'object' ? c : null); if (/^[0-9a-f]{24}$/.test(v.id)) return v.id; } const k = 'pf852_sonda_' + new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10); if (!(await kvGet1438(env, k))) { await kvPut1438(env, k, '1', { expirationTtl: 2 * 86400 }); await log(env, 'pf', String(fone || '').slice(-4) + ' B852: a leitura da conversa fechada não trouxe o card (HTTP ' + (g && g.http) + ', campos: ' + Object.keys((j && (j.conversation || j.data)) || j || {}).slice(0, 14).join(',') + ')'); } return ''; } catch (e) { return ''; } }\n"
)

T = [
  ["async function pfMove850(env, fone, key, nome, A, convAnt) {",
   AJUDA + "async function pfMove850(env, fone, key, nome, A, convAnt) {"],
  ["let rc = cvA ? await zrApiJ850(env, 'POST', '/api/v2/crm/cards', { stageId: alvo, title: tit, conversations: [cvA] }) : null; let como = 'com a última conversa da troca'; if (!rc || !rc.ok) { const e1 = rc ? ' (com a conversa fechada o Zap respondeu ' + rc.http + ' ' + rc.t + ')' : ''; rc = await zrApiJ850(env, 'POST', '/api/v2/crm/cards', { stageId: alvo, title: tit }); como = 'só com o nome' + e1; }",
   "let rc = cvA ? await zrApiJ850(env, 'POST', '/api/v2/crm/cards', { stageId: alvo, title: tit, conversations: [cvA] }) : null; let como = 'com a última conversa da troca'; if (rc && !rc.ok && cvA && b852On(env)) { const idF = await pfCardFechada852(env, cvA, fone); if (idF) { const rF = await mv(idF); if (rF === 'ok') { A.c = idF; try { await cntMais(env, 'b852_moveu'); } catch (e) {} await log(env, 'pf', String(fone).slice(-4) + ' B852: cliente SEM conversa aberta → o card que a conversa fechada já tinha foi movido para o funil (não criei outro)'); return 'movido ok'; } } }   /* B852 */ if (!rc || !rc.ok) { const e1 = rc ? ' (com a conversa fechada o Zap respondeu ' + rc.http + ' ' + rc.t + ')' : ''; const tit2 = b852On(env) && pfTel852(fone) && !tit.includes(pfTel852(fone)) ? (tit.slice(0, 40) + ' · ' + pfTel852(fone)) : tit; rc = await zrApiJ850(env, 'POST', '/api/v2/crm/cards', { stageId: alvo, title: tit2 }); como = (tit2 !== tit ? 'só com o nome e o telefone' : 'só com o nome') + e1; }"],
]

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90])
    s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b852.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
