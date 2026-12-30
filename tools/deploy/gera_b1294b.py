#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1294b.json (--json --publicar) e aplica em nuvem/worker.js
# B1294b — A DATA DE INÍCIO DO BENEFÍCIO NO MULTICORBAN, VENHA COMO VIER
#
# As 3 primeiras consultas de 30/12 trouxeram a ficha e não acharam a data de início (DIB). Agora a leitura aceita a data em qualquer formato e, sem o rótulo na ficha lida, procura o campo DIB na página. Sem achar, o diário mostra como o campo veio, com os números trocados por 9.
# B1294 = 0 desliga tudo.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h("/* data de INÍCIO do benefício (dd/mm/aaaa), ou '' quando não precisa ou não achou. Fica na ficha (F.dib) e guardada pelo número do benefício */",
  '/* a data em dd/mm/aaaa, venha como vier (09/08/2023, 09-08-2023, 2023-08-09, 20230809), ou \'\' */\nconst data1294 = v => { const t = String(v == null ? \'\' : v); let m = t.match(/(?:^|\\D)(\\d{2})[\\/-](\\d{2})[\\/-](\\d{4})(?!\\d)/); if (!m) { const i = t.match(/(?:^|\\D)((?:19|20)\\d{2})-?(\\d{2})-?(\\d{2})(?!\\d)/); if (i) m = [0, i[3], i[2], i[1]]; } return m && +m[1] >= 1 && +m[1] <= 31 && +m[2] >= 1 && +m[2] <= 12 && +m[3] > 1950 ? m[1] + \'/\' + m[2] + \'/\' + m[3] : \'\'; };\n/* o início na página do Multicorban: o rótulo DIB (ou \'início do benefício\') até o próximo rótulo; campo em branco não pega a data do vizinho */\nconst pag1294 = h => { h = String(h || \'\'); for (const m of h.matchAll(/>\\s*(?:DIB|(?:data\\s+(?:d[eo]\\s+)?)?in[ií]cio\\s+(?:d[eo]\\s+)?benef[ií]cio)\\b[^<]{0,12}</gi)) { const x = h.slice(m.index + m[0].length - 1, m.index + m[0].length + 400).replace(/^<\\/[a-z0-9]+>/i, \'\').split(/<(?:small|label|th|dt|p)[\\s>]|\\bDDB\\b/i)[0], d = data1294((x.match(/\\svalue=["\']([^"\']*)["\']/i) || [])[1]) || data1294(x.replace(/<[^>]*>/g, \' \')); if (d) return d; } return \'\'; };\n/* data de INÍCIO do benefício (dd/mm/aaaa), ou \'\' quando não precisa ou não achou. Fica na ficha (F.dib) e guardada pelo número do benefício */')
h("const k = 'dib1294:' + nb, g = String((await kvGet1438(env, k)) || '');",
  "const k = 'dib1294b:' + nb, dg = { nb, querHash: 1 }, g = String((await kvGet1438(env, k)) || '');")
h("R = await Promise.race([mcFicha(env, c, 'dataBase', { nb }),",
  "R = await Promise.race([mcFicha(env, c, 'dataBase', dg),")
h('if (R && (!nb2 || nb2 === nb)) { const r = Object.keys(R).find(y => /^(DIB|(data d[eo] )?in[ií]cio( d[eo] benef[ií]cio)?)$/i.test(String(y).trim()) && /\\d{2}\\/\\d{2}\\/\\d{4}/.test(String(R[y]))); if (r) x = String(R[r]).match(/\\d{2}\\/\\d{2}\\/\\d{4}/)[0]; }',
  'if (R && (!nb2 || nb2 === nb)) { const r = Object.keys(R).find(y => /^(DIB|(data (d[eo] )?)?in[ií]cio( (d[eo] )?benef[ií]cio)?)$/i.test(String(y).trim()) && data1294(R[y])); x = r ? data1294(R[r]) : pag1294(dg.hash); }')
h("'não achei a data de início no Multicorban' + (R ? '' : ' (sem ficha)')",
  "'não achei a data de início no Multicorban' + (R ? nb2 && nb2 !== nb ? ' (a ficha é de outro benefício)' : diz1294(env, R, dg.hash) : ' (sem ficha)')")
h('/* a oferta guardada saiu com valor maior que o certo? devolve',
  "/* sem a data: diz como o campo veio, com os números trocados por 9, ou quais rótulos da ficha têm data */\nconst diz1294 = (env, R, h) => { try { const t = String(h || ''), i = t.search(/>\\s*DIB\\b/); return i >= 0 ? ' · o campo: ' + mcMasc901(env, t.slice(i + 1, i + 170)).replace(/\\s+/g, ' ') : ' · sem o rótulo DIB; com data: ' + Object.keys(R || {}).filter(k => data1294(R[k])).slice(0, 12).join(', '); } catch (e) { return ''; } };\n/* a oferta guardada saiu com valor maior que o certo? devolve")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'pag1294' not in s, 'o worker já tem a B1294B: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1294b.json' if '--publicar' in sys.argv else 'hunks-b1294b.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
