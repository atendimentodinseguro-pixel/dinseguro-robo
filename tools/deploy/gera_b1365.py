#!/usr/bin/env python3
# Gera o publicar/b1365.json (--json --publicar) e aplica em nuvem/worker.js
# B1365 — "NÃO MANDAR" ESCRITO NA NOTA VALE, MESMO COM A CONVERSA FECHADA E MESMO QUANDO QUEM ESCREVEU FOI UM CHAT
#
# Stefany 30/12/2026 15:36: "resolva" (final 8979: desistiu por enquanto, bloqueou o número às 7h55 e a cobrança do desbloqueio saiu às 13h16).
# Duas causas: (1) a nota "⛔ NUVEM: não mandar" só valia assinada por "AGENTE NUVEM" ou "ENGENHEIRO"; a dos chats da Stefany ("🧑‍💻 CHAT …") era ignorada;
# (2) a nota do agente de 28/12 estava na conversa que fechou em 29/12, e o radar só lê as abertas.
# B1365 = 0 volta ao de antes; contadores b1365_chat e b1365_fechada.
#
# uso: python3 gera_b1365.py --para /caminho/novo.js | --json | --json --publicar (o push PUBLICA: só com o OK da Stefany)
import json, pathlib, sys
aqui = pathlib.Path(__file__).resolve()
raiz = next(p for p in aqui.parents if (p / 'nuvem/worker.js').exists()); W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])
ASS = r'/AGENTE NUVEM|ENGENHEIRO \d/.test('
# 1) o radar da cobrança
h(r'''async function radar978(env, fone, fase) { try { if (!b978On(env)) return null; const o = await convDoId714(env, fone, ''), ag = Date.now(), T = m => Date.parse(m && m.createdAt) || 0, vis = new Set(); let best = null; for (const c of (o.todas || []).filter(x => x && x._id && !vis.has(String(x._id)) && vis.add(String(x._id))).slice(0, 4)) { const ms = await f2ConvZapPag(env, String(c._id), ag - 5 * 864e5); for (const m of ms || []) { if (!m || m.isRemoved || m.autor !== 'comentario' || ag - T(m) > 5 * 864e5 || !/AGENTE NUVEM|ENGENHEIRO \d/.test(f2TxtMsg(m))) continue; if (notaRadar978(f2TxtMsg(m), fase, diaCnt(T(m)) === diaCnt(ag), b979On(env)) && (!best || T(m) > best.t)) best = { t: T(m), tx: f2TxtMsg(m) }; } } return best; } catch (e) { return null; } }''',
r'''/* B1365 (Stefany 30/12/2026 15:36 "resolva", final 8979: desistiu por enquanto em 28/12, bloqueou o Atendimento 8 às 7h55 de 30/12 e a cobrança do desbloqueio saiu às 13h16, com duas notas "não mandar"): (1) a ordem "⛔ NUVEM: não mandar…" escrita pelos chats da Stefany ("🧑‍💻 CHAT …") vale igual à do agente; (2) a cobrança diária lê também as notas das conversas que já fecharam, e elas valem enquanto o cliente não escrever depois; (3) "não mandar mais nada" segura a cobrança, sem precisar dizer qual, e vale nos dias seguintes. B1365 = 0 desliga; contadores b1365_chat e b1365_fechada */
const b1365On = env => String((env && env.B1365) || '1') !== '0', CHAT1365 = /^\s*🧑‍💻\s*CHAT(?![A-Za-zÀ-ú])/;
const ass1365 = (env, x) => /AGENTE NUVEM|ENGENHEIRO \d/.test(String(x || '')) || (b1365On(env) && CHAT1365.test(String(x || '')));
function para1365(env, tx, mesmoDia) { if (!b1365On(env)) return false; for (const ln of String(tx || '').split('\n')) { const i = ln.search(/⛔\s*(?:NUVEM|ROB[ÔO])\b[^:\n]{0,24}:/i); if (i < 0) continue; for (const c of ln.slice(i).split(/;|\.\s+(?=[A-ZÀ-Ú"“])/)) { const m = /\bn[ãa]o\s+(?:mandar|enviar)\s+(?:mais\s+nada|nada\s+(?:mais|a\s+el[ea]|para\s+el[ea]))(?![a-zà-ú])([\s\S]*)$/i.exec(c); if (!m || /^\s+(?:d[eoa]s?|sobre)\s/i.test(m[1]) || /\bantes\s+d[aeo]|\bat[ée](?![a-zà-ú])|\benquanto\b/i.test(m[1]) || (/\bhoje\b/i.test(m[1]) && !mesmoDia)) continue; return true; } } return false; }
/* as conversas mais novas do telefone que não vieram na lista das abertas: as que a nuvem guarda e o histórico do contato */
async function fech1365(env, fone, vis) { try { const L = (await guard1266(env, fone)).map(x => x.id), b = L[0] || [...vis][0]; if (b) L.push(...(await hist1266(env, b))); return [...new Set(L)].filter(x => !vis.has(x)).sort((a, c) => t1266(c) - t1266(a)).slice(0, 3); } catch (e) { return []; } }
async function radar978(env, fone, fase) { try { if (!b978On(env)) return null; const o = await convDoId714(env, fone, ''), ag = Date.now(), T = m => Date.parse(m && m.createdAt) || 0, vis = new Set(), on = b1365On(env); let best = null, bf = null, tU = 0; const C = (o.todas || []).filter(x => x && x._id && !vis.has(String(x._id)) && vis.add(String(x._id))).slice(0, 4).map(c => [String(c._id), 0]); if (on) for (const id of await fech1365(env, fone, vis)) C.push([id, 1]); for (const [id, fe] of C) { const ms = await f2ConvZapPag(env, id, ag - 5 * 864e5); for (const m of ms || []) { if (on && m && !m.isRemoved && m.autor === 'usuario') tU = Math.max(tU, T(m)); const x = f2TxtMsg(m); if (!m || m.isRemoved || m.autor !== 'comentario' || ag - T(m) > 5 * 864e5 || !ass1365(env, x)) continue; const hj = diaCnt(T(m)) === diaCnt(ag); if (!(notaRadar978(x, fase, hj, b979On(env)) || para1365(env, x, hj))) continue; if (fe) { if (!bf || T(m) > bf.t) bf = { t: T(m), tx: x }; } else if (!best || T(m) > best.t) best = { t: T(m), tx: x }; } } if (bf && bf.t > tU && (!best || bf.t > best.t)) { best = bf; try { await cntMais(env, 'b1365_fechada'); } catch (e) {} } if (best && CHAT1365.test(best.tx)) { try { await cntMais(env, 'b1365_chat'); } catch (e) {} } return best; } catch (e) { return null; } }''')
# 2) "não mandar mais nada" vale nos dias seguintes
h('''if (diaCnt(o.t) === diaCnt(ag)) return true; const tx = tb ?''', '''if (diaCnt(o.t) === diaCnt(ag) || para1365(env, o.tx, false)) return true; const tx = tb ?''')
# 3) as réguas da anuência e da portabilidade também ouvem a nota dos chats
h(r'''if (/^\s*☁/.test(x) || !/AGENTE NUVEM|ENGENHEIRO \d/.test(x)) continue; const x7 = on7''', r'''if (/^\s*☁/.test(x) || !ass1365(env, x)) continue; const x7 = on7''')
h(r'''&& T(m) > Math.max(desde, t) && /AGENTE NUVEM|ENGENHEIRO \d/.test(f2TxtMsg(m)) && notaRegua1005(''', r'''&& T(m) > Math.max(desde, t) && ass1365(env, f2TxtMsg(m)) && notaRegua1005(''')
s = W.read_text(encoding='utf8')
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
n = s
for a, b in T: n = n.replace(a, b)
if '--para' in sys.argv: pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(n, encoding='utf8'); print('gerado', len(s), '→', len(n))
if '--json' in sys.argv:
    d = raiz / 'tools/deploy' / ('publicar' if '--publicar' in sys.argv else 'reserva') / 'b1365.json'; d.write_text(json.dumps(T, ensure_ascii=False), encoding='utf8'); print(d, len(T))
if '--aplica' in sys.argv: W.write_text(n, encoding='utf8')
