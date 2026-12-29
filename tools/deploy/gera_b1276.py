# B1276: gera tools/deploy/publicar/b1276.json e aplica em nuvem/worker.js
import json
H = [
 ["async function ordem950(env, fone, conv, desde, tipos, acao) {",
  r"""/* B1276 (engenheiro 29/12, falha 5807, final 4208): a nota dizia 'não digitar outra e não mandar o link antigo. O link novo é para mandar', e a B950 segurou o link novo, duas vezes no dia. Agora, só no envio do link e só quando a PRÓPRIA nota diz que o link é para mandar, 'não digitar outra' e 'não mandar o link antigo' não seguram. Qualquer outra ordem da nota segura como antes; a digitação não muda. B1276 = 0 desliga; contador b1276_link */
const LIB1276 = /(?:^|[^\p{L}])link(?:\s+novo)?\s+(?:é|e)\s+(?:para|pra)\s+mandar/iu, sobra1276 = O => O.filter(o => !(o.acao === 'dig' ? /^\s*n[ãa]o\s+digit\w*\s+(?:outr[ao]s?\b|de\s+novo\b|por\s+cima\b)/i : /\blinks?\s+(?:antig|anterior|velh|vencid)/i).test(o.tx));
async function ordem950(env, fone, conv, desde, tipos, acao) {"""],
 ["if (O.length) { const f = O.find(o => !o.cond); return f ? { t: T(m), tx: f.tx } : null; } if (agPedido(tx, env)) return null; }",
  "if (O.length && acao === 'link' && String(env.B1276 || '1') !== '0' && LIB1276.test(tx) && !sobra1276(O).length) { try { await cntMais(env, 'b1276_link'); } catch (e) {} return null; } if (O.length) { const f = (acao === 'link' && String(env.B1276 || '1') !== '0' && LIB1276.test(tx) ? sobra1276(O) : O).find(o => !o.cond); return f ? { t: T(m), tx: f.tx } : null; } if (agPedido(tx, env)) return null; }"]]
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
assert 'B1276' not in s
for a, b in H:
    assert s.count(a) == 1, a[:60]; s = s.replace(a, b)
open(p, 'w', encoding='utf8', newline='').write(s)
json.dump(H, open('tools/deploy/publicar/b1276.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
