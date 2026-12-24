#!/usr/bin/env python3
# Gera tools/deploy/publicar/b857.json e aplica em nuvem/worker.js
# B857 — complemento da B854 (cadastro por produto), visto no ar em 23/12 21:28 com o próprio cliente do pedido da Stefany:
# o contato dele ficou só com a linha do aumento e SEM o valor ("108x R$ 42,00 · FACTA nº … · esperando assinatura"), porque
#  (a) o empréstimo novo dele foi só SIMULADO (21/12) e a B854 só conhecia simulação feita depois de ela entrar no ar;
#  (b) o New Corban traz essa proposta de aumento da FACTA com o valor liberado zerado — o valor certo está no registro do
#      aumento, na nuvem.
# COMO FICA (chave B857; 0 volta à B855):
#  1. sem simulação guardada, a linha do Novo usa a simulação que está no pedido do cliente (valor, parcela, prazo, banco e a
#     data em que foi feita);
#  2. proposta que o New Corban traz sem valor leva o valor do registro da própria nuvem (aumento: valor e parcela da
#     oferta/proposta), quando é a mesma proposta;
#  3. cliente que só tem registro de aumento ou de CLT (sem pedido de empréstimo) tem o CPF achado nesses registros;
#  4. os contatos que já existem são preenchidos aos poucos, de noite (21h às 7h): 2 clientes por minuto, só quando a fila
#     está curta, cada cliente uma vez a cada 60 dias. B857_FUNDO = 0 desliga só essa parte.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

AJUDA = (
  "/* B857 (complemento da B854, visto no ar em 23/12 21:28): (1) sem simulação guardada, a linha do Novo usa a simulação que está no pedido do cliente; (2) proposta que o New Corban traz sem valor leva o valor do registro da nuvem (aumento), quando é a mesma proposta; (3) CPF de quem só tem registro de aumento ou de CLT; (4) os contatos que já existem são preenchidos aos poucos, de noite. B857 = 0 volta à B855; B857_FUNDO = 0 desliga só o preenchimento dos contatos antigos */\n"
  "const b857On = env => String((env && env.B857) || '1') !== '0';\n"
  "async function cadCpf857(env, f) { for (const tb of ['aum', 'clt']) { try { if (!(tb === 'aum' ? await aumDb(env) : await cltDb(env))) continue; const r = await env.DB.prepare('SELECT v FROM ' + tb + ' WHERE fone = ?1').bind(f).first(); const c = so2(((r && r.v ? JSON.parse(r.v) : null) || {}).cpf).replace(/^0+/, ''); if (c.length >= 9) return c; } catch (e) {} } return ''; }\n"
  "async function cadFontes857(env, f, S) { const out = Object.assign({}, S || {}); try { if (!out.novo) { const P = await f2Pega(env, f); const t = P ? (+P.tSim || +P.cliT || 0) : 0; if (P && t > 0 && !P.semMargem && numL2(P.lib) > 0 && numL2(P.parc) > 0) out.novo = { v: numL2(P.lib), p: numL2(P.parc), n: +(P.prazo || 108) || 108, b: String(P.banco || 'FACTA'), t }; } } catch (e) {}\n"
  "  try { if (await aumDb(env)) { const r = await env.DB.prepare('SELECT v FROM aum WHERE fone = ?1').bind(f).first(); const A = r && r.v ? JSON.parse(r.v) : null; const v = A ? n854(A.libReal || A.libOf) : 0; if (A && v > 0) { const o = { v, p: n854(A.parcReal || A.parcOf), n: +(A.prazo || 0) || 0, b: String(A.banco || ''), t: +A.tOf || 0, num: String(A.proposta || '') }; if (!out.aumento || (+out.aumento.t || 0) <= o.t) out.aumento = o; } } } catch (e) {} return out; }   /* o que a própria nuvem sabe do cliente, para quando o New Corban não tem a proposta ou não traz o valor */\n"
  "async function cadFundo857(env) { if (!b857On(env) || !b854On(env) || String(env.B857_FUNDO || '1') === '0' || !env.DB) return 0; const h = horaBR(); if (!(h >= 21 || h < 7)) return 0; const ag = Date.now(); const q = await env.DB.prepare(\"SELECT COUNT(*) AS n FROM kv WHERE k >= 'cadq854:' AND k < 'cadq854;' AND exp > ?1\").bind(ag).first(); if (((q && +q.n) || 0) >= 4) return 0; let n = 0;\n"
  "  for (const tb of ['f2', 'aum', 'clt']) { if (n >= 2) break; let R = []; try { const r = await env.DB.prepare(\"SELECT fone FROM \" + tb + \" WHERE fone NOT IN (SELECT substr(k, 9) FROM kv WHERE k >= 'cadb857:' AND k < 'cadb857;' AND exp > ?1) ORDER BY t DESC LIMIT ?2\").bind(ag, 2 - n).all(); R = (r && r.results) || []; } catch (e) { R = []; }\n"
  "    for (const x of R) { const f0 = String(x.fone || ''); if (!f0) continue; await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('cadb857:' + f0, '1', ag + 60 * 86400000).run(); const f = f13(f0); if (/^55\\d{10,11}$/.test(f)) { await cadPoe854(env, f, '', null); n++; } } }\n"
  "  if (n) { try { await cntMais(env, 'b857_fundo', n); } catch (e) {} } return n; }   /* contatos que já existem: de noite (21h às 7h), 2 por minuto, só com a fila curta; cada telefone uma vez a cada 60 dias */\n"
)

