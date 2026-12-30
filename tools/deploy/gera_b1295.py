# B1295: gera tools/deploy/publicar/b1295.json e aplica em nuvem/worker.js
import json
A = "async function escolhe932(env, it, A, I) {"
B = r"""/* B1295 (engenheiro 29/12, falha 5830, final 4208): o cliente mandou as fotos, o C6 aceitou e a formalização ficou CONCLUÍDO, mas a fila automática de documento ainda chamou o agente para escolher arquivos. Agora, com leitura do C6 de menos de 30 min, proposta em andamento, formalização CONCLUÍDO e nada pedindo documento, espera sem chamar; se o C6 voltar a pedir, chama como sempre. Sem leitura, leitura velha ou erro = como antes. B1295 = 0 desliga; contador b1295_concluida */ async function concl1295(env, it) { try { if (String((env && env.B1295) || '1') === '0' || it.banco !== 'C6') return false; const E = await c6Le(env), e = E && E.p && E.p[String(it.num)]; if (!e || Date.now() - (+E.tl || +E.t || 0) > 30 * 60000) return false; return /^\s*(AND|PEN)\b/i.test(String(e.s || '')) && /CONCLU/i.test(String(e.f || '')) && !PEDE945.test(c6Txt(e)); } catch (e) { return false; } } """ + A
A2 = "if (await vez932(env, 'doc932_' + it.conv + '_' + sg.slice(-60), 48 * 3600000)) {"
B2 = "if (await concl1295(env, it)) { try { await cntMais(env, 'b1295_concluida'); } catch (e) {} it.lerr = 0; return true; } " + A2
H = [[A, B], [A2, B2]]
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
assert 'B1295' not in s
for a, b in H:
    assert s.count(a) == 1, (s.count(a), a[:70]); s = s.replace(a, b)
open(p, 'w', encoding='utf8', newline='').write(s)
json.dump(H, open('tools/deploy/publicar/b1295.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
