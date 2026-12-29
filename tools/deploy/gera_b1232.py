#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1232.json (--json --publicar) e aplica em nuvem/worker.js
# B1232 — CONSERTO DA CONTAGEM DO TBM (B1229): A FICHA DA PROPOSTA NÃO TRAZ "stage"
#
# Visto na primeira volta da B1229 com clientes de verdade, 29/12/2026 às 13:18: as 11 propostas em TBM foram postas de lado com o motivo "proposta " em branco.
# A lista do New Corban diz a etapa (stage); a ficha de uma proposta (/proposals/ID) não diz. A rotina esperava a etapa e parava antes da etiqueta e da mensagem.
#
# Agora, na ficha:
# - cancelada = data de cancelamento, ou o banco em REPROVADA ou CANCELADA;
# - paga = data de pagamento ou de averbação;
# - o resto está andando. Se a etapa vier, ela vale.
# Quem foi cancelado, foi pago ou deixou de ter TBM perde a etiqueta, mesmo que a memória ainda diga "tbm".
# Quem ficou de lado hoje por causa do defeito é visto de novo na mesma hora.
#
# Segue a chave B1229 = 0.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('async function tbm1229(env) {',
  "/* B1232: a ficha da proposta (/proposals/ID) não traz a etapa (stage); só a lista traz. Cancelada = data de cancelamento ou o banco em REPROVADA/CANCELADA; paga = data de pagamento ou de averbação */\nconst fim1232 = d => { const s = String((d && d.stage) || ''), D = (d && d.dates) || {}, b = (d && d.bank_reference) || {}; if (s === 'canceled' || D.cancellation_date || /REPROVAD|CANCELAD/i.test(String(b.bank_status || '') + ' ' + String(b.bank_status_description || ''))) return 'cancelada'; return s === 'paid' || D.payment_date || D.endorsement_date ? 'paga' : ''; };\nasync function tbm1229(env) {")
h("const st = String(d.stage || ''); if (st !== 'in_progress' && st !== 'awaiting_formalization') { await grava('proposta ' + st); continue; } if (livreTop929(env, R, d) || !tbm892(R)) { await grava('o banco não fala mais em TBM'); continue; }",
  "const fp = fim1232(d); if (fp) { S.fim = 1; await grava('proposta ' + fp); continue; } if (livreTop929(env, R, d) || !tbm892(R)) { S.fim = 1; await grava('o banco não fala mais em TBM'); continue; } delete S.fim;")
h("try { S = JSON.parse((await kq('tbmr_' + id)) || '{}') || {}; } catch (e) {} if (S.dia === dia ||",
  "try { S = JSON.parse((await kq('tbmr_' + id)) || '{}') || {}; } catch (e) {} if (S.m === 'proposta ') { delete S.dia; delete S.m; }   /* tbm|refaz (B1232) */ if (S.dia === dia ||")
h('if (r && /^tbm\\|/.test(String(r.v))) { vivo = true; break; }',
  'if (r && /^tbm\\|/.test(String(r.v))) { const s32 = await env.DB.prepare(\'SELECT v FROM kv WHERE k = ?1\').bind(\'tbmr_\' + id).first(); if (s32 && /"fim":1/.test(String(s32.v))) continue; vivo = true; break; }')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'fim1232' not in s, 'o worker já tem a B1232: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1232.json' if '--publicar' in sys.argv else 'hunks-b1232.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
