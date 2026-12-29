#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1236.json (--json --publicar) e aplica em nuvem/worker.js
# B1236 — A RESPOSTA PRONTA NÃO SOMA ALTERNATIVAS NEM PEDE ASSINATURA DO QUE JÁ FOI ASSINADO
#
# Visto em 29/12/2026 (falha 5610, final 4717): o cliente perguntou "quanto vou receber?" com uma proposta do C6 já assinada e outra, mais antiga, da FACTA sem assinar,
# as duas com a mesma parcela. A resposta pronta (B680) somou as duas e disse um valor que não existe. O New Corban ainda mostrava a do C6 como "aguardando assinatura".
#
# Agora, antes de responder sozinha, a nuvem olha a esteira do C6 (a que o robô guarda) e compara as propostas. Se uma já está assinada, ou se há dois empréstimos novos do mesmo
# benefício com a mesma parcela (um no lugar do outro), ela não responde: chama o agente. Uma proposta só, ou empréstimo mais aumento, segue como antes.
#
# B1236 = 0 volta ao de antes. Contadores: b1236_assinada e b1236_alternativa.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h("if (on1034 && dobro1034(itens)) return sai1034('dobro', 'duas propostas iguais no New Corban');   /* B1034 */",
  "if (on1034 && dobro1034(itens)) return sai1034('dobro', 'duas propostas iguais no New Corban');   /* B1034 */ if (String(env.B1236 || '1') !== '0') { const E77 = await c6Le(env), as77 = ((j && j.data) || []).find(q => { const n = String(((q || {}).bank_reference || {}).proposal_number || ''), z = q && q.stage === 'awaiting_formalization' && E77 && E77.p[n]; return z && /^CONCLU/i.test(String(z.f || '')); }); const al77 = itens.some((a, i) => itens.some((b, k) => k > i && /^Empréstimo/.test(a.rot) && /^Empréstimo/.test(b.rot) && String(a.nb || '') === String(b.nb || '') && a.p > 0 && Math.abs(a.p - b.p) < 0.02)); if (as77 || al77) { try { await cntMais(env, 'b1236_' + (as77 ? 'assinada' : 'alternativa')); await log(env, 'f2', String(x.fone).slice(-4) + ' resposta pronta NÃO sai: ' + (as77 ? 'a proposta ' + as77.bank_reference.proposal_number + ' já está assinada no C6' : 'dois empréstimos novos com a mesma parcela no mesmo benefício (só um vale)') + ' → agente (B1236)'); } catch (e) {} return ''; } }   /* B1236 (plantão 29/12, falha 5610, final 4717): o cliente tinha a do C6 assinada (o New Corban ainda mostrava 'esperando assinatura') e outra da FACTA na mesma margem; perguntou o valor e a resposta pronta somou as duas e mandou terminar as assinaturas. Agora vai ao agente. B1236 = 0 desliga; contadores b1236_assinada, b1236_alternativa */")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1236_' not in s, 'o worker já tem a B1236: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1236.json' if '--publicar' in sys.argv else 'hunks-b1236.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
