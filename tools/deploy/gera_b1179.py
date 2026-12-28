#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1179.json (ou publicar/b1179.json com --publicar) e aplica em nuvem/worker.js
# B1179 — FACTA: O PEDIDO DA TROCA ENTROU NO INSS → AVISAR O CLIENTE PARA CONFIRMAR NO MEU INSS
#
# De onde veio (28/12/2026, auditoria do número do contrato): a FACTA escreve "120 - AGUARDA RETORNO CIP - SF - Solicitação de autorização de portabilidade
# incluída com sucesso". É a hora em que o pedido aparece no Meu INSS do cliente. A nuvem não conhecia essa frase (ela não tem a palavra "anuência").
# Até 27/12 o passo a passo saía antes, no "284 - ENVIAR PEDIDO DE ANUÊNCIA" (cedo demais: o cliente abria e não achava nada). A B1137, de 28/12, parou esse
# envio adiantado contando que "o pedido de verdade chama como fase nova", mas ele não chamava: 4 clientes ficaram esperando sem saber.
#
# O que faz: essa frase passa a ser a fase da anuência. O cliente recebe a mensagem padrão da troca com o vídeo (B1148), a cobrança diária segue até ele
# confirmar ("Autorização/anuência de portabilidade realizada pelo cliente", B956) e o card vai para "Falta anuência". Mensagem de anuência mandada antes de
# o pedido existir não conta como já mandada. Nota do agente pedindo para não mandar nada até a ligação → espera (até 36 h).
# B1179 = 0 desliga. Contadores: b1179_fase, b1179_liga.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

