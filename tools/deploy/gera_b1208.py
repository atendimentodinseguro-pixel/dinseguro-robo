#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1208.json (--json --publicar) e aplica em nuvem/worker.js
# B1208 — O PEDIDO DE AUMENTO LIDO COM ATRASO NÃO DIGITA EM DOBRO
#
# De onde veio (plantão de 29/12 9h, falha 5378, final 4343): o agente pediu AUMENTO às 08:28, a nuvem não respondeu, ele avisou às 08:33 "não digitar o
# aumento, já estou fazendo" e digitou às 08:35. Às 08:36 a nuvem leu o pedido velho e digitou outra igual: a cliente recebeu dois links.
#
# O que faz: antes de digitar a pedido do agente, segura se há nota dele mais nova que o pedido mandando não digitar, ou aumento vivo do mesmo CPF, banco e
# benefício criado nas últimas 48 h. Erro de leitura = como era. B1208 = 0 desliga. Contador: b1208_dobro.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('async function aumFeito984(env, A) {',
  '/* B1208 (plantão 29/12, falha 5378, final 4343): o agente escreveu PEDIDO AUMENTO às 08:28, a nuvem não respondeu, ele avisou às 08:33 \'⛔ NUVEM: não digitar o aumento, já estou fazendo\' e digitou às 08:35; às 08:36 a nuvem leu o pedido velho e digitou outra proposta igual: a cliente recebeu dois links. A conferência do pedido (aumPropDesde) pula as propostas de aumento de propósito. Agora, antes de digitar a pedido do agente: (1) nota do agente MAIS NOVA que o pedido mandando não digitar (o aumento ou nada), sem condição, segura; (2) aumento vivo do mesmo CPF, banco e benefício criado nas últimas 48 h segura. Erro de leitura = como era. B1208 = 0 desliga; contador b1208_dobro */\nasync function dobro1208(env, A, conv) { if (String((env && env.B1208) || \'1\') === \'0\' || !A) return \'\'; const ag = Date.now();\n  try { if (/^[0-9a-f]{24}$/.test(String(conv || \'\'))) { const T = m => Date.parse(m && m.createdAt) || 0, L = ((await f2ConvZapPag(env, String(conv), ag - 2 * 3600000)) || []).filter(m => m && !m.isRemoved && m.autor === \'comentario\' && !/^\\s*☁/.test(f2TxtMsg(m))).sort((a, b) => T(b) - T(a)), i = L.findIndex(m => [...f2TxtMsg(m).matchAll(AG_RE)].some(x => /^(?:DIGITAR\\s+(?:O\\s+)*)?AUMENTO\\b/i.test(x[1].trim()))); if (i > 0) for (const m of L.slice(0, i)) { const o = ordensTx950(f2TxtMsg(m)).find(z => z.acao === \'dig\' && !z.cond && (!z.alvo || z.alvo.includes(\'aumento\'))); if (o) return \'a sua nota das \' + hm2(T(m)) + \', mais nova que o pedido, manda "\' + o.tx.slice(0, 80) + \'". Para a nuvem digitar mesmo assim, escreva o pedido AUMENTO numa nota nova\'; } } } catch (e) {}\n  try { const cpf = so2(A.cpf).replace(/^0+/, \'\'), nb = so2((A.ficha || {}).beneficio || A.nb), bc = String(A.banco || \'\').toUpperCase() === \'FACTA\' ? /facta/i : /quali|join/i; if (cpf.length < 8) return \'\'; const r = await ncReq2(env, \'GET\', \'/proposals?search=\' + cpf + \'&search_type=cpf&per_page=30\'); const x = ((r && r.data) || []).find(y => { if (!y || !ncEhAum(y) || so2((y.customer || {}).cpf).replace(/^0+/, \'\') !== cpf || String(y.stage || \'\') === \'canceled\' || ncMorta838(y)) return false; const bk = ((y.proposal || {}).bank) || y.bank || {}, b2 = so2((y.benefit || {}).registration_number); return bc.test(String(bk.name || \'\')) && (!nb || !b2 || nb === b2) && (Date.parse(String((y.dates || {}).created_at || \'\').replace(\' \', \'T\') + \'-03:00\') || 0) > ag - 48 * 3600000; }); if (x) return \'o aumento deste cliente já está digitado no mesmo banco (nº \' + String((x.bank_reference || {}).proposal_number || x.id) + \')\'; } catch (e) {} return \'\'; }\nasync function aumFeito984(env, A) {')
h("await aumLog(env, A9, 'B650: pedido do agente → digita o aumento aceito (estado era ' + A9.st + ')');",
  "{ const d1208 = await dobro1208(env, A9, conv); if (d1208) { try { await cntMais(env, 'b1208_dobro'); } catch (e) {} await aumLog(env, A9, 'B1208: pedido AUMENTO do agente → NÃO digitei em dobro: ' + d1208); return await nao(d1208 + ' → não digitei outro. Se a proposta já existe e o cliente não recebeu o link, mande o link dela'); } }   /* B1208 */ await aumLog(env, A9, 'B650: pedido do agente → digita o aumento aceito (estado era ' + A9.st + ')');")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1208_dobro' not in s, 'o worker já tem a B1208: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1208.json' if '--publicar' in sys.argv else 'hunks-b1208.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
