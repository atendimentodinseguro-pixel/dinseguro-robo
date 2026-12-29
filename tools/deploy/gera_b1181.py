#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1181.json (ou publicar/b1181.json com --publicar) e aplica em nuvem/worker.js
# B1181 — O "SIM" QUE É DA TROCA NÃO VIRA ACEITE DO AUMENTO
#
# De onde veio (plantão do engenheiro 28/12 16h): o cliente escreveu que não queria o aumento agora; o agente confirmou e, 2 min 30 depois, perguntou da
# TROCA. O "Sim" virou aceite do aumento e a nuvem digitou o que ele tinha recusado, porque a B924 procura a palavra "aumento" em tudo o que saiu até
# 3 minutos antes. Agora, se a última pergunta é do agente, não fala do aumento e, depois da oferta, o cliente recusou o aumento ou o agente anotou
# "⛔ NUVEM: não digitar o aumento", o "Sim" é da outra pergunta e vai ao agente.
# B1181 = 0 desliga. Contador: b1181_recusou.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

T = [
  [r"""const tudo = ms.filter(m => !m.x.includes(MARCA) && Math.abs(m.t - u.t) <= 3 * 60000).map(m => m.x).join('\n');""", r"""if (typeof recusou1181 === 'function' && await recusou1181(env, A, g, u, T)) return u.x.replace(/\s+/g, ' ').trim();   /* B1181 */ const tudo = ms.filter(m => !m.x.includes(MARCA) && Math.abs(m.t - u.t) <= 3 * 60000).map(m => m.x).join('\n');"""],
  [r"""async function b924Outra(env, A) { try {""", r"""/* B1181 (plantão 28/12 16h, final 9102): o cliente escreveu 'Do aumento não quero agora'; o agente respondeu 'o do aumento fica de fora' e, 2 min 30 depois, perguntou da TROCA; o "Sim" virou aceite do aumento, porque a B924 procura a palavra aumento em tudo o que saiu até 3 min antes. Agora, se a última pergunta é do agente, não fala do aumento e, depois da oferta, o cliente recusou o aumento ou o agente anotou '⛔ NUVEM: não digitar o aumento', o SIM é da outra pergunta → vai ao agente. B1181 = 0 desliga; contador b1181_recusou */
const NAOAUM1181 = /\bn[ãa]o\s+(?:quero|tenho\s+interesse|vou\s+querer|preciso)\b[^\n.!?]{0,30}\baumento\b|\baumento\b[^\n.!?]{0,25}\bn[ãa]o\s+(?:quero|tenho\s+interesse|vou\s+querer|preciso)\b/i, NOTA1181 = /⛔\s*NUVEM\b[^:\n]{0,24}:[^\n]{0,40}?\bn[ãa]o\s+digit(?:ar|e)\b[^\n;.⛔]{0,30}\baumento\b(?![^\n;.⛔]{0,40}\bsem\b)/i;
async function recusou1181(env, A, g, u, T) { try { if (String((env && env.B1181) || '1') === '0' || /aument|b[ôo]nus/i.test(u.x)) return false; let L = g.j.messages || []; if (g.j.nextCursor) L = (await f2ConvZapPag(env, A.conv, +A.tOf || 0)) || L; const r = L.some(m => m && !m.isRemoved && T(m) > (+A.tOf || 0) && ((m.autor === 'usuario' && NAOAUM1181.test(String(f2TxtMsg(m) || ''))) || (m.autor === 'comentario' && /AGENTE NUVEM/.test(f2TxtMsg(m)) && NOTA1181.test(f2TxtMsg(m))))); if (r) { try { await cntMais(env, 'b1181_recusou'); } catch (e) {} } return r; } catch (e) { return false; } }
async function b924Outra(env, A) { try {"""],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'recusou1181' not in s, 'o worker já tem a B1181 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1181.json' if '--publicar' in sys.argv else 'hunks-b1181.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
