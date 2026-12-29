#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1224.json (--json --publicar) e aplica em nuvem/worker.js
# B1224 — A 01 J SÓ DEPOIS DE AVERBAR OU PAGAR; ENTRANTE COM SOBRA RECEBE A 01 T
#
# Stefany, 29/12/2026 11:25, com a foto de uma entrante que tinha acabado de assinar: "Não ficou legal colocar a 01 J no cliente que assinou. […] Ele vai
# continuar recebendo mensagem que ele já contratou […], vai ficar assediando um cara que está no prazo de aguardar." "A gente averbou ele, sobrou margem,
# pagou, sobrou margem, deixa 01 J." 11:26: "controlar separado o entrante […] não pegou tudo, pode pegar mais, alguma coisa assim."
#
# Aprovado que espera desbloqueio ou anuência: só a 01 D. Entrante com sobra de R$ 40 ou mais: 01 T Entrante pode pegar mais, e sai a 01 J. Averbou ou pagou:
# 01 J (ou 01 K), e sai a 01 T. Quem recebeu a 01 J na aprovação é conferido no banco, até 6 a cada 10 minutos, e corrigido.
# B1224 = 0 desliga. Contadores: b1224_t, b1224_espera, b1224_tirou.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('/* avalia e põe a etiqueta. volta = quantas vezes já tentou */\n',
  '/* B1224 A 01 J SÓ DEPOIS DE AVERBAR OU PAGAR; ENTRANTE COM SOBRA = 01 T (Stefany 29/12/2026 11:25, foto de uma entrante que tinha acabado de assinar: "não ficou legal colocar a 01 J no cliente que assinou… vai ficar assediando um cara que está no prazo de aguardar… a gente averbou ele, sobrou margem, pagou, sobrou margem, deixa 01 J" · 11:26 "controlar separado o entrante… não pegou tudo, pode pegar mais"). Aprovado que espera desbloqueio ou anuência → só a 01 D; a sobra se avalia quando averbar. Entrante (benefício com menos de 90 dias) com sobra → 01 T e sai a 01 J. Averbou ou pagou → 01 J e sai a 01 T. Quem já tinha recebido na aprovação é conferido no banco, até 6 por volta, e corrigido. B1224 = 0 desliga; contadores b1224_t, b1224_espera, b1224_tirou */\nconst F2_ET_T = \'6b33c370e81f83f11a2a1c9c\', b1224On = env => String((env && env.B1224) || \'1\') !== \'0\';\nconst AVB1224 = /CONFIRMA[CÇ][AÃ]O\\s+DE\\s+AVERBA[CÇ][AÃ]O|\\bAVERBAD[OA]S?\\b|AVERBA[CÇ][AÃ]O\\s+(?:CONCLU|EFETUAD|CONFIRMAD)|\\bINTEGRAD[OA]\\b|CONTRATO\\s+PAGO|TRANSFER[EÊ]NCIA\\s+CONFIRMADA|^\\s*PAG[OA]\\b/i, FALTA1224 = /ANU[EÊ]NCIA|DESBLOQ|BLOQUEAD|N[ÃA]O\\s+(?:FOI\\s+)?(?:AVERB|INTEGR)/i, ENTR1224 = /ENTRANTE|DESBLOQ\\W*ENTR|BLOQUEAD[OA]\\s+(?:DURANTE|NA)\\s+(?:O\\s+PROCESSO\\s+DE\\s+)?CONCESS/i;\n/* em que ponto a proposta está: \'averbou\' (ou pagou) · \'entrante\' · \'espera\' */\nfunction ponto1224(d, tx) { const D = d || {}, s = [tx, (D.bank_reference || {}).bank_status_description].filter(Boolean).map(String); if (String(D.stage || \'\') === \'paid\' || s.some(x => AVB1224.test(x) && !FALTA1224.test(x) && !ENTR1224.test(x))) return \'averbou\'; const dd = Date.parse(String((D.benefit || {}).benefit_dispatch_date || \'\').slice(0, 10) + \'T12:00:00Z\') || 0; return s.some(x => ENTR1224.test(x)) || (dd && Date.now() - dd < 90 * 864e5) ? \'entrante\' : \'espera\'; }\n/* a sobra de qualquer proposta: a do empréstimo novo pela B1201; a das outras pela simulação da nuvem. null = não sei */\nasync function sob1224(env, f9, d) { const P = await f2Pega(env, f9); if (novo1201(d)) { const S = await sobra1201(env, f9, d, P); return S ? S.sob : null; } const mg = f2Num(P && P.marg), pc = +((d.proposal || {}).installment_amount) || f2Num(P && (P.parcReal || P.parc)); return mg > 0 && pc > 0 ? Math.round((mg - pc) * 100) / 100 : null; }\nconst nota1224 = async (env, f9, tx) => { try { const c = await nvConv(env, f9); if (c && c._id && !c.isFechado) await nvNota(env, { sid: String(c.sessionId || \'\'), conv: String(c._id), fone: f9, fEnvio: f9 }, tx); } catch (e) {} };\nasync function entra1224(env, f9, d, quando) { const k = \'etqt_\' + d.id, ag = Date.now(); if (await env.DB.prepare(\'SELECT v FROM kv WHERE k = ?1\').bind(k).first()) return \'\'; let s = null; try { s = await sob1224(env, f9, d); } catch (e) {} if (s === null) return \'\'; const T9 = s >= 40, r = await zrApi(env, \'/api/vincular_etiquetas\', { chatId: f9, labels_to_add: T9 ? [F2_ET_D, F2_ET_T] : [F2_ET_D, F2_ET_K], labels_to_remove: [F2_ET_J] }, { fone: f9, fEnvio: f9 }); if (r !== \'ok\') return \'\'; await env.DB.prepare(\'INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)\').bind(k, (T9 ? \'T|\' : \'K|\') + s, ag + 120 * 864e5).run(); if (T9) await cntMais(env, \'b1224_t\'); const tx = T9 ? \'01 D + 01 T, entrante que ainda pode pegar mais (sobra R$ \' + brl2(s) + \' de parcela)\' : \'01 D + 01 K (entrante, sem sobra de margem)\'; await nota1224(env, f9, \'ETIQUETA NA \' + quando + \': \' + tx + \'. A 01 J só entra quando averbar ou pagar.\'); await log(env, \'f2\', f9.slice(-4) + \' \' + quando + \' → \' + tx + \' (B1224)\'); return tx; }\n/* quem recebeu a 01 J na aprovação, antes desta regra: confere no banco, até 6 por volta */\nasync function acerta1224(env) { if (!b1224On(env)) return 0; const ag = Date.now(); let n = 0; for (const r of ((await env.DB.prepare("SELECT k, v FROM kv WHERE k >= \'etqj_\' AND k < \'etqj`\' AND exp > ?1 AND NOT EXISTS (SELECT 1 FROM kv q WHERE q.k = \'etqv_\' || substr(kv.k, 6)) LIMIT 6").bind(ag).all()).results) || []) { const id = r.k.slice(5), visto = () => env.DB.prepare(\'INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)\').bind(\'etqv_\' + id, String(ag), ag + 70 * 864e5).run(); try { const x = await ncReq2(env, \'GET\', \'/proposals/\' + id), d = (x && x.data) || x || {}; if (!d.id) { await visto(); continue; } const pt = d.stage === \'canceled\' ? \'\' : ponto1224(d, \'\'); if (!pt || pt === \'averbou\' || /^K\\|/.test(String(r.v))) { await visto(); continue; } const ph = ((d.customer || {}).phones || [])[0], f9 = ph ? f13(\'55\' + String(ph.area_code || \'\') + String(ph.number || \'\')) : \'\'; if (!/^55\\d{10,11}$/.test(f9)) { await visto(); continue; } const s = /^J\\|/.test(String(r.v)) ? +String(r.v).split(\'|\')[1] : await sob1224(env, f9, d); await env.DB.prepare(\'DELETE FROM kv WHERE k = ?1\').bind(r.k).run();   /* volta a ser avaliada quando averbar */ await visto(); if (!(s >= 40)) continue; n++; if (pt === \'entrante\') { await entra1224(env, f9, d, \'CONFERÊNCIA\'); await cntMais(env, \'b1224_tirou\'); continue; } const z = await zrApi(env, \'/api/vincular_etiquetas\', { chatId: f9, labels_to_add: [F2_ET_D], labels_to_remove: [F2_ET_J] }, { fone: f9, fEnvio: f9 }); if (z === \'ok\') { await cntMais(env, \'b1224_tirou\'); await nota1224(env, f9, \'ETIQUETA: tirei a 01 J. A proposta ainda não averbou; ela volta quando averbar ou pagar, se sobrar margem.\'); await log(env, \'f2\', f9.slice(-4) + \' CONFERÊNCIA → saiu a 01 J, a proposta ainda espera o cliente (B1224)\'); } } catch (e) { break; } } return n; }\n/* avalia e põe a etiqueta. volta = quantas vezes já tentou */\n')
