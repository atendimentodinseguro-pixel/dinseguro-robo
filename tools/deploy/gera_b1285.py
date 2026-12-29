# B1285: gera tools/deploy/publicar/b1285.json e aplica em nuvem/worker.js
import json
H = [
 ["const s = stef936(f2TxtMsg(N[0])); if (!s) return 0;",
  "const s = stef936(f2TxtMsg(N[0])); if (!s) return 0; await marca1285(env, f, s, f2TxtMsg(N[0]), T(N[0]), ag);"],
 ["async function nota936(env, fone, conv, ms, ag, hs) {",
  r"""/* B1285 (engenheiro 29/12, falhas 5681 e 5825, finais 0367 e 8190): o agente já tinha falado com a cliente e escrito 'STEFANY: RESOLVIDO — não precisa ligar', e o chamado 'SEM LIGAÇÃO' (B1219) voltava, 3 vezes no mesmo dia: o RESOLVIDO só fechava a tarefa nascida da nota, não as que nascem da régua ou do banco. Agora esse RESOLVIDO, quando a frase fala de ligação, segura por 20 h a devolução 'SEM LIGAÇÃO' daquele telefone. A tarefa não é fechada: depois das 20 h pode voltar. Pedido novo de LIGAR na nota solta na hora. Outras tarefas do agente não mudam. Erro de leitura = como era. B1285 = 0 desliga; contador b1285_segura */
const b1285On = env => String((env && env.B1285) || '1') !== '0';
async function marca1285(env, f, s, tx, t, ag) { try { if (!b1285On(env)) return; const k = 'b952w:' + f.slice(-8); if (!s.pronto) { await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind(k).run(); return; } if (!String(tx).split(/\bSTEFANY\s*:/).slice(1).some(p => /^\s*(?:RESOLVID|FEITO|N[ÃA]O PRECISA)[^\n]*(?:\bligar\b|\bliga[çc][ãa]o\b|\bB1219\b)/i.test(p))) return; await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, String(t), t + 20 * 3600000).run(); } catch (e) {} }
async function nota936(env, fone, conv, ms, ag, hs) {"""],
 ["if (x.sl19 && ate952(x, ag) > ag) continue;   /* B1219: combinada para outro dia espera o dia */",
  "if (x.sl19 && ate952(x, ag) > ag) continue;   /* B1219: combinada para outro dia espera o dia */ if (x.sl19 && b1285On(env) && M.has('b952w:' + String(x.fone).slice(-8))) { if (await marca952(env, 'b1285c:' + c, ag)) { try { await cntMais(env, 'b1285_segura'); } catch (e) {} } continue; }   /* B1285 */"]]
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
assert 'B1285' not in s
for a, b in H:
    assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
open(p, 'w', encoding='utf8', newline='').write(s)
json.dump(H, open('tools/deploy/publicar/b1285.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
