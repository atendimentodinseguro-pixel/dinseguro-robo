# B1415: gera tools/deploy/publicar/b1415.json e aplica no nuvem/worker.js
import json, re
P = 'nuvem/worker.js'; s = open(P, encoding='utf-8', newline='').read(); s0 = s; T = []
def troca(v, n):
    global s
    assert s.count(v) == 1, (s.count(v), v[:120]); s = s.replace(v, n); T.append([v, n])
v = "const CAM1287 = '*Meu INSS*"
troca(v, r"""/* B1415 (engenheiro 31/12, falha 6390, final 0339): a cliente tinha mais de uma troca nossa andando; a mensagem da anuência deu a parcela de uma e mandou tocar em 'Não Confirmar' em qualquer outra, e a da vez era a outra, também nossa. Agora, antes de mandar recusar, a nuvem olha as propostas do CPF no New Corban: há outra nossa em andamento que aparece diferente na tela (outro banco ou outra parcela) → o texto pede a foto antes de tocar em qualquer botão. Não conseguiu ler → também pede a foto. Só esta proposta = como era. B1415 = 0 desliga; contador b1415_foto */
const FOTO1415 = ' Apareceu outro? *Não toca em nada* e me manda a foto primeiro, porque pode ser nosso também 📲';
async function so1415(env, bn, d, port) { const x = so1287(env, bn, d, port); if (!x || String((env && env.B1415) || '1') === '0') return x; const suave = async () => { try { await cntMais(env, 'b1415_foto'); } catch (e) {} return x.replace(/ Apareceu outro\?[\s\S]*$/, FOTO1415); };
  try { const p = (d || {}).data || d || {}, cpf = String((p.customer || {}).cpf || '').replace(/\D/g, '').padStart(11, '0'); if (!/[1-9]/.test(cpf)) return suave(); const g = await ncReq2(env, 'GET', '/proposals?search=' + cpf.replace(/^0+/, '') + '&search_type=cpf&per_page=30'); if (!g || !Array.isArray(g.data)) return suave(); const num = q => String(((q || {}).bank_reference || {}).proposal_number || ''), eu = bco1287(bn), pa = parc1287(p);
    const outra = g.data.some(q => { if (!q || q.stage !== 'in_progress' || String((q.customer || {}).cpf || '').replace(/\D/g, '').padStart(11, '0') !== cpf || String(q.id) === String(p.id) || (num(p) && num(q) === num(p))) return false; const b = bco1287(((q.proposal || {}).bank || {}).name), v = parc1287(q); return b !== eu || (!port && !(v > 0 && Math.abs(v - pa) < 0.01)); }); return outra ? suave() : x; } catch (e) { return suave(); } }
""" + v)
n = 0
for m in list(re.finditer(r"typeof so1287 === 'function' \? so1287\(", s0)):
    n += 1
# cada chamada vira um trecho único, com o contexto mínimo que não se repete
i = 0
while True:
    i = s.find("typeof so1287 === 'function' ? so1287(", i)
    if i < 0: break
    a, b = i, i + len("typeof so1287 === 'function' ? so1287(")
    while s.count(s[a:b]) != 1: a -= 20; b += 5
    v = s[a:b]; k = i - a; w = v[:k] + v[k:].replace("typeof so1287 === 'function' ? so1287(", "typeof so1415 === 'function' ? await so1415(", 1); assert w != v; troca(v, w); i += 10
print('chamadas', n, 'trechos', len(T))
open(P, 'w', encoding='utf-8', newline='').write(s)
json.dump(T, open('tools/deploy/publicar/b1415.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
