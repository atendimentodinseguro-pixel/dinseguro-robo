#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1246.json (--json --publicar) e aplica em nuvem/worker.js
# B1246 — A CONTAGEM DO TBM RESPEITA A NOTA DE MARGEM USADA
#
# Visto em 29/12/2026 às 13:50: a contagem do TBM escreveu "o seu valor continua aprovado" a uma cliente avisada na véspera de que não ia sair, porque a margem dela estava toda usada.
# A trava só lia nota do agente e do engenheiro, e só três palavras.
#
# Agora vale a nota de qualquer pessoa da equipe, dos últimos 45 dias, que diga que a margem acabou, com as palavras do dia a dia. Frase com "se", "caso" ou "quando", e a parte "Próximo:",
# não contam. Quem cai aqui perde a etiqueta da contagem.
#
# B1246 = 0 volta ao de antes. Contador: b1246_nota.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('async function segura1229(env, f) {',
  '/* B1246 (auditoria 29/12, 13:50): a contagem do TBM escreveu "o seu valor continua aprovado" para uma cliente avisada na véspera de que não ia sair, porque a margem dela estava toda usada. A trava só lia nota do agente e do engenheiro, e só as palavras "sem margem", "zerada" e "frustrada"; a nota da Stefany dizia "não averba porque a margem está toda usada". Agora vale nota de qualquer pessoa da equipe, dos últimos 45 dias, que diga que a margem acabou, com as palavras do dia a dia. Frase com "se", "caso" ou "quando" antes de margem e a parte "Próximo:" da nota não contam. Quem cai aqui perde a etiqueta da contagem, como nos outros casos seguros. B1246 = 0 desliga; contador b1246_nota */\nconst b1246On = env => String((env && env.B1246) || \'1\') !== \'0\', MG1246 = [/\\bmargem\\b[^.;\\n→]{0,45}\\b(?:usada|tomada|ocupada|comprometida|zerada|zerou|estourada|frustrada|negativa|insuficiente)\\b(?!\\s*(?:→|\\?))/i, /\\bn[ãa]o\\s+(?:tem|t[êe]m|h[áa]|sobrou|sobra|possui)\\s+(?:mais\\s+)?margem\\b(?!\\s*(?:→|\\?))/i, /\\bsem\\s+margem\\b(?!\\s*(?:→|\\?|:|=))/i];\nfunction semMg1246(tx) { for (const l0 of String(tx || \'\').split(\'\\n\')) { const l = l0.replace(/\\bPr[óo]ximo(?:\\s+passo)?\\s*:[\\s\\S]*$/i, \'\'); for (const c of l.split(/(?<=[.;!])\\s+|\\s+·\\s+/)) { if (/\\b(?:se|caso|quando)\\b[^.;\\n]{0,45}\\bmargem\\b/i.test(c) || /\\bn[ãa]o\\s+(?:est[áa]|ficou|foi)\\s+(?:mais\\s+)?(?:toda\\s+)?(?:usada|tomada|ocupada|comprometida|zerada)\\b/i.test(c)) continue; if (MG1246.some(r => r.test(c))) return true; } } return false; }\nasync function segura1229(env, f) {')
h("    if (M.some(m => m.autor === 'comentario' && ag - Tm(m) < 10 * 864e5 && /AGENTE NUVEM|ENGENHEIRO \\d/.test(f2TxtMsg(m)) && GRAVE1229.test(f2TxtMsg(m)))) {",
  "    if (b1246On(env) && M.some(m => m.autor === 'comentario' && ag - Tm(m) < 45 * 864e5 && semMg1246(f2TxtMsg(m)))) { await tira1229(env, f); await grava('nota: a margem está usada (B1246)'); try { await cntMais(env, 'b1246_nota'); } catch (e) {} continue; }\n    if (M.some(m => m.autor === 'comentario' && ag - Tm(m) < 10 * 864e5 && /AGENTE NUVEM|ENGENHEIRO \\d/.test(f2TxtMsg(m)) && GRAVE1229.test(f2TxtMsg(m)))) {")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'semMg1246' not in s, 'o worker já tem a B1246: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1246.json' if '--publicar' in sys.argv else 'hunks-b1246.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
