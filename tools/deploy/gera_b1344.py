# B1344 (engenheiro da nuvem 30/12): gera os trechos e aplica no nuvem/worker.js (depois da B1341/B1342). uso: python3 tools/deploy/gera_b1344.py <pasta de saída>
import json, sys
B = "function nota979(tx) { for (const ln of String(tx || '').split('\\n')) {"
BN = """/* B1344 (engenheiro 30/12, falha 6024, final 6434): a cliente recusou, a nota dizia 'não mandar link e não mandar toque' (e depois 'não mandar link nem toque'), e o toque da simulação saiu no dia seguinte: a palavra link no começo fazia a ordem inteira ser lida como só do link. Agora 'link e/nem toque' vale também para o toque. 'Não mandar toque do link' continua sendo só do link. B1344 = 0 desliga */
const ordem1344 = s => String((((typeof ENV892 === 'undefined' ? null : ENV892) || {}).B1344) || '1') === '0' ? s : String(s).replace(/^\\s*(?:o\\s+|mais\\s+)?links?\\s*(?:,\\s*)?(?:(?:e|nem)\\s+)?(?:n[ãa]o\\s+mandar\\s+)?(?=(?:mais\\s+|nenhum\\s+)?(?:toques?|lembretes?|follow-?ups?)\\b)/i, ' ');
""" + B
C = "const m = /\\b(?:n[ãa]o|nem)\\s+mandar\\b([\\s\\S]*)$/i.exec(c); if (!m || /\\bantes\\s+d|"
CN = C.replace("if (!m ||", "if (m) m[1] = ordem1344(m[1]); /* B1344 */ if (!m ||")
P = {'b1344': [[B, BN], [C, CN]]}
s = open('nuvem/worker.js', encoding='utf8').read()
for k, L in P.items():
    for v, n in L:
        assert s.count(v) == 1, (s.count(v), v[:80]); s = s.replace(v, n)
    json.dump(L, open(sys.argv[1] + '/' + k + '.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
open('nuvem/worker.js', 'w', encoding='utf8').write(s)
