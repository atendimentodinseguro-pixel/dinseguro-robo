#!/usr/bin/env python3
# Gera tools/deploy/publicar/b897.json e aplica em nuvem/worker.js
# B897 (plantão do engenheiro 24/12, rodada das 11:53) — SÓ MEDIÇÃO: a consulta FLASH pela nuvem (Multicorban, dataBaseOnlineFlash)
#   não está sendo lida: 0 de 7 em 24/12, 1 de 7 em 21/12, 1 de 8 em 22/12, 3 de 7 em 23/12 (campo flashOk dos pedidos).
#   A linha diz só "NÃO lida · http 200 · code 0 ·" e não dá para saber o que o Multicorban respondeu.
#   Agora cada flash sem ficha deixa 1 linha no registro log:flash com os nomes dos campos da resposta, o tamanho e o começo do texto
#   (números trocados por 9, e-mail, usuário e senha tirados — mcLimpa). A linha do log:f2 fica IGUAL (o tipo da falha não muda).
#   Não muda nada do fluxo nem manda nada a cliente. B897 = 0 desliga.
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
["tamanho: x ? x.tx.length : 0, msg: j && typeof j.hash === 'string'",
 "tamanho: x ? x.tx.length : 0, ini: (x && typeof x.tx === 'string' && String((env && env.B897) || '1') !== '0') ? mcLimpa(env, x.tx.replace(/<[^>]+>/g, ' ')).replace(/\\s+/g, ' ').trim().slice(0, 240) : '' /* B897: começo da resposta, sem números */, msg: j && typeof j.hash === 'string'"],
["  if (!R) { try { await f2Poe(env, P); } catch (e) {} return 'chrome'; }\n  const mc = mcConta(R);",
 "  if (!R && String((env && env.B897) || '1') !== '0') { try { const l897 = (String(P.fone).slice(-4) + ' flash sem ficha · http ' + d.http + ' · code ' + d.code + (d.semCredito ? ' · usuário sem crédito' : '') + (d.caiu ? ' · sessão caída' : '') + ' · campos ' + ((d.chaves || []).join(',') || '-') + ' · ' + (+d.tamanho || 0) + ' letras · começo: ' + String(d.ini || d.erro || '').slice(0, 200)); const v897 = JSON.parse((await kvGet1438(env, 'log:flash')) || '[]'); v897.push(new Date(Date.now() - 3 * 3600000).toISOString().slice(11, 19) + ' ' + l897); await kvPut1438(env, 'log:flash', JSON.stringify(v897.slice(-200)), { expirationTtl: 3 * 86400 }); await cntMais(env, 'b897_flash'); } catch (e897) {} }   /* B897 (plantão 24/12): só medição — o que o Multicorban respondeu quando a flash não é lida; a linha do log:f2 fica igual e a linha nova é gravada direto no registro (nunca vira falha). B897 = 0 desliga */\n  if (!R) { try { await f2Poe(env, P); } catch (e) {} return 'chrome'; }\n  const mc = mcConta(R);"],
]
s = W.read_text(encoding='utf-8')
assert 'B897' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
(raiz / 'tools/deploy/publicar/b897.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