T = [
  ["const CADQ854 = new Map();", AJUDA + "const CADQ854 = new Map();"],
  ["if (c.length < 9) { try { const P = await f2Pega(env, f); c = so2((P && P.cpf) || '').replace(/^0+/, ''); } catch (e) {} } if (c.length < 9) return 'sem cpf';",
   "if (c.length < 9) { try { const P = await f2Pega(env, f); c = so2((P && P.cpf) || '').replace(/^0+/, ''); } catch (e) {} } if (c.length < 9 && b857On(env)) c = await cadCpf857(env, f); if (c.length < 9) return 'sem cpf';"],
  ["const C = cadMonta854(L, S, Date.now(), { ordem: String(env.B855 || '1') !== '0' });",
   "const S857 = b857On(env) ? await cadFontes857(env, f, S) : S; const C = cadMonta854(L, S857, Date.now(), { ordem: String(env.B855 || '1') !== '0', valor: b857On(env) });"],
  ["else if (a) { out[k] = (k === 'fgts' ? val(a.v, 0, 0) : val(a.v, a.p, a.n)).concat([a.b + ' nº ' + a.num, sit(a)]).join(' · '); conta(k, a.v, k === 'fgts' ? 0 : a.p, a.st, a.tc || a.t); } }",
   "else if (a) { const a8 = o855 && o855.valor && !(a.v > 0) && s && s.v > 0 && (!sim[k].num || String(sim[k].num) === a.num) ? Object.assign({}, a, { v: s.v, p: a.p || s.p, n: a.n || s.n }) : a;   /* B857: o New Corban trouxe a proposta sem valor → vale o do registro da nuvem, se for a mesma proposta */ out[k] = (k === 'fgts' ? val(a8.v, 0, 0) : val(a8.v, a8.p, a8.n)).concat([a.b + ' nº ' + a.num, sit(a)]).join(' · '); conta(k, a8.v, k === 'fgts' ? 0 : a8.p, a.st, a.tc || a.t); } }"],
  ["const JOBF = { cadRoda854: e => cadRoda854(e),", "const JOBF = { cadRoda854: e => cadRoda854(e), cadFundo857: e => cadFundo857(e),"],
  ["ctx.waitUntil(jobQ(env, 'cadRoda854').catch(() => {}));   /* B854 */",
   "ctx.waitUntil(jobQ(env, 'cadRoda854').catch(() => {}));   /* B854 */ if (typeof cadFundo857 === 'function' && String(env.B857 || '1') !== '0') ctx.waitUntil(jobQ(env, 'cadFundo857').catch(() => {}));   /* B857 */"],
]

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  assert 'b857On' not in s, 'o arquivo local já tem a B857 — parta do worker limpo'
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90])
    s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b857.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
