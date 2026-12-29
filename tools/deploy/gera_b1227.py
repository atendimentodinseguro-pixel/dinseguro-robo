#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1227.json (--json --publicar) e aplica em nuvem/worker.js
# B1227 — QUEM PRECISA DESBLOQUEAR OU FAZER A ANUÊNCIA É COBRADO TODO DIA, SEM FURO
#
# Stefany, 29/12/2026 08:36: "isso é diário. Quem precisa fazer anuência tem que cobrar diário. Quem precisa fazer o desbloqueio também… senão a gente perde
# aí o saldo da portabilidade"; 11:56: "muita gente nessas fases… tava cobrando certinho o pessoal diariamente, né, portabilidade, novo e tal".
#
# Conferido às 12h, proposta por proposta: a anuência estava certa; no desbloqueio, 12 clientes (R$ 158 mil) sem cobrança. Os furos e o que muda:
# (1) "bloqueado na concessão" ou "entrante" nos retornos antigos travava também quem já passou dos 90 dias: o entrante que completou o prazo nunca era
#     cobrado. Agora a trava só vale com menos de 91 dias (111 na FACTA) ou sem a data de concessão.
# (2) a marca "situação mudou" valia o dia inteiro; agora 2 horas, com o motivo escrito (o dia todo só quando a proposta saiu, é benefício novo, TBM ou o
#     INSS já respondeu sem bloqueio).
# (3) proposta sem mudança no New Corban há mais de 35 dias saía da lista e a fase guardada vencia em 20 dias: agora é lida uma a uma, até 6 por volta.
# (4) a nota do agente "não mandar de novo" valia 5 dias; agora só no dia dela, menos golpe, cancelamento, conta errada, TBM, pendência com a Stefany ou
#     retorno marcado para hoje ou depois.
# (5) C6 e FACTA sem nenhum retorno há mais de 10 dias (o C6 cancela com 10 dias sem atuação): não cobra o cliente; uma linha para o engenheiro conferir.
# B1227 = 0 desliga. Contadores: b1227_conc, b1227_volta, b1227_lista, b1227_nota, b1227_parada.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('function desbWaPode(d9, R9, ag) { d9 = d9 || {};',
  '/* B1227 COBRANÇA DIÁRIA SEM FURO (Stefany 29/12/2026 08:36 "isso é diário. Quem precisa fazer anuência tem que cobrar diário. Quem precisa fazer o desbloqueio também… senão a gente perde aí o saldo da portabilidade" · 11:56 "tava cobrando certinho o pessoal diariamente, né?"). Conferido às 12h: 12 clientes (R$ 158 mil) na fase do desbloqueio sem cobrança. (1) "bloqueado na concessão" ou "entrante" num retorno antigo travava quem já passou dos 90 dias; (2) a marca "situação mudou" valia o dia inteiro; (3) proposta sem mudança no New Corban há mais de 35 dias saía da lista, e a fase guardada vencia em 20 dias; (4) a nota do agente "não mandar de novo" valia 5 dias. B1227 = 0 desliga; contadores b1227_conc, b1227_volta, b1227_lista, b1227_nota */\nconst b1227On = env => String((env && env.B1227) || \'1\') !== \'0\', CONC1227 = /BLOQUEAD[OA]\\s+(?:NA|DURANTE)\\s+(?:O\\s+PROCESSO\\s+DE\\s+)?CONCESS/i;\n/* o benefício já passou do prazo do entrante? sem a data de concessão = não sei = como era */\nfunction velho1227(env, d, p, ag) { try { if (!b1227On(env)) return false; const t = Date.parse(String(ben1055(env, d).benefit_dispatch_date || (((p || {}).benefit) || {}).benefit_dispatch_date || \'\').slice(0, 10) + \'T12:00:00-03:00\') || 0; return t > 0 && (ag || Date.now()) - t >= (/facta/i.test(String(((((p || d || {}).proposal || {}).bank) || {}).name || \'\')) ? 111 : 91) * 864e5; } catch (e) { return false; } }\n/* C6 e FACTA tentam averbar toda noite e deixam registro; o C6 cancela com 10 dias sem atuação. Sem nenhum retorno há mais de 10 dias = pode ter vencido: não cobra o cliente por proposta que talvez não exista; fica para conferir no banco e refazer */\nfunction parada1227(env, p, R9, ag) { try { if (!b1227On(env) || !/\\bC6\\b|facta/i.test(String(((((p || {}).proposal || {}).bank) || {}).name || \'\'))) return \'\'; const t = Math.max(0, ...(R9 || []).map(r => +(r && r.t) || 0)), n = t ? Math.floor((ag - t) / 864e5) : 0; return n > 10 ? \'sem nenhum movimento no banco desde \' + diaCnt(t).split(\'-\').reverse().slice(0, 2).join(\'/\') + \' (\' + n + \' dias): pode ter vencido\' : \'\'; } catch (e) { return \'\'; } }\n/* a nota do agente ainda segura a cobrança de hoje? no dia dela, sempre; depois, só com motivo forte ou retorno marcado para hoje ou depois */\nconst FORTE1227 = /golpe|fraude|cancel|desist|n[ãa]o\\s+quer\\b|\\bTBM\\b|troca\\s+de\\s+banco\\s+d[oe]\\s+benef|transfer[êe]ncia\\s+d[oe]\\s+benef|conta\\s+errada|(?:trocar|alterar|ajustar|corrigir)\\s+a\\s+conta|STEFANY:\\s*PENDENTE|jur[íi]dic|judicial|advogad|procon|falec|[óo]bito|sem\\s+margem|margem\\s+frustrada/i;\nfunction segura1227(env, o, ag) { if (!b1227On(env) || !o || !o.t || !o.tx) return true; if (diaCnt(o.t) === diaCnt(ag)) return true; const tx = String(o.tx); if (FORTE1227.test(tx)) return true; const m = /RETORNO\\s+(?:COMBINADO|MARCADO)\\s*:?\\s*(?:para\\s+)?(\\d{1,2})\\/(\\d{1,2})/i.exec(tx); if (!m) return false; const h = new Date(ag - 3 * 3600000), alvo = Date.UTC(h.getUTCFullYear() + (+m[2] < 3 && h.getUTCMonth() > 9 ? 1 : 0), +m[2] - 1, +m[1]); return alvo >= Date.UTC(h.getUTCFullYear(), h.getUTCMonth(), h.getUTCDate()); }\n/* as que pedem desbloqueio ou anuência e não vieram na lista (sem mudança há mais de 35 dias), e as de fase vencida: lê uma a uma, até 6 por volta */\nasync function fora1227(env, L, ag, dia, kq, kp) { if (!b1227On(env)) return 0; let n = 0; try { const T = new Map(L.map(p => [String(p.id), p])), E = ((await env.DB.prepare("SELECT k, v, exp FROM kv WHERE k LIKE \'evo\\\\_%\' ESCAPE \'\\\\\' AND (v LIKE \'desbloqueio|%\' OR v LIKE \'anuencia|%\') LIMIT 400").all()).results) || []; for (const y of E) { const id = String(y.k).slice(4); if (!/^\\d+$/.test(id)) continue; const viva = +y.exp > ag; if (T.has(id)) { if (!viva) await kp(y.k, String(y.v), 20 * 864e5); continue; } if ((L.pg1227 || new Set()).has(id)) continue; const m = await kq(\'anuwa_\' + id + \'_\' + dia + (/^desb/.test(String(y.v)) ? \'_d\' : \'_a\')); if ((m && m !== \'situação mudou\') || (await kq(\'x1227_\' + id))) continue; if (n >= 6) break; n++; let d = null; try { const r = await ncReq2(env, \'GET\', \'/proposals/\' + id); d = (r && r.data) || r; } catch (e) { if (+(e && e.status) === 404) await kp(\'x1227_\' + id, \'não existe\', 5 * 864e5); else break; continue; } if (!d || !d.id) continue; if (d.stage === \'in_progress\' || d.stage === \'awaiting_formalization\') { await kp(y.k, String(y.v), 20 * 864e5); L.push(d); try { await cntMais(env, \'b1227_lista\'); } catch (e) {} } else { await kp(\'x1227_\' + id, String(d.stage || \'?\'), 5 * 864e5); } } } catch (e) {} return n; }\nfunction desbWaPode(d9, R9, ag, e27) { d9 = d9 || {};')
