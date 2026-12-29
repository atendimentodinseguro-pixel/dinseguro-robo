#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1262.json (--json --publicar) e aplica em nuvem/worker.js
# B1262 — TROCA DO C6 EM DOCUMENTOS PENDENTES: O LINK VEM DAS OBSERVAÇÕES DO BANCO
#
# 29/12, final 7743, troca refeita a pedido da CIP: digitada às 15:54, o C6 foi direto para DOCUMENTOS PENDENTES às 16:04. O New Corban só preenche o campo do link quando a proposta passa por AGUARDA FORM DIG WEB; a nuvem ficou esperando, com o link escrito nas observações do banco desde 15:56.
# Agora, com o C6 pedindo o documento, a nuvem lê o link nas observações (a partir de 5 min, de 5 em 5 min) e manda ao cliente a mensagem de sempre. Proposta reprovada, cancelada, sem comissão ou com Não Me Perturbe não entra.
# B1262 = 0 desliga; contador b1262_obs.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('async function portLinks(D, job) { let r = null;',
  "/* B1262 (auditoria 29/12/2026, final 7743, troca refeita a pedido da CIP): o C6 foi direto para DOCUMENTOS PENDENTES. O New Corban só preenche o campo do link quando a proposta passa por AGUARDA FORM DIG WEB; a troca ficou 'digitada' sem link e a cliente sem resposta, com o link escrito nas observações do banco desde o 1º minuto. A B1139 já lia dali no empréstimo novo. Só quando o C6 pede o documento, a partir de 5 min e de 5 em 5 min. B1262 = 0 desliga; contador b1262_obs */\nconst b1262On = env => String((env && env.B1262) || '1') !== '0';\nasync function lk1262(D, op, mine) { const ag = D.agora(); if (!D.b1262 || ag - (+op.t || 0) < 5 * 60000 || ag - (+op.t1262 || 0) < 5 * 60000) return ''; const P = mine.filter(p => p && p.id && p.stage === 'awaiting_formalization' && /^\\s*PENDENTE\\s*$/i.test(String((p.bank_reference || {}).bank_status || ''))); if (!P.length) return ''; op.t1262 = ag; for (const p of P) { try { const j = await D.nc('GET', '/proposals/' + p.id + '/observations?per_page=50'), L = ((j && j.data) || []).filter(x => x && x.source === 'API'); if (!L.some(x => /DOCUMENTOS?\\s+PENDENTE/i.test(String(x.text || ''))) || L.some(x => f2Np(x.text) || /REPROVAD|CANCELAD|RECUSAD|SEM COMISS/i.test(String(x.text || '')))) continue; const l = refinLkDe(L); if (l) { try { if (D.conta948) await D.conta948('b1262_obs'); await D.log('PORT …' + String(op.propostas || '').slice(-4) + ': B1262 o C6 pede documento e o campo do link está vazio → link lido nas observações do banco'); } catch (e) {} return l; } } catch (e) {} } return ''; }\nasync function portLinks(D, job) { let r = null;")
h("op.erro = 'Não Me Perturbe: a troca está sem comissão no C6 e o link não sai'; op.np973 = 1; n++; }   /* B973 */ }",
  "op.erro = 'Não Me Perturbe: a troca está sem comissão no C6 e o link não sai'; op.np973 = 1; n++; }   /* B973 */ if (!op.link && !op.erro && nums.size && /C6/i.test(String(op.banco || ''))) { const l60 = await lk1262(D, op, ps.filter(x => nums.has(String((x.bank_reference || {}).proposal_number || '')))); if (l60) { op.link = l60; op.lk1262 = 1; n++; } }   /* B1262 */ }")
h('np973: b973On(env) ? (job, ops) => avisaNp973(env, job, ops) : null,',
  'np973: b973On(env) ? (job, ops) => avisaNp973(env, job, ops) : null, b1262: b1262On(env),')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1262On' not in s, 'o worker já tem a B1262: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1262.json' if '--publicar' in sys.argv else 'hunks-b1262.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
