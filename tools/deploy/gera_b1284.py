# B1284: gera tools/deploy/publicar/b1284.json e aplica em nuvem/worker.js
import json
H = [
 ["M.set(n.toUpperCase(), { nao: /^n/i.test(x[1]) ? 1 : 0, t }); } return M; }",
  r"M.set(n.toUpperCase(), Object.assign({ nao: /^n/i.test(x[1]) ? 1 : 0, t }, /^n/i.test(x[1]) && /(?:^|\s)(?:at[ée]|antes|agora|ainda|enquanto|hoje|sem|s[óo])(?=\s|,|$)/i.test(x[0]) ? { c: 1 } : {})); } return M; }"],
 ["async function docAutoTenta(env, it, desde) { if (String(env.DOC_AUTO || '1') === '0' || !it || !it.num || !it.banco) return '';",
  r"""async function docAutoTenta(env, it, desde) { if (String(env.DOC_AUTO || '1') === '0' || !it || !it.num || !it.banco) return ''; if (await proib1284(env, it)) { try { await cntMais(env, 'b1284_proibida'); } catch (e) {} await log(env, 'aviso', 'documento ' + it.banco + ' ' + it.num + ' (automático): a nota da conversa proíbe anexar → agente NÃO chamado e sai da fila (B1284)'); return 'semace'; }"""],
 ["/* B1103 (engenheiro 28/12, falha 4785",
  r"""/* B1284 (engenheiro 29/12, falhas 5679 e 5822, final 8540): a nota dizia '⛔ NUVEM: não anexar na <nº>' e cada foto da cliente (telas do Meu INSS) chamava o agente de novo para escolher documento naquela proposta (B932): a proibição da B933 só valia na hora de registrar o anexo. Agora a proposta proibida por nota sai da fila automática, sem chamar o agente nem pedir documento ao cliente. Proibição com prazo ou condição ('até', 'antes', 'agora', 'ainda', 'enquanto', 'hoje', 'sem', 'só') = como era. 'PODE ANEXAR na <nº>' ou nota mais nova libera, e o pedido do agente segue como sempre. Só Zap. Leitura com erro = como era. B1284 = 0 desliga; contador b1284_proibida */
async function proib1284(env, it) { try { if (String((env && env.B1284) || '1') === '0' || !b933On(env) || !env.DB || it.canal === 'Botmaker') return false; const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind('docnao_' + String(it.num).toUpperCase(), Date.now()).first(); const o = JSON.parse((r && r.v) || 'null'); return !!(o && o.nao === 1 && !o.c); } catch (e) { return false; } }
/* B1103 (engenheiro 28/12, falha 4785"""]]
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
assert 'B1284' not in s
for a, b in H:
    assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
open(p, 'w', encoding='utf8', newline='').write(s)
json.dump(H, open('tools/deploy/publicar/b1284.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
