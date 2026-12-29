#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1195.json (ou publicar/b1195.json com --publicar) e aplica em nuvem/worker.js
# B1195 — A ANUÊNCIA SAI NA HORA EM QUE O BANCO PEDE, A QUALQUER HORA
#
# Stefany, 29/12/2026 08:18: "a anuência tem que sair na hora que precisar independente do horário". Caso do dia: o C6 averbou às 6h04 e pediu a
# anuência às 6h35; a nuvem só mandava anuência das 8h às 21h, então nada saiu, e a tentativa seguinte pelo WhatsApp Web era às 9h. Pior: às 7h32
# o robô mandou a mensagem de DESBLOQUEIO, que estava na fila desde as 6h e já não valia.
#
# O que faz: (1) a evolução das propostas roda também das 21h às 8h, no mesmo ritmo do dia, e nesse horário só trata a anuência: aviso de pago, desbloqueio,
# documento, conta e chamada do agente continuam esperando as 8h; (2) a mensagem do WhatsApp Web da anuência entra na fila a qualquer hora;
# (3) quando o banco pede a anuência, a mensagem de desbloqueio da MESMA proposta que ainda não saiu do WhatsApp Web é tirada da fila.
# O lembrete dos dias seguintes continua das 9h às 19h. B1195 = 0 desliga. Contadores: b1195_hora (anuência tratada fora das 8h às 21h), b1195_tirou.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
H = []
def h(a, b): H.append((a, b))

h("const EVO_NOVO_RE = /BLOQUEADO\\s+DURANTE\\s+O\\s+PROCESSO\\s+DE\\s+CONCESS/i; async function f2Evolucao(env) {",
  "/* B1195 (Stefany 29/12 08:18 'a anuência tem que sair na hora que precisar independente do horário'): das 21h às 8h a evolução também roda, só para a anuência; o resto espera as 8h, como sempre. A mensagem de desbloqueio da mesma proposta que ainda não saiu do WhatsApp Web deixa de valer quando o banco pede a anuência. B1195 = 0 desliga */\n"
  "const b1195On = env => String((env && env.B1195) || '1') !== '0';\n"
  "async function tiraDesb1195(env, id, num) { try { const n = String(id || ''); if (!b1195On(env) || !env.DB || !/^\\d+$/.test(n)) return 0; const velha = x => !!x && !x.ok && (String(x.h || '').startsWith('DESBWA_' + n + '_') || String(x.h || '') === 'D91X_' + n); if (!(await avWebLe(env, 'wa_ord')).some(velha)) return 0; if (!(await waOrd976(env, [], velha))) return 0; try { await cntMais(env, 'b1195_tirou'); } catch (e) {} await log(env, 'f2', 'EVOLUÇÃO ' + String(num || n) + ': o banco já averbou e pede a anuência → tirei da fila do WhatsApp Web a mensagem de desbloqueio que ainda não tinha saído (B1195)'); return 1; } catch (e) { return 0; } }\n"
  "const EVO_NOVO_RE = /BLOQUEADO\\s+DURANTE\\s+O\\s+PROCESSO\\s+DE\\s+CONCESS/i; async function f2Evolucao(env) {")
h("!agenteApiOn(env)) return 0; const ag = Date.now(); const h = horaBR(); if (h < 8 || h >= 21) return 0; const kq = async k => { try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind(k).first(); return r ? String(r.v) : ''; } catch (e) { return ''; } };",
  "!agenteApiOn(env)) return 0; const ag = Date.now(); const h = horaBR(), nt95 = h < 8 || h >= 21; if (nt95 && !b1195On(env)) return 0; const kq = async k => { try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind(k).first(); return r ? String(r.v) : ''; } catch (e) { return ''; } };")
h("try { await posFim908(env, L, ag); } catch (e908) {}   /* B908: recusa depois da assinatura com o pedido encerrado */",
  "if (!nt95) { try { await posFim908(env, L, ag); } catch (e908) {} }   /* B908: recusa depois da assinatura com o pedido encerrado */")