h("const tx = (R9 || []).map(r => String((r && r.tx) || '')); const ruim = tx.find(t => /ENTRANTE|CONCESS[AÃ]O|TRANSFER[EÊ]NCIA\\s+DE\\s+BENEF/i.test(t));",
  "const v27 = !!e27 && b1227On(e27) && ddb > 0; const tx = (R9 || []).map(r => String((r && r.tx) || '')); const ruim = tx.find(t => (v27 ? /TRANSFER[EÊ]NCIA\\s+DE\\s+BENEF/i : /ENTRANTE|CONCESS[AÃ]O|TRANSFER[EÊ]NCIA\\s+DE\\s+BENEF/i).test(t));   /* B1227: aqui o prazo do entrante já passou */")
h("AG\\w*\\.?\\s+DESBLOQ|BENEF[IÍ]CIO\\s+BLOQUEADO\\s*($|[-–|]|\\s+-)/i.test(ult)) return 'o retorno do banco",
  "AG\\w*\\.?\\s+DESBLOQ|BENEF[IÍ]CIO\\s+BLOQUEADO\\s*($|[-–|]|\\s+-)/i.test(ult) && !(v27 && CONC1227.test(ult))) return 'o retorno do banco")
h("if (B757_RE.test(ult) && !/ENTRANTE|CONCESS[AÃ]O|TRANSFER[EÊ]NCIA\\s+DE\\s+BENEF/i.test(tx.join(' | '))) return ''; } return desbWaPode(d9, R9, ag); }",
  "if (B757_RE.test(ult) && !(velho1227(env, d9, d9, ag) ? /TRANSFER[EÊ]NCIA\\s+DE\\s+BENEF/i : /ENTRANTE|CONCESS[AÃ]O|TRANSFER[EÊ]NCIA\\s+DE\\s+BENEF/i).test(tx.join(' | '))) return ''; } return desbWaPode(d9, R9, ag, env); }")