h("const J = S.sob >= 40, r = await zrApi(env, '/api/vincular_etiquetas', { chatId: f9, labels_to_add: [F2_ET_D, J ? F2_ET_J : F2_ET_K], labels_to_remove: J ? [F2_ET_K] : [] }",
  "const J = S.sob >= 40, r = await zrApi(env, '/api/vincular_etiquetas', { chatId: f9, labels_to_add: [F2_ET_D, J ? F2_ET_J : F2_ET_K], labels_to_remove: (J ? [F2_ET_K] : []).concat(b1224On(env) ? [F2_ET_T] : []) }")
h("async function etqSobra(env, f9, d, quando) { try { if (String(env.F2_EXTRA || '1') === '0') return '';",
  "async function etqSobra(env, f9, d, quando, tx24) { try { if (String(env.F2_EXTRA || '1') === '0') return ''; if (b1224On(env)) { const pt = ponto1224(d, tx24); if (pt === 'entrante') return await entra1224(env, f9, d, quando); if (pt === 'espera') { await cntMais(env, 'b1224_espera'); return ''; } }   /* B1224 */")
h('labels_to_add: [F2_ET_D, et], labels_to_remove: [] }, quem);',
  'labels_to_add: [F2_ET_D, et], labels_to_remove: b1224On(env) ? [F2_ET_T] : [] }, quem);')