h("await env.FILA.sendBatch(lote.slice(q, q + 100).map(id => ({ body: { t: 'evo', id } })));",
  "await env.FILA.sendBatch(lote.slice(q, q + 100).map(id => ({ body: nt95 ? { t: 'evo', id, nt: 1 } : { t: 'evo', id } })));")
h("try { n += await evoUm(env, id); } catch (e) {} } return n; }", "try { n += await evoUm(env, id, nt95); } catch (e) {} } return n; }")
h("else if (b.t === 'evo') await evoUm(env, b.id);", "else if (b.t === 'evo') await evoUm(env, b.id, b.nt);")
h("async function evoUm(env, id) { ENV892 = env;", "async function evoUm(env, id, nt95) { ENV892 = env;")
h("try { await capiCampAss(env, id, d); } catch (e51) {}   /* B651 */ if (String(d.stage || 'in_progress') === 'paid') return await pagoAviso(env, id, d); const br = d.bank_reference || {}; try { await bm01D(env, id, d); } catch (e) {} const R = [];",
  "if (!nt95) { try { await capiCampAss(env, id, d); } catch (e51) {} }   /* B651 */ if (String(d.stage || 'in_progress') === 'paid') return nt95 ? 0 : await pagoAviso(env, id, d); const br = d.bank_reference || {}; if (!nt95) { try { await bm01D(env, id, d); } catch (e) {} } const R = [];")
h("try { if (await portCipDup(env, id, d, R)) return 1; } catch (e) {}   /* B597 */ if (tiraCred925(env, d, R))",
  "if (!nt95) { try { if (await portCipDup(env, id, d, R)) return 1; } catch (e) {} }   /* B597 */ if (tiraCred925(env, d, R))")
h("if ((/FACTA/i.test(String(((d.proposal || {}).bank || {}).name || '')) || String(env.PAGO_TODOS || '1') !== '0') && /CONTRATO PAGO|TRANSFER[EÊ]NCIA CONFIRMADA|INTEGRAD|^\\s*PAGO\\s*$/i.test(top.tx)) { const rP = await pagoAviso(env, id, d);",
  "if (!nt95 && (/FACTA/i.test(String(((d.proposal || {}).bank || {}).name || '')) || String(env.PAGO_TODOS || '1') !== '0') && /CONTRATO PAGO|TRANSFER[EÊ]NCIA CONFIRMADA|INTEGRAD|^\\s*PAGO\\s*$/i.test(top.tx)) { const rP = await pagoAviso(env, id, d);")
h("(evoTbm892(env, f0892, top, R) || f0892);   /* B892: bloqueio por TBM não é desbloqueio do cliente */ if (f && f[0] === 'aprovado' && flip755(env, R, top))",
  "(evoTbm892(env, f0892, top, R) || f0892);   /* B892: bloqueio por TBM não é desbloqueio do cliente */ if (nt95 && !(f && f[0] === 'anuencia')) return 0;   /* B1195: fora das 8h às 21h só a anuência; o resto fica novo para as 8h */ if (f && f[0] === 'aprovado' && flip755(env, R, top))")
h("if (anuNova) await kp('anuauto2_' + id, String(ag), 20 * 86400000); if (ant === chave && !anuNova) return 0;",
  "if (anuNova) await kp('anuauto2_' + id, String(ag), 20 * 86400000); if (f && f[0] === 'anuencia' && (anuNova || ant !== chave)) { await tiraDesb1195(env, id, br.proposal_number); const h95 = horaBR(); if (h95 < 8 || h95 >= 21) { try { await cntMais(env, 'b1195_hora'); } catch (e) {} } }   /* B1195 */ if (ant === chave && !anuNova) return 0;")
h("const ag = +o.ag || Date.now(); const hh = horaBR(); if (hh < 8 || hh >= 21) return ''; const d = o.d || {}; const st = String(d.stage || '');",
  "const ag = +o.ag || Date.now(); const hh = horaBR(); if ((hh < 8 || hh >= 21) && !b1195On(env)) return ''; /* B1195 */ const d = o.d || {}; const st = String(d.stage || '');")

T = [[a, b] for a, b in H]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1195On' not in s, 'o worker já tem a B1195 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1195.json' if '--publicar' in sys.argv else 'hunks-b1195.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
