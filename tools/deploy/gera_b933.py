#!/usr/bin/env python3
# Gera tools/deploy/hunks-b933.json (ou publicar/b933.json com --publicar) e aplica em nuvem/worker.js
# B933 — "NÃO ANEXAR NA <nº>" DA NOTA PASSA A VALER
# De onde veio: 25/12, propostas repetidas do C6 assinadas juntas; o agente (09:13) e a Stefany (15:22) escreveram "⛔ não anexar na <nº>" na que
# está com a conta errada, e a nuvem repetiu o documento nela duas vezes (B816/B849: o mesmo documento vai para todas do cliente).
# O que muda: nota interna com "não anexar … <nº da proposta>" marca a proposta por 30 dias: (1) não entra pedido de anexar para ela, nem pelo agente
# nem pela repetição; (2) ordem que já existia não vai mais para o robô; (3) o arquivo dessa ordem não é entregue. "PODE ANEXAR na <nº>" libera.
# Vale o que foi escrito por último. Não cancela proposta e não manda nada ao cliente. Chave: B933 = 0 desliga. Contador: b933_barrou.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
AJ = ("/* B933 (25/12, proposta repetida com a conta errada: a nota dizia '⛔ não anexar na <nº>' e a B816/B849 repetiu o documento nela): a proibição escrita na nota vale 30 dias para a proposta; 'PODE ANEXAR na <nº>' libera. B933 = 0 desliga */ "
  "const b933On = env => String((env && env.B933) || '1') !== '0'; "
  "function notas933(msgs, tx) { const M = new Map(); for (const m of (msgs || []).filter(m => m && !m.isRemoved && m.autor === 'comentario').sort((a, b) => (Date.parse(a.createdAt) || 0) - (Date.parse(b.createdAt) || 0))) { const t = Date.parse(m.createdAt) || 0; for (const x of String(tx(m) || '').matchAll(/(n[ãa]o|pode)\\s+anex(?:ar|e|a)\\b[^.\\n;:⛔]{0,90}/gi)) for (const n of (x[0].match(/\\b98\\d{7,8}\\b|\\bQUA\\d{6,}\\b/gi) || [])) M.set(n.toUpperCase(), { nao: /^n/i.test(x[1]) ? 1 : 0, t }); } return M; } "
  "async function le933(env, msgs) { if (!b933On(env) || !env.DB) return 0; let c = 0; for (const [n, v] of notas933(msgs, f2TxtMsg)) { const k = 'docnao_' + n; const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind(k).first(); let o = null; try { o = JSON.parse((r && r.v) || 'null'); } catch (e) {} if (o && +o.t >= v.t) continue; await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, JSON.stringify(v), Date.now() + 30 * 864e5).run(); c++; await log(env, 'aviso', 'documento ' + n + ': a nota ' + (v.nao ? 'PROÍBE anexar → não anexo mais nesta proposta' : 'LIBEROU anexar') + ' (B933)'); } return c; } "
  "async function nao933(env, num) { try { if (!b933On(env) || !env.DB || !num) return false; const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind('docnao_' + String(num).toUpperCase(), Date.now()).first(); return !!(r && JSON.parse(r.v).nao); } catch (e) { return false; } } ")
T = [
 ["async function docAviso(env, o) {", AJ + "async function docAviso(env, o) {"],
 ["const id = String(d.num || o.ref || '').slice(0, 40); if (!id) return false;", "const id = String(d.num || o.ref || '').slice(0, 40); if (!id) return false; if (d.num && await nao933(env, d.num)) { try { await cntMais(env, 'b933_barrou'); } catch (e) {} await log(env, 'aviso', 'documento ' + (d.banco || '') + ' ' + d.num + ': NÃO registrei o pedido de anexar — a nota da conversa proíbe (B933)'); return false; }"],
 ["const D9 = (await docLe(env)).filter(x => x && x.rb === 1 && x.oid && Date.now() - (+x.t || 0) < 12 * 3600000);", "const D9 = []; for (const x of (await docLe(env)).filter(x => x && x.rb === 1 && x.oid && Date.now() - (+x.t || 0) < 12 * 3600000)) if (!(await nao933(env, x.num))) D9.push(x);   /* B933 */"],
 ["const a9 = it9 && (it9.arqs || [])[+url.searchParams.get('i') || 0];", "const a9 = it9 && !(await nao933(env, it9.num)) && (it9.arqs || [])[+url.searchParams.get('i') || 0];   /* B933 */"],
 ["try { await b829Ve(env, String(r.fone), conv, g9.j.messages || [], ag, +r.visto || 0); } catch (e829) {}", "try { await le933(env, g9.j.messages || []); } catch (e933) {}   /* B933: antes de ler os pedidos */ try { await b829Ve(env, String(r.fone), conv, g9.j.messages || [], ag, +r.visto || 0); } catch (e829) {}"],
]
s = W.read_text(encoding='utf8')
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:100]); s = s.replace(a, b)
W.write_text(s, encoding='utf8'); d = raiz / ('tools/deploy/publicar/b933.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b933.json'); d.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf8'); print('ok', d)