h('labels_to_add: etJK ? [F2_ET_D, etJK] : [F2_ET_D], labels_to_remove: [] }, P);',
  'labels_to_add: etJK ? [F2_ET_D, etJK] : [F2_ET_D], labels_to_remove: b1224On(env) ? [F2_ET_T] : [] }, P);')
h("{ try { await etqSobra(env, f9, d, 'APROVAÇÃO'); } catch (e) {} }   /* B1201: bloqueado",
  "{ try { await etqSobra(env, f9, d, 'APROVAÇÃO', top.tx); } catch (e) {} }   /* B1201: bloqueado")
h("try { await etqSobra(env, f9, d, 'APROVAÇÃO/PAGO ' + bn); } catch (e) {}",
  "try { await etqSobra(env, f9, d, 'APROVAÇÃO/PAGO ' + bn, 'PAGO'); } catch (e) {}")
h("|| Math.floor(ag / 60000) % 10 !== 7) return 0; let n = 0;\n  if (h >= 20) { const kd = 'b1201_dia'",
  "|| Math.floor(ag / 60000) % 10 !== 7) return 0; let n = 0; try { await acerta1224(env); } catch (e24) {}   /* B1224 */\n  if (h >= 20) { const kd = 'b1201_dia'")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1224_tirou' not in s, 'o worker já tem a B1224: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1224.json' if '--publicar' in sys.argv else 'hunks-b1224.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