T = [
  ["const AINDA1137 = /ENVIAR", "/* B1179 (28/12/2026): a frase da FACTA de quando o pedido da troca entrou no INSS. B1179 = 0 desliga */ const INC1179 = /AUTORIZA[CÇ][AÃ]O\\s+DE\\s+PORTABILIDADE\\s+INCLU[IÍ]DA\\s+COM\\s+SUCESSO/i, NEUT1179 = /^\\s*(?:120\\s*-\\s*)?AGUARDA\\s+RETORNO\\s+CIP(?:\\s*-\\s*SF)?\\s*$/i, b1179On = () => String((((typeof ENV892 === 'undefined' ? null : ENV892) || {}).B1179) || '1') !== '0', inc1179 = tx => b1179On() && INC1179.test(String(tx || '')); const AINDA1137 = /ENVIAR"],
  ["if (anuFeita956(s)) return null;   /* B956 */", "if (anuFeita956(s)) return null;   /* B956 */ if (inc1179(s)) return EVO_FASES.find(f => f[0] === 'anuencia') || null;   /* B1179 */"],
  # o card: falta a confirmação do cliente
  ["  if (String((((typeof ENV892 === 'undefined' ? null : ENV892) || {}).B1140) || '1') !== '0' && AINDA1137.test(s)) return 'envio';", "  if (inc1179(s)) return 'anu';   /* B1179 */\n  if (String((((typeof ENV892 === 'undefined' ? null : ENV892) || {}).B1140) || '1') !== '0' && AINDA1137.test(s)) return 'envio';"],
  # o status da mesma hora ("120 - AGUARDA RETORNO CIP - SF") vem antes da frase na linha do tempo e não diz se falta o cliente
  ["/* uma troca (registro da régua) + a linha do tempo dela (mais nova primeiro: [{ de, tx }]) → a coluna; '' = não entra no funil */", "/* B1179: o último aviso que diz alguma coisa é o pedido incluído no INSS, sem a confirmação do cliente depois dele? (mais nova primeiro) */\nfunction falta1179(lt) { const L = (lt || []).slice(0, 8).map(l => String((l && l.tx) || l || '')), i = L.findIndex(x => inc1179(x) || anuFeita956(x)); return i >= 0 && inc1179(L[i]) && L.slice(0, i).every(x => NEUT1179.test(x) || /^(?:analise)?$/.test(pfLinha(x))); }\n/* uma troca (registro da régua) + a linha do tempo dela (mais nova primeiro: [{ de, tx }]) → a coluna; '' = não entra no funil */"],
  ["let kPort = ''; for (const l of (lt || []).slice(0, 8)) {", "let kPort = falta1179(lt) ? 'anu' : ''; /* B1179 */ if (!kPort) for (const l of (lt || []).slice(0, 8)) {"],
  # a conferência diária dos avisos (B1126): falta mesmo o cliente
  ["function conf1126Fase(R, ag, lt, c893) { const k = pfFase(R, ag, lt, c893); if (k !== 'anu') return k;", "function conf1126Fase(R, ag, lt, c893) { const k = pfFase(R, ag, lt, c893); if (k !== 'anu' || falta1179(lt)) return k;   /* B1179 */"],
  # a nota do agente que pede para esperar a ligação
  ["async function evoUm(env, id) {", "const LIGA1179 = /⛔\\s*(?:NUVEM|ROB[ÔO])\\b[^\\n]*\\bn[ãa]o\\s+mandar\\b[^\\n.]*\\bat[ée]\\s+a\\s+liga[çc][ãa]o/i;\n/* B1179: a nota mais nova do agente (até 36 h) pede para não mandar nada até a ligação? */\nasync function liga1179(env, fone) { try { if (String((env && env.B1179) || '1') === '0' || !/^55\\d{10,11}$/.test(String(fone || ''))) return null; const o = await convDoId714(env, fone, ''), ag = Date.now(), T = m => Date.parse(m && m.createdAt) || 0, vis = new Set(); let u = null; for (const c of (o.todas || []).filter(x => x && x._id && !vis.has(String(x._id)) && vis.add(String(x._id))).slice(0, 2)) for (const m of (await f2ConvZapPag(env, String(c._id), ag - 36 * 3600000)) || []) if (m && !m.isRemoved && m.autor === 'comentario' && ag - T(m) < 36 * 3600000 && /AGENTE NUVEM/.test(f2TxtMsg(m)) && (!u || T(m) > u.t)) u = { t: T(m), tx: f2TxtMsg(m) }; return u && LIGA1179.test(u.tx) ? u : null; } catch (e) { return null; } }\n/* B1179: o retorno mais novo não diz nada → vale o pedido incluído no INSS, se depois dele não veio a confirmação do cliente, outra fase nem outra tentativa do banco */\nfunction incTop1179(env, R, top, d) { try { const tx = r => String((r && r.tx) || ''), diz = r => ANU_DADA_RE.test(tx(r)) || ANU_FIM_RE.test(tx(r)) || !!semMarg654(env, tx(r)) || !!evoFase757(env, tx(r), d); if (!top || diz(top)) return null; const a = (R || []).find(r => inc1179(tx(r))); if (!a || !(+a.t > 0)) return null; return R.some(r => r !== a && ((r.t >= a.t && !inc1179(tx(r)) && diz(r)) || (r.t > a.t && AINDA1137.test(tx(r))))) ? null : a; } catch (e) { return null; } }\nasync function evoUm(env, id) {"],
  # retorno neutro minutos depois não esconde o pedido (caso real de 28/12: "AGUARDA RETORNO CIP" 3 min 22 s depois da frase)
  ["if (!top) return 0; { const t904 = anuTop904(env, R, top, d, ag);", "if (!top) return 0; { const t79 = incTop1179(env, R, top, d); if (t79) top = t79; }   /* B1179 */ { const t904 = anuTop904(env, R, top, d, ag);"],
  ["if (anuNova) await kp('anuauto2_' + id, String(ag), 20 * 86400000);", "if (f && f[0] === 'anuencia' && inc1179(top.tx) && ant !== chave) { const p79 = ((d.customer || {}).phones || [])[0], n79 = p79 ? await liga1179(env, f13('55' + String(p79.area_code || '') + String(p79.number || ''))) : null; try { await cntMais(env, n79 ? 'b1179_liga' : 'b1179_fase'); } catch (e) {} if (n79) { if (ag - (+(await kq('b1179_' + id)) || 0) > 3 * 3600000) { await kp('b1179_' + id, String(ag), 2 * 86400000); await log(env, 'f2', 'EVOLUÇÃO ' + String(br.proposal_number || id) + ': o pedido da troca já está no INSS, mas a nota do agente das ' + hm2(n79.t) + ' pede para esperar a ligação → não mandei a confirmação (B1179)'); } return 0; } }   /* B1179 */ if (anuNova) await kp('anuauto2_' + id, String(ag), 20 * 86400000);"],
  # mensagem de anuência de antes de o pedido existir não conta como já mandada
  ["ag - (Date.parse(x.createdAt) || 0) < 72 * 3600000 && reF && reF.test(f2TxtMsg(x)))); } catch (e) {} const sid9 = zrSidDe(c);", "(inc1179(top.tx) ? (Date.parse(x.createdAt) || 0) > top.t - 60000 : ag - (Date.parse(x.createdAt) || 0) < 72 * 3600000) && reF && (reF.test(f2TxtMsg(x)) || (inc1179(top.tx) && /sua confirma[çc][ãa]o no Meu INSS/i.test(f2TxtMsg(x)))))); } catch (e) {} const sid9 = zrSidDe(c);   /* B1179 */"],
  # a cobrança diária também espera a ligação
  ["{ const o978 = await radar978(env, f9, fase); if (o978) {", "{ const o978 = (await radar978(env, f9, fase)) || (fase === 'anuencia' ? await liga1179(env, f9) : null) /* B1179 */; if (o978) {"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'INC1179' not in s, 'o worker já tem a B1179 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1179.json' if '--publicar' in sys.argv else 'hunks-b1179.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
