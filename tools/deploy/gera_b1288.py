#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1288.json (--json --publicar) e aplica em nuvem/worker.js
# B1288 — A NUVEM SÓ ANEXA SOZINHA SE O AGENTE NÃO OLHOU A FOTO (acerto da B1282)
#
# Primeiro caso real da B1282, 29/12 20:06: a cliente tinha mandado o print de um SMS, o agente olhou e não era documento, e a nuvem mandou anexar o print. O banco já tinha o documento e o robô não trocou.
# Agora o banco tem de estar pedindo o documento, a nota do agente escrita depois do primeiro arquivo segura, e o ultimo arquivo tem de ter chegado de 3 a 30 minutos antes.
# B1288 = 0 volta ao de antes; contador b1288_segura.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('|| !(+it.esc890 > 0) || Date.now() - it.esc890 < 180000 || (await nao933(env, it.num))) return false; try {',
  '|| !(+it.esc890 > 0) || Date.now() - it.esc890 < 180000 || (await nao933(env, it.num))) return false; if (b1288On(env)) { const u = +A.ult || 0; if (!u || Date.now() - u < 180000 || Date.now() - u > 30 * 60000) return false; const p0 = +A.pri || u; let ms = null, bk = \'\'; try { const r = await env.DB.prepare("SELECT tx FROM lt WHERE prop = ?1 AND de LIKE \'%observa%\' ORDER BY t DESC LIMIT 1").bind(String(it.num)).first(); bk = String((r && r.tx) || \'\'); if (FALTA1288.test(bk)) ms = await f2ConvZapPag(env, String(it.conv), p0 - 60000); } catch (e) {} if (!ms || ms.some(m => m && !m.isRemoved && m.autor === \'comentario\' && (Date.parse(m.createdAt) || 0) > p0 && /AGENTE NUVEM|ENGENHEIRO/.test(f2TxtMsg(m)))) { try { await cntMais(env, \'b1288_segura\'); } catch (e) {} return false; } }   /* B1288 */ try {')
h('async function passa1282(env, it, A) {',
  '/* B1288 (auditoria 29/12/2026 20:07, primeiro caso real da B1282): a cliente tinha mandado o print de um SMS; o agente olhou, não era documento, e a nuvem mandou anexar o print assim mesmo, porque só conhecia a nota "não anexar" (o banco já tinha o documento e o robô não trocou). Agora a nuvem só anexa sozinha se o banco ainda está pedindo o documento (a última linha da proposta), se o agente NÃO escreveu nota depois do primeiro arquivo (escreveu = olhou, e a escolha é dele) e com o último arquivo chegado de 3 a 30 minutos antes. Não leu a conversa = não anexa. B1288 = 0 volta ao de antes; contador b1288_segura */\nconst b1288On = env => String((env && env.B1288) || \'1\') !== \'0\', FALTA1288 = /DOCUMENTOS?\\s+N[ÃA]O|DOCUMENTO.{0,40}(PENDEN|ILEG|INV[ÁA]LID|RECUSAD|REPROVAD|AUSENTE)/i;\nasync function passa1282(env, it, A) {')
h("const e = b1282On(env) && it && it.banco === 'Quali' && +it.esc890 > 0 ? ag - it.esc890 : 0;",
  "const e = b1282On(env) && it && it.banco === 'Quali' && +it.esc890 > 0 ? ag - (b1288On(env) ? Math.max(+it.esc890, M.get(String(it.ref || '')) || 0) /* B1288: conta do último arquivo */ : it.esc890) : 0;")
h('return { arqs: leva.map(x => ({ u: x.u, mime: x.mime, c: x.c })), ult: leva[leva.length - 1].t /* B1282 */ };',
  'return { arqs: leva.map(x => ({ u: x.u, mime: x.mime, c: x.c })), ult: leva[leva.length - 1].t /* B1282 */, pri: leva[0].t /* B1288 */ };')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1288On' not in s, 'o worker já tem a B1288: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1288.json' if '--publicar' in sys.argv else 'hunks-b1288.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