h("else if (fase === 'desbloqueio' && /CONCESS/i.test(diz9.tx)) sit9 = 'benefício bloqueado NA CONCESSÃO",
  "else if (fase === 'desbloqueio' && /CONCESS/i.test(diz9.tx) && !(velho1227(env, (det && det.data) || det || {}, p, ag) && ((await cntMais(env, 'b1227_conc').catch(() => 0)), true))) sit9 = 'benefício bloqueado NA CONCESSÃO")
h("sit9 = desbWaPode757(env, (det && det.data) || det || {}, R9, ag);   /* B757 */ if (!sit9 && fase === 'desbloqueio' && b934On(env)",
  "sit9 = desbWaPode757(env, (det && det.data) || det || {}, R9, ag);   /* B757 */ if (!sit9 && fase === 'desbloqueio') { const pr27 = parada1227(env, p, R9, ag); if (pr27) { sit9 = pr27; try { await cntMais(env, 'b1227_parada'); if (!(await kq('p1227_' + p.id))) { await kp('p1227_' + p.id, String(ag), 60 * 864e5); await log(env, 'erro', f9.slice(-4) + ' B1227 PENDENTE para o engenheiro: proposta ' + String((p.bank_reference || {}).proposal_number || p.id) + ' na fase do desbloqueio, ' + pr27 + '. Conferir no banco; venceu → o agente oferece refazer.'); } } catch (e) {} } }   /* B1227 */ if (!sit9 && fase === 'desbloqueio' && b934On(env)")
h('if ((await kq(k9v)) || (await kq(k9v + s905)) || (!b905 && (await kq(k9v + o905)))) continue;',
  "{ const m27 = [await kq(k9v), await kq(k9v + s905), b905 ? '' : await kq(k9v + o905)].filter(Boolean); if (m27.some(x => !(b1227On(env) && x === 'situação mudou'))) continue; if (m27.length) { try { await cntMais(env, 'b1227_volta'); } catch (e) {} } }   /* B1227: a marca antiga, sem o motivo, é olhada de novo */")
h("if (sit9) { await kp(k9, 'situação mudou', 864e5);",
  "if (sit9) { await kp(k9, b1227On(env) ? 'situação mudou: ' + sit9.slice(0, 160) : 'situação mudou', b1227On(env) && !/em andamento|benef[íi]cio novo|ENTRANTE|TBM|transfer[êe]ncia|SEM BLOQUEIO|j[áa] confirmou|sem nenhum movimento/i.test(sit9) ? 2 * 3600000 : 864e5);")
h("await corte876(env, 'radar do desbloqueio/anuência', cur, pg);   /* B876 */",
  "await corte876(env, 'radar do desbloqueio/anuência', cur, pg);   /* B876 */ await fora1227(env, L, ag, diaCnt(ag), kq, kp);   /* B1227 */")
h('(!best || T(m) > best.t)) best = { t: T(m) }; } } return best; } catch (e) { return null; } }\nconst b950On',
  '(!best || T(m) > best.t)) best = { t: T(m), tx: f2TxtMsg(m) }; } } return best; } catch (e) { return null; } }\nconst b950On')
h("{ const o978 = (await radar978(env, f9, fase)) || (fase === 'anuencia' ? await liga1179(env, f9) : null) /* B1179 */; if (o978) {",
  "{ let o978 = await radar978(env, f9, fase); if (o978 && !segura1227(env, o978, ag)) { try { await cntMais(env, 'b1227_nota'); } catch (e) {} o978 = null; }   /* B1227 */ o978 = o978 || (fase === 'anuencia' ? await liga1179(env, f9) : null) /* B1179 */; if (o978) {")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1227_lista' not in s, 'o worker já tem a B1227: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1227.json' if '--publicar' in sys.argv else 'hunks-b1227.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
