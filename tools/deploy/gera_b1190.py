#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1190.json (ou publicar/b1190.json com --publicar) e aplica em nuvem/worker.js
# B1190 — OS AVISOS DO WHATSAPP WEB DA STEFANY SAEM TAMBÉM PARA OUTRO NÚMERO
#
# Pedido dela (28/12/2026 21:45): "os recados do WhatsApp Web que chega no [número dela] pode adicionar para envio nesse também, manda os dois juntos a nuvem".
# Cada aviso que entra na fila do WhatsApp Web para ela ganha uma cópia para cada número guardado no banco da nuvem (kv 'av_fones', uma lista).
# O número NUNCA fica no código: este repositório é aberto. A cópia não conta como aviso dela (não vai pelo modelo pago, não mexe na confirmação).
# B1190 = 0 desliga; sem a linha 'av_fones' no banco também não sai cópia.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

T = [
  [r"""async function avWebFila(env, titulo, detalhe) {""", r"""/* B1190 (Stefany 28/12/2026 21:45 'os recados do WhatsApp Web que chega no [número dela] pode adicionar para envio nesse também, manda os dois juntos a nuvem'): cada aviso dela pelo WhatsApp Web sai na mesma hora também para os números da lista kv 'av_fones' do banco (o número não fica no código: o repositório é aberto). A cópia leva o código do aviso + _c1, _c2…; não entra na av_web (não vai pelo modelo pago nem conta como aviso dela) e sai da fila quando o robô conta o resultado. Contadores b1190_copia, b1190_ok, b1190_nao. B1190 = 0 desliga */
const b1190On = env => String((env && env.B1190) || '1') !== '0', cop1190 = h => /^AVN_(?!AG949_)\w+_c\d$/.test(String(h || '')) ? 1 : 0;
async function copias1190(env, x) { try { if (!b1190On(env) || !env.DB || !x || !x.h) return []; const r = await env.DB.prepare("SELECT v FROM kv WHERE k = 'av_fones'").first(), L = JSON.parse((r && r.v) || '[]'), vi = new Set([AV_FONE.slice(-8)]), C = []; for (const f0 of Array.isArray(L) ? L : []) { const f = String(f0 || '').replace(/\D/g, ''); if (C.length > 2 || !/^55\d{10,11}$/.test(f) || vi.has(f.slice(-8))) continue; vi.add(f.slice(-8)); C.push(Object.assign({}, x, { h: x.h + '_c' + (C.length + 1), fone: f, nome: 'Aviso' })); } if (C.length) await cntMais(env, 'b1190_copia', C.length); return C; } catch (e) { return []; } }
async function avWebFila(env, titulo, detalhe) {"""],
  [r"""W.push({ h: hh, fone: AV_FONE, nome: 'Stefany', texto: '🔔 *Aviso do robô Dinseguro*\n\n' + tit + '\n\n' + (det || '—') + '\n\n⏰ ' + hm2(ag), t: ag }); if (b976On(env)) await waGrava976(env, W, ag);""", r"""const o1190 = { h: hh, fone: AV_FONE, nome: 'Stefany', texto: '🔔 *Aviso do robô Dinseguro*\n\n' + tit + '\n\n' + (det || '—') + '\n\n⏰ ' + hm2(ag), t: ag }; W.push(o1190, ...(await copias1190(env, o1190)));   /* B1190 */ if (b976On(env)) await waGrava976(env, W, ag);"""],
  [r"""if (b976On(env)) await waOrd976(env, [{ h, fone: AV_FONE, nome: 'Stefany', texto: X.texto, t: ag }], x => !nl(x)); else await avWebPoe(env, 'wa_ord', W.filter(nl).concat([{ h, fone: AV_FONE, nome: 'Stefany', texto: X.texto, t: ag }]));""", r"""const o1190 = { h, fone: AV_FONE, nome: 'Stefany', texto: X.texto, t: ag }, L1190 = [o1190].concat(await copias1190(env, o1190));   /* B1190 */ if (b976On(env)) await waOrd976(env, L1190, x => !nl(x)); else await avWebPoe(env, 'wa_ord', W.filter(nl).concat(L1190));"""],
  [r"""const av = novo('av').slice(0, vez),""", r"""const av = novo('av').sort((a, b) => cop1190(a.h) - cop1190(b.h))   /* B1190: numa rajada, primeiro os dela */.slice(0, vez),"""],
  [r"""await waOrd976(env, [], null, x => { if (!x.ok && S.has(x.h)) x.ok = S.get(x.h); }); const ok = [...S.keys()]""", r"""await waOrd976(env, [], x => cop1190(x.h) && S.has(x.h), x => { if (!x.ok && S.has(x.h)) x.ok = S.get(x.h); }); for (const [h, r] of S) if (cop1190(h)) await cntMais(env, r === 1 ? 'b1190_ok' : 'b1190_nao');   /* B1190 */ const ok = [...S.keys()]"""],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'copias1190' not in s, 'o worker já tem a B1190 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1190.json' if '--publicar' in sys.argv else 'hunks-b1190.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
